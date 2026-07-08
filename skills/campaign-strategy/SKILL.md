---
name: campaign-strategy
description: Consultative cold outbound campaign strategy. Interviews the user about their business, list, and goals before generating campaign ideas grounded in what they can actually execute. Use when planning a first launch or new campaign angle for a niche. Triggers: "campaign strategy", "pick a campaign angle", "what campaign should I run", "first launch for this niche", "which campaign to test first".
---

# Campaign Strategy

Pipeline position:

```
viability-check → icp-onboarding → ai-ark-list-builder → stages 1–4
  → list-quality-scorecard → [HERE] campaign-strategy
    → cold-email-generator → spam-word-checker → smartlead upload
```

Prescribe only after listening. Ask in batches, wait for answers, then research, then generate ideas. Do not skip ahead.

Out of scope: list building, waterfall scripts, Stage 2 ICP tuning, writing copy, Smartlead upload, viability checks.

---

## Phase 1 — Discovery

### Batch 1 — The business

> "Before building a strategy, I need to understand the offer and who's buying it:
>
> 1. What are you selling, and who is the ideal buyer? (One sentence each.)
> 2. Website URL?"

Fetch the URL with WebFetch. Follow nav links — homepage, case studies, about, pricing. Extract: core value prop, named customers and results, pricing signals, target buyer language. Summarize in one paragraph and confirm accuracy before continuing.

### Batch 2 — The ICP

