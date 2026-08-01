---
name: outbound-list-waterfall
description: Orchestrator for the full outbound list-building pipeline — Phase 0 through Phase 6. One niche at a time through Stage 2; Stage 3 and Stage 4 can be batched across niches based on rate limits. Covers viability check, AI ARK list build, website/MX filter, ICP gate, person qualification, email enrichment waterfall, and pre-send QA. The scripts are the engine — this skill is the operator manual and conductor. Use whenever someone says "run the pipeline for [niche]", "enrich the list", or "take [niche] through the waterfall".
---

# Outbound List Waterfall

> **Engine root:** the pipeline scripts (`stage1_*.py` … `stage4_waterfall.py`) live in the pipeline workspace at `$PIPELINE_ROOT` (defaults to `~/Desktop/project` on the operator Mac; set the env var on the VPS/worker checkout). Run all script commands from that directory. Paths like `output/niches/<slug>/…`, `prompts/…`, and `input/…` are relative to that root.

One pipeline, six gates, five Python scripts, and a few skills at the edges. This skill tells you which phase to run, in what order, with what command, what to check, when to stop, and what each gate costs — for one niche at a time through Stage 2, and optimally batched for Stages 3 and 4.

**This skill does not re-implement the scripts.** It orchestrates them.

---

## Session setup

At the start of every run, ask:

> "Which niche or segment are we running? What's the viability verdict — has `/outbound-viability-check` already been run on this one?"

Display a session header:

```
Niche:       <niche name>
Slug:        <niche-slug>
Viability:   <go / go_with_constraints / not yet checked>
Stage status:
  Stage 1 → output/stage1_passed.csv                   [exists / missing]
  Stage 2 → output/niches/<slug>/stage2_passed.csv     [exists / missing]
  Stage 3 → output/niches/<slug>/stage3_passed.csv     [exists / missing]
  Stage 4 → output/niches/<slug>/stage4_passed.csv     [exists / missing]
```

Derive stage status by checking whether the output files exist. Use this to determine where to resume. Ask the user whether to resume from the current stage or restart from a specific phase.

---

## Phase 0 — Viability check

**Skill:** `/outbound-viability-check`

If not already run, run it now. **Stop condition:** `no_outbound` or `pivot_offer` → end here, do not proceed regardless of how much list work has already been done.

If verdict is `go` or `go_with_constraints`, continue. Note any constraints — they affect copy and offer framing downstream.

---

## Phase 1 — List build

**Skill:** `/ai-ark-list-builder`
Run the skill to produce a search recipe for this niche. The skill outputs a recipe the user replicates in the AI ARK web app.

**Export is always manual:**
1. User saves the search in AI ARK web app
2. User exports the CSV
3. User drops the file into `input/`

Once the file is in `input/`, run:

```bash
python3 stage1_merge.py
```

This merges and deduplicates all CSVs in `input/` into `output/leads_clean.csv`. Verify the output exists and has rows before continuing.

---

## Phase 2 — Website + MX filter (Stage 1)

```bash
python3 stage1_website_mx.py
```

Input: `output/leads_clean.csv`
Output: `output/stage1_passed.csv` + `output/stage1_results.csv`

### Pass rate gate (required before Phase 3)

Check the pass rate and unique domain count from `stage1_results.csv`:

| Condition | Action |
|---|---|
| Unique domains passed < 500 | **Stop.** List is too small to gate. Rebuild in AI ARK with looser filters. |
| Unique domains in pool < 1,500 | **Stop.** Pool is below the US viability floor — likely over-filtered. Return to Phase 1. |
| Pass rate < 30% | **Stop + warn.** Show breakdown. Require explicit user confirmation to continue. |
| Pass rate 30–50% | **Marginal list warning.** Show breakdown. Require explicit user confirmation. |
| Pass rate > 50% | Report and continue automatically. |

**Breakdown to show:**
```
Stage 1 results:
  Total leads:       <n>
  Unique domains:    <n>
  Passed:            <n> (<rate>%)
  Failed — no MX:    <n>
  Failed — unreachable: <n>
  Failed — other:    <n>
```

If the pass rate is marginal or low, suggest checking for: overly narrow list-building filters, B2C contamination, or a geography mismatch in the source export.

---

## Phase 3 — ICP gate (Stage 2)

Three steps, always in order.

### Step 3a — Fetch website content

```bash
python3 stage2_icp_gate.py fetch
```

This is idempotent — domains already in `output/stage2_content_cache.json` are skipped. Always run it; it won't re-fetch cached domains.

### Step 3b — Tune, preview, and submit

**Skill:** `/icp-prompt-builder`

