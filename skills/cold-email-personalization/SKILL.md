---
name: cold-email-personalization
description: Generate per-lead personalization fields for cold email at scale (website observations, situation lines, custom hooks). Supports prompt tuning on samples before batch enrichment. When enrich_personalization.py is present in the workspace, uses Anthropic Message Batches (Claude Haiku) for lists of 20+ leads. Falls back to inline or Task sub-agent generation for small lists (<20) or prompt development. Use when filling {{variables}} in a cold email sequence, "personalize the list", "generate website observations", "enrich leads for Smartlead", or after /cold-email-generator when copy uses per-company lines.
---

# Cold Email Personalization

Pipeline position:

```
/cold-email-generator  (sequence defined with {{variables}})
  → [HERE] /cold-email-personalization
    → enriched CSV with personalization column(s)
      → /smartlead-liquid-syntax  (fallbacks / conditional use of fields)
      → /spam-word-checker  (spot-check personalized lines)
        → Smartlead upload  (/smartlead-campaign-upload-public)
```

Also valid earlier: run a small sample here first when prototyping a personalization angle before the full sequence is written.

---

## Step 1 — Confirm the brief

Ask for anything not already provided. Collect in one pass:

1. **Campaign/client slug** — used to name the prompt file and output. Example: `acme-saas-us`, `dtc-skincare-uk`.
2. **Lead CSV path** — path to the verified lead list. Example: `leads.csv`, `output/acme-saas/leads.csv`.
3. **Which {{variables}} need filling?** — from the email sequence. Example: `{{websiteObservation}}`, `{{situationLine}}`, `{{customHook}}`. Each variable = one personalization field = one batch run.
4. **Content source** — one of:
   - Website cache (JSON file, keyed by domain)
   - CSV column already on the leads file (e.g. `company_description`, `linkedin_summary`)
   - Neither — content needs to be fetched first (see Step 2)
5. **Language** — e.g. Spanish (`es`), English (`en`), other. Ask — do not default.
6. **Tone** — peer-to-peer, formal, startup-casual, enterprise-professional. Ask the user to describe the brand voice if unclear.

---

## Step 2 — Check content source coverage

**If website cache (JSON keyed by domain):**
```bash
python3 -c "
import json, csv
cache = json.load(open('<cache_path>'))
leads = list(csv.DictReader(open('<csv_path>')))
hits = sum(1 for l in leads if cache.get(l.get('domain',''), {}).get('status') == 'ok')
print(f'{hits}/{len(leads)} leads ({hits/len(leads)*100:.0f}%)')
"
```

**If CSV column:** count non-empty values in that column.

**Coverage thresholds:**
- **≥ 80%** — proceed.
- **50–79%** — proceed with warning: uncovered leads get empty or generic output. Decide whether to exclude them, accept a static fallback, or use `/smartlead-liquid-syntax` so Smartlead only renders the personalized branch when the field exists.
- **< 50%** — stop. Fetch missing content first, or segment: personalize covered leads now, handle the rest separately.

**If content needs to be fetched:** run `python3 stage2_icp_gate.py fetch` from the engine root to populate the website cache, scrape via Apify or the WebFetch tool, or ask the user to supply a `company_description` column. Personalization quality is directly tied to content richness — generic descriptions produce generic pitches.

---

## Step 3 — Create or review the prompt file

**Prompt file path (primary):** `~/cold-email-ai-skills/profiles/<client-slug>/personalization-<field-name>.md`

**If a prompt file already exists:** Read it. Confirm `field_name`, `max_tokens`, `language`, and system prompt quality match the current campaign. Show the user the system prompt and ask if anything needs adjusting before tuning.

**If creating a new prompt file:**

```markdown
---
field_name: <column_name>    # e.g. website_observation, situation_line
max_tokens: 120              # keep low for structured short outputs
language: <es|en|other>
---

## System
<system prompt — see quality standards below>

## User
<user message template>
Available variables: {company_name}, {domain}, {industry}, {company_size}, {title}, {first_name}, {content}
```

`{content}` is populated from the content source. If unavailable for a lead, it receives `[No content available for <domain>]`.

### Cold email format constraint — mandatory

The personalization field lives inside an email, read by a human in under 3 seconds. **The same writing rules that apply to the email apply to the observation.**

- **1 sentence. 15–25 words. Hard limit.** Two sentences become a paragraph. A paragraph after "Hi {{firstName}}" kills the email before the pitch lands.
- It must be readable in one breath. If you can't say it out loud without pausing, it's too long.
- The email's next line often refers back to the buyer type named here (e.g. "de ese perfil" / "of that profile"). The buyer must be named clearly enough to make that reference work.
- Format that works: `[what they make] for [sector] — buyers are [specific titles].`

