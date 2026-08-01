---
name: list-quality-scorecard
description: Pre-send quality scorecard for any lead list. Grades duplicate rate, title diversity, bad-title patterns, catch-all domain density, stage 2 gate integrity or waterfall QA, email verification coverage. Outputs a letter grade + action items BEFORE you send. Catches bad lists before they burn inboxes. Run after stage3 (pre-enrichment) or after stage4 (pre-upload).
---

# List Quality Scorecard

> **Engine root:** the pipeline scripts (`stage1_*.py` … `stage4_waterfall.py`) live in the pipeline workspace at `$PIPELINE_ROOT` (defaults to `~/Desktop/project` on the operator Mac; set the env var on the VPS/worker checkout). Run all script commands from that directory. Paths like `output/niches/<slug>/…`, `prompts/…`, and `input/…` are relative to that root.

A CSV of 800 leads is not the same as a good list of 800 leads. This skill grades your list across quality dimensions BEFORE you send, catching preventable waste.

## Why this exists

The three campaign failure modes cold email runners hit most:

1. **Bad list** — the copy doesn't matter when you're emailing the wrong people
2. **Unverified emails** — bounces burn domain reputation
3. **ICP drift** — you think you're targeting CEOs, but the list is mostly Coordinators

Each of these is catchable before you send, in 5 minutes, for free.

## Inputs

The scorecard auto-detects the pipeline stage from column presence:

**Stage 4 file** (`stage4_passed.csv`) — detected when `mv_status` + `vendor_used` are present:
- `email`, `first_name`, `last_name`
- `job_title` or `title`
- `company_name`, `company_domain`
- `mv_status` — MillionVerifier result (`ok`, `catch_all`, `unknown`, `invalid`)
- `vendor_used` — which waterfall step found the email
- `cost_usd` — per-lead enrichment cost (informational)
- `company_size` or `company_headcount` (optional — used for micro-company CEO flag)

**Stage 3 file** (`stage3_passed.csv`) — detected when `is_icp` is present:
- All standard fields above (minus waterfall columns)
- `is_icp` — boolean from stage 2 LLM gate
- `confidence` — `high`, `medium`, or `low` from stage 2
- `prompt_version` — should be a single value per niche (mixed = stale run)

**Generic file** — fallback when neither set of columns is present.

## Output

A markdown scorecard with:
- **Letter grade** (A+ to F)
- **Dimension scores** (each 0–100)
- **Top issues to fix**
- **Pre-send checklist**

## Usage

```bash
# Stage 4 (recommended — use this before Smartlead upload)
python3 scripts/score_list.py --list=output/niches/b2b-saas-us-11-200/stage4_passed.csv

# Stage 3 (optional — use this before spending on enrichment)
python3 scripts/score_list.py --list=output/niches/b2b-saas-us-11-200/stage3_passed.csv

# Save to file
python3 scripts/score_list.py --list=output/niches/b2b-saas-us-11-200/stage4_passed.csv --out=scorecard.md
```

## Dimensions

### Stage 4 mode (8 dimensions)

#### 1. Email verification coverage (critical, weight 2×)

- **What:** % of emails with `mv_status == ok`
- **Rule:** Aim for ≥90% `ok`. `catch_all` emails are risky but not fatal.
- **Score:** 100 if ≥90% ok, scales down; 0 if <50% ok

#### 2. Duplicate emails

- **What:** % of duplicate email addresses
- **Rule:** <1% acceptable, >5% is a problem
- **Score:** 100 at 0%, drops 20 points per 1% over threshold

#### 3. Duplicate domains

- **What:** domains with >5 leads
- **Rule:** 1–2 leads per domain ideal. 5+ suggests over-indexing one company.
- **Score:** 100 if avg <2/domain, 60 if 2–5, 30 if >5

#### 4. Title relevance

- **What:** % of titles matching senior IC / decision-maker patterns for US B2B
- **Checks:** Owner, Founder, Co-Founder, President, Principal, Partner, Proprietor, Director, Managing Director, General Manager, Manager, Head of, VP/SVP/EVP, Chief/C-suite, CISO
- **Caveat:** US titles inflate. A `VP` at a 20-person company is often an individual contributor. Read this dimension alongside `company_size` rather than trusting it alone.
- **Score:** 100 if ≥80% match, 50 if 40–80%, 0 if <40%

#### 5. Bad-title detection

- **What:** % of titles matching low-value or out-of-scope patterns
- **Bad patterns:**
  - Interns / early career: `intern`, `trainee`, `student`, `apprentice`, `junior`, `entry-level`
  - Support / admin: `coordinator`, `assistant`, `receptionist`, `secretary`, `clerk`, `administrator`, `support rep/agent/specialist`
  - Individual contributors who rarely hold budget: `analyst`, `specialist`, `technician`, `associate`, `representative`
  - Between roles: `ex-`, `former`, `retired`, `open to work`, `seeking`, `looking for work/opportunities`, `in transition`, `self-employed`
  - Part-time / contract: `part-time`, `contractor`
  - Micro-company CEO flag: title contains `CEO`/`Founder` AND `company_size < 3` (flagged separately, not penalized)
- **Rule:** <2% is normal, >10% means seniority filter was too loose
- **Score:** 100 if <2%, drops sharply after

#### 6. Catch-all domain rate