> "3. Who is the best customer you've had — or most want to replicate? Name, company, or describe them.
> 4. What job title actually makes the buying decision? Push past vague answers ('the CEO' at a 200-person company isn't specific enough)."

### Batch 3 — The list and tools

> "5. Do you already have a lead list, or are you building from scratch?
>    If you have a list: which niche, and is it through Stage 4 (stage4_passed.csv) or earlier in the pipeline?"

**If a list exists:** note the niche label and path (`output/niches/<slug>/stage4_passed.csv`). Primary source was AI ARK. Skip deep tool interrogation unless they want to add enrichment or rebuild the list.

**If building from scratch:** ask what tools they have for list building and enrichment. For every tool named — use Context7 MCP to verify capabilities before forming any opinion. Never assume a tool's feature set from memory.

### Batch 4 — Personalization and data

> "6. What data do you have per lead, or what can you get?"

If the user confirmed a `stage4_passed.csv` in Batch 3, pre-fill from the known schema rather than asking them to guess:

```
Confirmed available from stage4_passed.csv:
  first_name, last_name, email, title_clean, company_name,
  domain, website, linkedin_url, industry, company_size,
  niche, vendor_used, mv_status, lead_id

Optional depth (if stage3/stage2 joined):
  is_icp, confidence, icp_reason, evidence, seniority, department

Website text per domain:
  output/stage2_content_cache.json — primary source for Creative Ideas lines

NOT available without adding vendors:
  Tech stack, funding, hiring signals, LinkedIn engagement, intent data.
```

Ask the user to confirm or correct. If they're adding a new enrichment vendor, use Context7 to verify what it returns.

### Batch 5 — Goals and constraints

> "7. What's the goal for this campaign? (First launch test, scale a proven niche, test a new offer.)
> 8. Any hard constraints? (Budget, timeline, regulated language, topics you've ruled out.)"

If the user still can't name a front-end offer or CTA after Batch 1 and Batch 5 — invoke `/lead-magnet-brainstorm` before Phase 3. Do not generate campaigns without a confirmed CTA.

**CTA path check:** before accepting a CTA, classify it:
- Novel/in-demand service → direct call ask is fine
- Competitive service → pitch a resource (video, portfolio, benchmark)
- Saturated service → free deliverable required (sample work, audit, script)

If the CTA is a generic "book a call" for a competitive or saturated offer, push back and route to `/lead-magnet-brainstorm`.

---

## Phase 2 — Research

### 2a. Business website
Already done in Batch 1. If skipped, do it now.

### 2b. Tool documentation
For every tool the user confirmed in Batch 3 — use Context7 MCP. Look for: list-building filters available, data fields per lead, enrichment data and pricing, rate limits. This is non-negotiable. Suggesting a filter or personalization approach the tool doesn't support wastes the user's time.

### 2c. Confirm what's actually possible

Produce this summary and wait for the user to confirm before generating any campaign ideas:

> **List:** [niche name, row count if known, stage4_passed or earlier stage]
>
> **List building:** AI ARK [+ any other confirmed tool]
>
> **Per-lead fields confirmed:** [from Batch 4]
>
> **Personalization possible:** website cache observations (stage2_content_cache.json), title_clean, industry, company_size, ICP evidence from stage2 if joined
>
> **Cannot do without new data:** [honest gaps — funding, tech stack, hire dates, etc.]
>
> Does this match your understanding? Any corrections before I build the strategy?

**Executable-data rule:** Every campaign idea in Phase 3 must be runnable with the confirmed inventory only. If an idea requires data not in the list, mark it as a future/Phase 2 idea — do not put it in the main table.

---

## Phase 3 — Strategy Generation

### Core philosophy

Every campaign has two levers:
- **The List** — who you reach (broad → focused → niche)
- **The Message** — which value prop leads

The more focused the list, the more the message can speak directly to that segment. Broad lists need per-lead personalization to feel relevant. Niche lists can reference the filter criteria in the copy.

Every offer helps buyers do one of four things — every campaign must answer which one leads:
- Make more money / Save time / Save money / Mitigate risk

### Required campaign types

**Creative Ideas** — 2–3 observations per company drawn from `stage2_content_cache.json` about how outbound could reach buyers they don't reach today. Opening line is website-specific. "I noticed on your site..." not "Companies like yours..."

**New Role / New Leader** — Angle around `title_clean` and seniority. If no start-date data is available (common), use a title-based tension framing ("When you step into a Director role at a company like...") — do not fabricate "Saw you just joined" claims you can't verify.

**Lookalike** — Segment within the same niche CSV: companies matching the best case-study profile by `company_size` + `industry` sub-tag. No external lookalike tools unless the user has confirmed access to one.

**No-personalization** — At least one campaign built on tight targeting + a strong value prop alone — zero dynamic variables. Fastest to test; sets the clean baseline.

### Output

#### Discovery summary
One short paragraph: the offer, the confirmed ICP, the data in play, and the personalization ceiling.

#### Campaign ideas table — 15–20 ideas, broad → niche

| Campaign Name | Level | Segment | Personalization | Value Prop | Overview |
|---|---|---|---|---|---|

- **Level** — Broad / Focused / Niche
- **Segment** — which rows from `stage4_passed.csv` (filter on title_clean, industry, company_size, etc.)
- **Personalization** — which column or cache content drives the variable line
- **Value Prop** — make money / save time / save money / mitigate risk
- **Overview** — hook, personalized element, CTA, what makes this distinct from others in the table

#### No-personalization campaign
Call out the best no-personalization option explicitly with a one-sentence rationale.

#### Front-end offer suggestions
1–3 permission-based CTAs that lower the barrier to reply. Every suggestion must be **anchored** — it needs a specific deliverable AND a specific projected result. The strongest format: "I made [specific thing] for {{companyName}} — I think you can get [specific outcome] from it." Generic "free consultation" or "book a call" without an anchor is not acceptable here. See `/lead-magnet-brainstorm` for the full offer delivery path framework.

#### Recommended first campaign
One campaign from the table. Short rationale (why this one, why now). End with:

> "Run `/cold-email-generator` for [Campaign Name] on `output/niches/<slug>/stage4_passed.csv`."

One campaign. If the user wants to test two angles, that is two separate runs of `/cold-email-generator` — not two sequences in this output.

---

## Quality gates

- [ ] Website fetched, summarized, confirmed
- [ ] Every tool-specific filter verified via Context7 (only tools user named)
- [ ] Phase 2 "what's possible" summary confirmed by user
- [ ] Every campaign in main table executable with confirmed data only
- [ ] 15–20 ideas, ordered broad → niche
- [ ] Creative Ideas campaign present (website cache as source)
- [ ] New Role campaign present (title-based, honest about start-date data)
- [ ] Lookalike campaign present (CSV segment, no external tool assumed)
- [ ] At least one no-personalization campaign
- [ ] Every value prop maps to one of the four categories
- [ ] Single recommended campaign + `/cold-email-generator` handoff
- [ ] If no CTA confirmed → `/lead-magnet-brainstorm` invoked before Phase 3

---

## Output location

```
~/Desktop/project/profiles/niches/<slug>/campaign-strategy.md            # for a built niche list (engine workspace)
~/cold-email-ai-skills/profiles/<client-slug>/campaign-strategy.md       # for client work
```

---

## What to do next

- **List exists, grade ≥ B:** `/cold-email-generator` with the recommended campaign + `stage4_passed.csv`
- **No list yet:** `/ai-ark-list-builder` to build the search recipe
- **No offer/CTA:** `/lead-magnet-brainstorm` first
- **Inboxes not set up:** `/email-deliverability-audit` + `/smartlead-inbox-manager` before upload

---

## Examples

**List already built — Marketing Agencies Spain (817 leads)**

Batch 3: user confirms `output/niches/marketing-agencies-spain/stage4_passed.csv` exists, through Stage 4. Batch 4: skill pre-fills schema, user confirms `stage2_content_cache.json` is populated. Phase 2 summary: 817 leads, title_clean + website cache available, no tech stack or funding data. Phase 3: 17 campaigns. Creative Ideas leads ("Noticed on your site you serve e-commerce clients — we could build you a list of 300 e-commerce decision-makers in 2 weeks"). Recommends Creative Ideas first. Ends: "Run `/cold-email-generator` for Creative Ideas on `output/niches/marketing-agencies-spain/stage4_passed.csv`."

**No list yet — new niche**

Batch 3: user says building from scratch, has AI ARK. Skill uses Context7 to confirm AI ARK company + people search filters. Phase 2 summary: no CSV yet; AI ARK can filter by title, company size, industry, location. Phase 3: 15 campaign ideas scoped to what the list will contain post-export. Ends: "Run `/ai-ark-list-builder` to build the search recipe. Return here after `stage4_passed.csv` exists to finalize targeting."

---

## Appendix: creative stretch techniques (idea generation, Phase 3)

Use these to push past the obvious campaign angles. Every idea must still pass the executable-data rule — if the signal isn't in a confirmed column, the website cache, or an AI ARK/Apify capability you verified, drop it.

1. **Quantify the pain.** Turn a vague pain into a number the prospect recognizes. Website cache often contains enough to estimate ("your booking form has 11 fields — that's usually a 40%+ drop-off").
2. **Invert the signal.** Absence is a signal too: no careers page → not hiring → lean team pitch; no blog since 2023 → content gap pitch; no English site → international-expansion pitch.
3. **Combine two weak signals into one strong one.** Industry + company size alone are generic; industry + a website observation ("industrial automation firm whose site lists trade shows as their only lead channel") is a campaign.
4. **Segment by what they sell, not what they are.** Two agencies in the same AI ARK industry may sell to e-commerce vs. B2B SaaS — the website cache tells you which; pitch their buyer, not them.
5. **Use their own channel against the gap.** If the niche visibly relies on one acquisition channel (referrals, trade shows, Google Ads), pitch the channel they're missing.
6. **Team-structure detection.** Titles in the people list reveal structure: no SDRs at a 50-person B2B company → outbound gap; multiple "Customer Success" titles → retention-heavy, pitch new-logo acquisition.
7. **Borrow proof across the niche.** One strong result inside the niche anchors every campaign to that niche's own vocabulary ("we did X for another <niche> company in Spain").

---

## Related skills

- `/outbound-viability-check` — Step 0; must pass before list or strategy work
- `/icp-onboarding` — run if ICP isn't defined yet
- `/list-quality-scorecard` — run on `stage4_passed.csv` before this skill (grade ≥ B)
- `/outbound-list-waterfall` — full pipeline orchestrator for a new niche
- `/lead-magnet-brainstorm` — invoke when CTA is still vague
- `/cold-email-generator` — immediate next step after this skill
- `/ai-ark-list-builder` — if no list yet
- `/email-deliverability-audit` + `/smartlead-inbox-manager` — pre-launch infra
