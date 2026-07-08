---
name: icp-prompt-builder
description: Build and tune the Stage 2 ICP gate prompt for a single niche. Covers the full loop: manual sample review against website evidence → prompt file edit → preview payload inspection → submit gate → optional post-batch QA spotcheck. Uses OpenAI Batch API (gpt-5-nano) for scoring. One niche per invocation. Run before stage2_icp_gate.py submit and optionally after stage2_icp_gate.py collect. Triggers on "tune the ICP prompt", "build the stage 2 gate prompt", "review ICP scoring samples".
---

# ICP Prompt Builder

> **Engine root:** the pipeline scripts (`stage1_*.py` … `stage4_waterfall.py`) live in the pipeline workspace at `$PIPELINE_ROOT` (defaults to `~/Desktop/project` on the operator Mac; set the env var on the VPS/worker checkout). Run all script commands from that directory. Paths like `output/niches/<slug>/…`, `prompts/…`, and `input/…` are relative to that root.

Builds and tunes the per-niche ICP gate prompt used by `stage2_icp_gate.py`. Covers both phases: tuning before submit and QA after batch results come back.

**One niche per invocation.** The user specifies `--niche` at the start. Never run on the Cybersecurity niche (viability: `no_outbound`).

**Scoring engine:** Always OpenAI Batch API (`gpt-5-nano`, direct — not OpenRouter). Batch pricing is 50% off. This is hardcoded — do not ask the user to confirm.

---

## Session setup

Before any review, print a session header:

```
Niche:          <niche name>
Prompt file:    prompts/stage2_<slug>.md  [exists / does not exist]
Prompt version: <prompt_version field from file, or "none yet">
Viability:      <go / go_with_constraints — from the niche table in $PIPELINE_ROOT/CLAUDE.md>
Operating profile: $PIPELINE_ROOT/docs/agency-operating-profile.md
```

If the prompt file does not exist yet, start at Phase 1 (Build). If it already exists, ask whether to continue tuning, skip to preview, or go straight to post-batch QA.

---

## Phase 1: Build the initial prompt (if none exists)

### Step 1 — Read context

Before writing anything, read:
- `$PIPELINE_ROOT/docs/agency-operating-profile.md` — agency offer, ICP framing, tone constraints
- Any existing `prompts/stage2_*.md` files — use them as structural reference, not content

Do NOT copy another niche's PASS/FAIL criteria. Each niche needs its own vertical-specific logic.

### Step 2 — Ask the user for niche framing

Ask:

> "Before I write the prompt, I need to understand this niche from your perspective:
>
> 1. What does a perfect company in this niche look like — what's on their website that makes you want to reach out?
> 2. What's the clearest disqualifier — what kind of company looks close but is definitely wrong?
> 3. Any edge cases you already know about? (adjacent verticals, public-sector lean, B2C signals, size outliers)"

Wait for answers. These become the PASS criteria, FAIL criteria, and Borderline handling in the prompt.

### Step 3 — Write `prompts/stage2_<niche-slug>.md`

Use this structure (follow the v1 prompt as a style reference):

```
# Stage 2 ICP Gate — <Niche Name>

Do not use this prompt for other input lists. Each niche needs its own overlay prompt.

[1–3 sentence role description: what you evaluate and for whom]

PASS when [website evidence criteria — specific to this vertical]

FAIL if [clear disqualifiers — site type, business model, sector exclusions]

Borderline: [adjacent cases to handle explicitly — when to pass with low confidence vs. fail]

Size: [headcount guidance for this niche]

[Contact fit note if relevant — keep brief]

Return ONLY JSON:
{
  "domain": "...",
  "company_name": "...",
  "is_icp": true,
  "confidence": "high|medium|low",
  "reason": "One sentence.",
  "evidence": "Short website quote or signal.",
  "estimated_size": "1-10|11-50|51-200|200+|unknown",
  "target_title_tier": "CEO/Founder|Director-level|Head/VP",
  "prompt_version": "<niche-slug>-v1"
}

Calibration: [3–5 named domains with expected verdict — include at least one borderline]
```

Show the draft to the user and ask for corrections before moving to Round 1 review.

---

## Phase 2: Manual sample review (pre-submit)

### Round 1 — Core calibration (required)

Pull 10 companies from `output/stage1_passed.csv` filtered by `--niche`. For each domain, join to `output/stage2_content_cache.json` for website evidence.

**Do NOT pull sequentially.** Intentionally select:
- ~6 likely PASS — clear niche fit on website evidence
- ~2 likely FAIL — wrong vertical, B2C, public body, or empty site
- ~2 BORDERLINE — adjacent vertical, thin evidence, or metadata that disagrees with website

Skip domains where `fetch_status != ok` or no cache entry exists, unless specifically testing unreachable-site FAIL behavior.

**Display format per company:**