- **What:** % of emails with `mv_status == catch_all`
- **Rule:** <10% acceptable for B2B outbound. catch_all = domain accepts everything, so delivery is uncertain.
- **Score:** 100 if <10%, 60 at 10–20%, 20 if >20%

#### 7. Waterfall QA (replaces generic ICP fit)

- **What:** Distribution of `vendor_used` — informational, not scored. Flags anomalies.
- **Checks:**
  - Email completeness: 100% rows have `email` populated (stage4 invariant — flag if violated)
  - Vendor mix shown as a table — the `vendor_used` values written by `stage4_waterfall.py`: `original`, `permutation`, `findymail_name`, `findymail_bp`, `fullenrich`, `leadmagic`. The finder steps are optional engine fallbacks that fire only when their API keys are present; most leads resolve via MillionVerifier + permutation.
  - High permutation % is fine (zero-cost)
  - Flag if >30% from a single paid vendor (cost concentration)
- **Score:** 100 if email completeness = 100%, else 0 (this should never fail in stage4_passed.csv)

#### 8. Name quality

- **What:** % with both `first_name` AND `last_name` populated and looking human
- **Checks:** Not all-caps, not generic strings (`Admin`, `Info`, `N/A`), not email-as-name
- **Rule:** 95%+ acceptable
- **Score:** 100 if ≥95%, drops linearly

---

### Stage 3 mode (8 dimensions)

Replaces **dimension 7 (ICP fit)** with **Stage 2 gate integrity**. Dimension 6 uses local-part heuristics (no `mv_status` available yet).

#### 7. Stage 2 gate integrity (replaces ICP fit, weight 2×)

- **What:** Quality of the LLM ICP gate applied in stage 2
- **Checks:**
  - `is_icp` = 100% True (any False/null in stage3 input is a pipeline error)
  - `confidence == low` rate: flag if >15% of rows — borderline passes worth spot-checking before enrichment spend
  - `prompt_version`: should be a single value per niche. Mixed = stale batch run.
  - Reports confidence distribution: high / medium / low counts
- **Score:** 100 if 0% low-confidence, scales down; penalizes mixed prompt_version

---

## Letter grade mapping

Weighted average (verification and stage 2 gate integrity weighted 2×):

| Score | Grade | Action |
|-------|-------|--------|
| 90–100 | A+ / A | Ship it |
| 80–89 | B | Minor fixes, then ship |
| 70–79 | C | Fix top 3 issues first |
| 60–69 | D | Serious cleanup required |
| <60 | F | Don't send. Rebuild the list. |

## Example output

```
=== List Quality Scorecard — Stage 4 ===

File: output/niches/b2b-saas-us-11-200/stage4_passed.csv (768 rows)
Grade: A+ (95/100)

Dimensions:
1. Email verification       100/100  (98.7% ok, 1.3% catch_all)
2. Duplicate emails          98/100  (0.4% duplicates)
3. Duplicate domains         92/100  (avg 1.8 per domain)
4. Title relevance           91/100  (91% match senior patterns)
5. Bad-title detection       97/100  (1.2% bad titles — 9 coordinators)
6. Catch-all rate            94/100  (1.3% catch_all — acceptable)
7. Waterfall QA             100/100  (100% email completeness)
8. Name quality              98/100  (2 rows with generic names)

Vendor mix (informational — engine `vendor_used` labels):
  original          59.5%  (457 leads)
  permutation       31.4%  (241 leads)
  findymail_name     4.8%  (37 leads)
  fullenrich         2.8%  (22 leads)
  findymail_bp       1.6%  (11 leads)

Top 3 issues to fix:
1. 9 bad titles (coordinators, assistants) — filter before upload
2. 3 duplicate emails — deduplicate
3. 2 rows with generic names — review manually

Pre-send checklist:
[ ] Deduplicate by email
[ ] Filter bad titles
[ ] Review rows with generic names
[ ] Upload to Smartlead as DRAFT, review before activating
```

## When to use

Run TWICE in the pipeline:

1. **After stage3** (`stage3_passed.csv`) — before spending on enrichment. Catch bad titles and ICP gate anomalies cheaply.
2. **After stage4** (`stage4_passed.csv`) — before Smartlead upload. Final email quality and waterfall sanity check.

## When NOT to use

- On a list of <100. Sample too small for reliable stats.
- On `stage2_passed.csv` — no email column yet, scorecard can't run.

## Scripts

- `scripts/score_list.py` — the main scorecard (Python, no dependencies beyond stdlib)

## What to do next

**If grade ≥ B:** `/cold-email-generator` to write the emails. Then `/smartlead-campaign-upload-public` to launch as DRAFT.

**If grade < C:** Fix the top issues (from scorecard output), re-run until grade ≥ B. Don't upload a C-grade list — bounces and low reply rates damage domain reputation.

**Or wait:** If large fixes needed (missing verification, >15% bad titles), address those BEFORE spending more on enrichment.

## Related skills

- `/icp-prompt-builder` — tune the stage 2 LLM gate prompt before running stage 2
- `/cold-email-generator` — run after this scorecard passes
- `/spam-word-checker` — run on copy, not on the list
- `/smartlead-campaign-upload-public` — next step after A/B grade
- `/smartlead-spintax` — add variation to copy before upload
- `/email-deliverability-audit` — domain health check (separate from list quality)