**Catch these violations before submitting the batch:**
- Two sentences → merge or cut the second one
- Over 30 words → cut until under 25
- "...que buscan Y" as a trailing clause describing buyer pain → cut it, the pitch line does that job
- Any phrasing a prospect wouldn't recognize as describing their own company in one glance → rewrite

### System prompt quality standards

The output must be **tonally calibrated to this specific company**, not just swapped with their name. Generic AI copy kills deliverability.

| Criterion | Bad | Good |
|---|---|---|
| Specificity | "They're a software company" | "They build APM tooling for Ruby on Rails — buyers are platform engineers at mid-size SaaS companies" |
| Named sector | "Their customers use their product" | "Buyers are CMOs and growth leads at DTC brands running Meta and TikTok" |
| Named tech/product | "They offer advanced solutions" | "They sell SCADA-integrated conveyors to manufacturing engineers at food and automotive factories" |
| Spanish (bad) | "Son una empresa de automatización" | "Fabrican etiquetadoras a medida para farmacia y alimentación — compradores: responsables de producción y plant managers" |
| Spanish (good — too long) | "Diseñan AGVs para almacenes logísticos; sus compradores son directores de operaciones en automoción y distribución que buscan automatizar el flujo interno de materiales." | "Diseñan AGVs y AMRs para automatizar almacenes en automoción y alimentación — sus compradores son directores de operaciones y jefes de almacén." |

**Every system prompt must include:**
1. Output format: **1 sentence, 15–25 words, no second sentence, no company name at start**
2. Forbidden-phrases list (e.g. "never use: 'innovative solutions', 'amplia experiencia', 'se dedican a', 'leveraging'")
3. Two concrete examples: one bad (generic or too long), one good (1 sentence, specific, tonally calibrated)
4. No-fabricate rule: never assert facts not present in the content
5. Thin-content fallback: what to return when content is missing — a generic but true 1-sentence fallback, never invented

---

## Step 4 — Approval loop (mandatory before full batch)

Do not submit 500 leads and discover the prompt is wrong. Tune on samples first, then scale.

### Round 0 — Single lead

1. Pick one lead with rich content.
2. Show the user the source content and the output you'd generate.
3. Ask: "Does this feel right? Edit the output or give me a rule — I'll update the prompt."
4. If edits: update the system prompt and repeat Round 0.

### Rounds 1–N — Batches of 5–10

**Mode A (script present):** `python3 enrich_personalization.py preview --count 5 ...`

**Mode B (no script):** Generate 5–10 samples inline. Display as a table:

```
Lead                  | website_observation
jane@acme.com         | They build X for Y buyers in Z sector
john@another.com      | ...
```

After each round: "Any edits? Point to the row number and say what's wrong."

**Lock rule:** 2 consecutive rounds with zero edits → prompt is locked. Or user says "lock it."

Save the final system prompt to the prompt file before moving to Step 6. Do not modify it after lock.

---

## Step 5 — Check ANTHROPIC_API_KEY (Mode A only)

```bash
grep ANTHROPIC_API_KEY .env
```

If missing: `echo "ANTHROPIC_API_KEY=sk-ant-..." >> .env`

Verify `anthropic` is installed: `pip show anthropic 2>/dev/null || pip install anthropic`

---

## Step 6 — Execute

**Mode A — Batch API (≥20 leads, `enrich_personalization.py` present)**

```bash
# Submit
python3 enrich_personalization.py submit --csv <leads_path> --prompt-file <path>

# Poll
python3 enrich_personalization.py status --batch-id msgbatch_xxx

# Collect
python3 enrich_personalization.py collect --csv <leads_path> --batch-id msgbatch_xxx
```

Output: an enriched copy of the input CSV with the new personalization column appended. See the workspace adapter appendix if the script currently uses `--niche` instead of `--csv`.

Batches typically complete in 1–60 minutes. Poll until `processing_status = ended` before collecting.

**Mode B — Inline / Task sub-agents (<20 leads or no script)**

Generate fields directly in the conversation. For each lead, pass company name, domain, and content to the prompt; collect outputs in a table; paste into a CSV column manually.

For 10–20 leads: optionally use Claude Code Task sub-agents. Chunk leads into groups of 10. Each sub-agent receives: system prompt + lead JSON array + instruction to return `[{lead_id, <field_name>}]`. Merge by `lead_id`. Uses your Claude Code plan, not the batch API.

---

## Step 7 — Spot-check results (mandatory)

Read 5 random rows from the enriched CSV. Check for:

- **Repetition** — same line across multiple leads → add "each output must be unique to this company" and retry the batch
- **Fabrication** — claims not in the source content → strengthen the no-fabricate rule, re-run affected rows
- **AI-speak** — "I was intrigued by your innovative approach" → add to forbidden-phrases list
- **Hedging** — "your company might be doing X" → add "assert, don't hedge" rule
- **Empty fields** — leads without content that got blanks → exclude from personalized variant or insert a static fallback phrase

---

## Step 8 — Map to sequencer variables

Map the enriched CSV column to the `{{variable}}` name in the email sequence:

| Column in CSV | Variable in sequence |
|---|---|
| `website_observation` | `{{websiteObservation}}` |
| `situation_line` | `{{situationLine}}` |
| `custom_hook` | `{{custom_hook}}` |

Smartlead exposes any CSV column as `{{column_name}}` — the column header becomes the variable name.

Use the enriched CSV from Step 6 as the upload source (not the original input CSV). Hand off to `/smartlead-campaign-upload-public` or equivalent.

If any enriched field may be empty for some leads, hand off to `/smartlead-liquid-syntax` before upload. This skill creates the data; Liquid decides when and how that data renders in Smartlead.

Example:

```
{{#if situation_line}}{{situation_line}}

That is where we can help.{{else}}I had an idea for {{company_name}}.

Mind if I share it?{{/if}}
```

---

## Cost reference (Mode A — 50% batch discount applied)

Model: `claude-haiku-4-5-20251001` (default). Assumptions: ~700 input tokens/lead, ~120 output tokens/lead.

| Leads | Estimated cost |
|---|---|
| 100 | ~$0.10 |
| 500 | ~$0.45 |
| 1,000 | ~$0.90 |

Adjust `--content-chars` (default 2500) to trade content richness for cost. Do not skip personalization to save on batch costs.

---

## Quality gate checklist

- [ ] CSV path, field name(s), and `{{variable}}` mapping confirmed
- [ ] Language and tone confirmed
- [ ] Content source confirmed; coverage ≥ 80% or gap acknowledged with fallback plan
- [ ] Prompt file has: specificity rules, forbidden phrases, 2 examples, no-fabricate rule, thin-content fallback
- [ ] Approval loop passed: 2+ consecutive zero-edit rounds or explicit lock
- [ ] Batch collected (Mode A) or inline complete (Mode B)
- [ ] 5-row spot check passed: no repetition, fabrication, AI-speak, or unexpected blanks
- [ ] Empty-field rows handled: excluded or static fallback inserted
- [ ] Enriched CSV mapped and ready for upload

---

## Troubleshooting

**`ANTHROPIC_API_KEY not set`** — Add to `.env`. Key must match the one that submitted the batch.

**Low coverage** — Fetch missing website content, or segment the list: personalized variant for covered leads, non-personalized control for the rest.

**Errored batch rows** — `collect` writes empty string. Handle in spot-check.

**Repetitive outputs** — Prompt lost variety mid-batch. Add "each observation must be unique to only this company" and re-run.

**Generic output despite good content** — System prompt not doing enough work. Add forbidden phrases, sharpen examples, run 3 more preview samples before re-submitting.

---

## Workspace adapter (optional)

> **Engine root:** `enrich_personalization.py` and `stage2_icp_gate.py` live in the pipeline workspace at `$PIPELINE_ROOT` (defaults to `~/Desktop/project`; set the env var on the VPS/worker checkout). Run the commands below from that directory; `output/…` and `prompts/…` paths are relative to it.

If the workspace contains `enrich_personalization.py`, it adapts this skill to a specific repo layout. Current flags and paths:

```
Script:       enrich_personalization.py
Flags:        --niche "<Niche Name>"  (derives all paths from output/niches/<slug>/)
Lead CSV:     output/niches/<slug>/stage4_passed.csv
Cache:        output/stage2_content_cache.json  (keyed by domain)
Output CSV:   output/niches/<slug>/stage4_personalized.csv
Fetch cmd:    python3 stage2_icp_gate.py fetch
Prompt path:  prompts/personalization_<niche-slug>.md
Example:      python3 enrich_personalization.py submit \
                --niche "Automatización Industrial Spain" \
                --prompt-file prompts/personalization_automatizacion_industrial_spain.md
```

The script does not yet support `--csv` and `--cache` flags for arbitrary paths. For other clients: either place their CSV into the `output/niches/<slug>/` structure and pass `--niche`, or extend the script with generic flags.

---

## Related skills

- `/cold-email-generator` — defines the sequence and the `{{variables}}` this skill fills
- `/campaign-strategy` — sets the personalization angle (website observation, trade show gap, etc.)
- `/smartlead-liquid-syntax` — adds Smartlead fallbacks and conditional branches around fields this skill generates
- `/spam-word-checker` — spot-check generated lines before upload
- `/smartlead-campaign-upload-public` — Smartlead upload with variable mapping