This is the judgment-heavy phase. The skill covers:
- Building or loading `prompts/stage2_<niche-slug>.md`
- Manual sample review (Round 1 + optional Round 2) against `stage2_content_cache.json`
- Prompt edits between rounds
- `stage2_icp_gate.py preview --niche "..."` inspection before any submit
- Batch submit and collect

```bash
python3 stage2_icp_gate.py submit  --niche "<niche name>"
python3 stage2_icp_gate.py status  --niche "<niche name>"
python3 stage2_icp_gate.py collect --niche "<niche name>"
```

**Token limit:** Stay under ~2M enqueued input tokens for `gpt-5-nano`. Check `status` before submitting a second niche if a batch is still running.

Output: `output/niches/<slug>/stage2_passed.csv`

### Step 3c — Optional post-batch QA

Covered inside `/icp-prompt-builder`. Run for the first niche in any new category. Spot-check ~20 pass + ~20 fail domains. If false-positive rate > ~5%, tighten the prompt and re-submit before proceeding.

---

## Phase 4 — Person qualification (Stage 3)

Stage 3 filters on metadata fields already in the CSV — it does **not** do live employment verification.

What it does:
- Seniority filter — keeps only decision-maker levels, drops individual contributors
- Department flag — removes departments that are not the target buyer for this niche
- Title text cleaning for copy-ready output (`--clean-titles`)

### Single niche

```bash
python3 stage3_people.py run --niche "<niche name>"
```

### Multiple niches — batching strategy

Stage 3 is local, zero-cost, and instant. For multiple niches, always batch:

```bash
python3 stage3_people.py run --all-niches
python3 stage3_people.py run --all-niches --clean-titles   # when ready for copy
```

Output: `output/niches/<slug>/stage3_passed.csv`

### Pre-enrichment QA (Phase 4.5)

**Skill:** `/list-quality-scorecard` on `stage3_passed.csv`

Run before spending money on email enrichment. The scorecard catches: high duplicate rate, bad title patterns, catch-all domain density, and low ICP confidence distribution. Fix any A/B-grade issues before continuing to Phase 5.

---

## Phase 5 — Email enrichment waterfall (Stage 4)

### Step 5a — Waterfall configuration check

The waterfall order is fixed in `stage4_waterfall.py` — ascending cost, stop on first verified hit:

1. **MillionVerifier** verifies the existing email — $0.001/call (Findymail `/api/verify` is the automatic fallback verifier if the MV key is missing or errors)
2. **Permutation sweep** — up to ~15 name-pattern guesses per lead (compound and hyphenated surnames handled), each checked with the verifier; zero finder cost
3. **Findymail** `search/name` (name + domain) — $0.040/hit
4. **Findymail** `business-profile` (linkedin_url) — $0.040/hit
5. **FullEnrich** bulk enrich (name+domain or linkedin_url, async poll) — $0.029/hit
6. **LeadMagic** `b2b-profile-email` (linkedin_url) — $0.040/hit

Every found email is immediately re-verified with MillionVerifier; only `ok` or `catch_all` verdicts are accepted. Steps whose API key is absent from the engine's `.env` are skipped automatically — **MillionVerifier is the only verifier in use**; the finder steps (3–6) only fire if their keys are present. A `retry-fullenrich` command re-runs FullEnrich on `no_valid_email` leads.