```
─────────────────────────────────────────────────────
Domain:     kivnon.com
Company:    Kivnon
Niche:      Automatización Industrial Spain
Metadata:   industry=Automation | size=51-200   ← secondary; trust website over this
Fetch:      ok | 5,842 chars cached

Website excerpt:
  "Kivnon designs and manufactures AGVs and AMRs for intralogistics automation
   in automotive, pharma, and food & beverage sectors..."
  [truncate at ~400 chars — full text on request]

─── Human review (required) ───
Your verdict:   PASS / FAIL / BORDERLINE
Confidence:     high / medium / low
Reason:         [one sentence citing website evidence]
Evidence quote: [short quote or signal from the site]

─── Prompt simulation ───  [only shown after prompt file exists]
is_icp: true | confidence: high | reason: "…" | evidence: "…"
Match: yes / NO → correction needed: [note here]
─────────────────────────────────────────────────────
```

After all 10 companies are reviewed, collect corrections:
- Which prompt verdicts were wrong?
- What criteria need to be added, removed, or tightened?
- Any new calibration anchors to add?

Write all corrections into `prompts/stage2_<niche-slug>.md` and show the user the diff before continuing.

Save a round summary to `output/icp_review/<niche-slug>_tuning.md`.

### Round 2 — Edge cases (optional, recommended before submit)

10 edge-case companies only. Focus on:
- Aerospace / defense / military lean
- Public-sector / government / centros tecnológicos
- Adjacent tech (office RPA vs factory automation, smart city vs industrial)
- Ecommerce signals (tienda online, carrito)
- Metadata-website disagreements (CSV says "manufacturing" but site is a distributor, or vice versa)
- Size outliers

Same display format as Round 1. Write corrections into the prompt file after.

---

## Phase 3: Preview gate (required before submit)

Run:

```bash
python3 stage2_icp_gate.py preview --niche "<niche name>"
```

Inspect the output. Confirm all four before proceeding to submit:

- [ ] System prompt content is the correct niche prompt (not a previous niche's)
- [ ] Website content is injected for each payload (not empty)
- [ ] Content length is acceptable (not zero, not suspiciously short)
- [ ] Calibration examples are present in the prompt

If any check fails, fix the prompt file or the pipeline before submitting.

---

## Phase 4: Submit

Once preview passes:

```bash
python3 stage2_icp_gate.py submit --niche "<niche name>"
python3 stage2_icp_gate.py status --niche "<niche name>"   # check progress
python3 stage2_icp_gate.py collect --niche "<niche name>"  # after batch completes
```

---

## Phase 5: Post-batch QA (optional but recommended for first niche in a category)

After `collect` writes `output/niches/<slug>/stage2_passed.csv` and `stage2_results.csv`, run a spot-check.

Pull ~20 domains from `stage2_passed.csv` (pass verdicts) and ~20 from `stage2_results.csv` where `is_icp=false`. Join each to `output/stage2_content_cache.json`.

For each, assess:
- Is this verdict correct given the website evidence?
- Is there a pattern to the false positives? (e.g., a keyword triggering wrong passes)
- Is there a pattern to the false negatives? (e.g., thin sites failing that should pass)

**Decision rule:**
- False-positive rate > ~5%: tighten PASS criteria or add FAIL rule → re-submit
- Clear pattern of false negatives: loosen criteria or add borderline guidance → re-submit
- No significant pattern: prompt is locked

Save QA findings to `output/icp_review/<niche-slug>_qa_spotcheck.md`.

---

## Outputs per run

| File | When written |
|---|---|
| `prompts/stage2_<niche-slug>.md` | Phase 1 (created) + Phase 2 (updated each round) |
| `output/icp_review/<slug>_tuning.md` | After each Round 1 / Round 2 summary |
| `output/icp_review/<slug>_preview.json` | After Phase 3 preview run |
| `output/icp_review/<slug>_qa_spotcheck.md` | After Phase 5 QA |
| `output/niches/<slug>/stage2_passed.csv` | After Phase 4 collect |

---

## Prompt structure rules

- **Every prompt must have calibration anchors** — named domains with expected verdicts (at least one clear pass, one clear fail, one borderline). The model uses these as few-shot references inside each batch call.
- **Trust website over metadata.** The prompt must explicitly instruct this. CSV fields like `industry` and `company_size` are secondary.
- **Return only JSON.** No preamble, no explanation outside the JSON block.
- **One prompt per niche.** Do not share prompts across niches. Do not run a niche-specific prompt against a different list.
- **Version the prompt.** The `prompt_version` field in the JSON output must match the niche slug + version (e.g., `b2b-saas-spain-v1`). Increment on re-submit after corrections.

## Common mistakes

- **Sampling sequentially.** The first 10 rows are often the cleanest — they won't surface edge cases. Sample intentionally.
- **Writing PASS criteria too tight on round 1.** Start broad. Narrow with feedback after seeing real misses.
- **No calibration anchors.** Without named examples, the model has no reference point for borderline companies. Always include at least one borderline anchor.
- **Skipping the preview check.** Submitting without confirming content injection has produced empty-evidence batches. Always preview.
- **Treating post-batch QA as optional when false-positive rate is unknown.** For the first niche in a new category, always run Phase 5.

## Related skills

- `/outbound-viability-check` — run before starting any niche (Step 0); never run this skill on a `no_outbound` niche
- `/list-quality-scorecard` — run on `stage3_passed.csv` after Stage 3, not here
- `/cold-email-generator` — downstream; uses the qualified list this skill's gate produces