Before the first run, check which keys are set (the script's `dry-run` and `status` commands both report missing keys). Costs come from the `COSTS` table in the script — don't quote prices from memory.

### Step 5b — Cost estimation (required before run)

Before running Stage 4, calculate and show a projected cost estimate. Prices come from the `COSTS` table in `stage4_waterfall.py` — never from memory.

```
Stage 4 cost estimate — <niche name>
Leads to enrich:     <n from stage3_passed.csv>

Step A — MillionVerifier verify existing emails:
  ~<n> checks × $0.001 = ~$<cost>

Step B — Permutation sweep (MillionVerifier checks only):
  ~<n × avg_permutations> checks × $0.001 = ~$<cost>

Steps C–F — finders (only if keys present):
  ~<estimated hits> × $<cost/hit from script COSTS table> = ~$<cost>

Estimated total:  ~$<total>
Dry-run projected acceptance rate: ~<X>% (from stage4_waterfall.py dry-run output)
```

Use `stage4_waterfall.py dry-run` to get exact projected call counts:

```bash
python3 stage4_waterfall.py dry-run --niche "<niche name>"
```

**Spend authorization — two modes:**
- **Operator mode** (a human is driving this session): do not run `stage4_waterfall.py run` until the user confirms the cost estimate.
- **Worker mode** (autonomous pipeline run): auto-proceed only if the dry-run projected total is ≤ the per-run budget cap in the worker's config. Over cap → stop, mark the run `blocked`, and escalate with the cost estimate above. Never raise or reinterpret the cap yourself.

### Step 5c — Run the waterfall

```bash
python3 stage4_waterfall.py run --niche "<niche name>"
```

### Multiple niches — rate-limit-aware batching

Stage 4 hits external APIs with rate limits. Before suggesting `--all-niches`, calculate:

- Total leads across all niches
- Per-vendor rate limit (req/min from their docs)
- Estimated wall-clock time at that rate limit

If total API calls across all niches would complete within a reasonable window without hitting rate limits → suggest `--all-niches` for efficiency:

```bash
python3 stage4_waterfall.py run --all-niches
```

If rate limits would cause throttling or the run would take hours → suggest running niches sequentially, one at a time, to maintain control and allow interruption between niches.

Always show the reasoning: "X leads across Y niches = ~Z API calls. At N req/min that's ~T minutes. Running all-niches is safe here / Running sequentially is safer here."

Output: `output/niches/<slug>/stage4_passed.csv` + `output/niches/<slug>/stage4_results.csv`

### Step 5d — Review results

Check `stage4_results.csv` for vendor distribution and acceptance rate:

```
Stage 4 results — <niche name>
Total leads:              <n>
Accepted (valid email):   <n> (<rate>%)
  original (MV verify):   <n> (<rate>%)
  permutation:            <n> (<rate>%)
  <other vendor_used>:    <n> (<rate>%)
No valid email:           <n>
```

If acceptance rate is significantly below the dry-run projection, investigate before proceeding: check `no_valid_email` leads for patterns — wrong domain format, missing `first_name`/`last_name` fields, or a vendor returning 0 hits.

---

## Phase 6 — Pre-send QA and handoff

**Skill:** `/list-quality-scorecard` on `stage4_passed.csv`

This is the final gate before copy and send. The scorecard grades the list on:
- Duplicate rate
- Title diversity and bad-title patterns
- Catch-all domain density
- Email verification coverage
- ICP fit distribution

A grade of B or above proceeds to copy (same bar as `/list-quality-scorecard` and the upload pre-checks). Below B: address the scorecard action items and re-run until ≥ B before handing off.

**Handoff:** `output/niches/<slug>/stage4_passed.csv` is the final product. Pass it to `/cold-email-generator` (copy) → `/spam-word-checker` (QA) → `/smartlead-campaign-upload-public` (upload).

---

## Pipeline summary

```
Phase 0  /outbound-viability-check
         → stop if no_outbound

Phase 1  /ai-ark-list-builder → manual export → input/
         python3 stage1_merge.py

Phase 2  python3 stage1_website_mx.py
         → gate: pass rate + domain count check

Phase 3  python3 stage2_icp_gate.py fetch
         /icp-prompt-builder  (sample → prompt → preview → submit → collect → QA)
         → output/niches/<slug>/stage2_passed.csv

Phase 4  python3 stage3_people.py run --niche "..."
         → output/niches/<slug>/stage3_passed.csv
         /list-quality-scorecard on stage3_passed.csv

Phase 5  python3 stage4_waterfall.py dry-run --niche "..."
         [cost estimate + user confirmation]
         python3 stage4_waterfall.py run --niche "..."
         → output/niches/<slug>/stage4_passed.csv

Phase 6  /list-quality-scorecard on stage4_passed.csv
         → handoff to /cold-email-generator
```

---

## File map

| File | Phase written | Purpose |
|---|---|---|
| `output/leads_clean.csv` | Phase 1 | Merged deduped input |
| `output/stage1_passed.csv` | Phase 2 | Post-MX/website filter |
| `output/stage1_results.csv` | Phase 2 | Full audit with fail reasons |
| `output/stage2_content_cache.json` | Phase 3a | Shared website cache (all niches) |
| `prompts/stage2_<slug>.md` | Phase 3b | Per-niche ICP gate prompt |
| `output/niches/<slug>/stage2_passed.csv` | Phase 3b | Post-ICP gate |
| `output/niches/<slug>/stage2_results.csv` | Phase 3b | All verdicts with confidence |
| `output/niches/<slug>/stage3_passed.csv` | Phase 4 | Post-person qualification |
| `output/niches/<slug>/stage4_passed.csv` | Phase 5 | Final enriched, verified list |
| `output/niches/<slug>/stage4_results.csv` | Phase 5 | Vendor audit trail + costs |

---

## Related skills

- `/outbound-viability-check` — Phase 0 gate
- `/ai-ark-list-builder` — Phase 1 list recipe
- `/icp-prompt-builder` — Phase 3 judgment (sample → prompt → preview → submit → QA)
- `/list-quality-scorecard` — Phase 4.5 and Phase 6 QA gates
- `/cold-email-generator` — downstream; not part of enrichment
- `/smartlead-campaign-upload-public` — downstream; uploads stage4_passed.csv
