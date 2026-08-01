---
name: ai-ark-list-builder
description: >-
  Converge on the right AI ARK (ai-ark.com) search-filter recipe for an ICP through a
  research-first, iterative MCP loop, then hand the user a clean recipe they replicate in the
  AI ARK web app to save and export the list visually. Use WHENEVER the user wants to build a
  lead list, prospect list, or audience in AI ARK; mentions "AI ARK search", "company search",
  "people search", "find the people from those companies", "ICP for list building"; hands over
  ICP fields; pastes a niche or example company and asks for filters; or asks to refine a list.
  Default to United States + English when unspecified, adapt to any market named.
---

# AI ARK List Builder

Converges on the right filter recipe for an ICP, hands the recipe to the user for visual build
in the AI ARK web app. MCP-first for research and validation. Search-only, never extracts.

---

## MCP Tool Inventory

### TOOLS THIS SKILL USES

| Tool | Purpose |
|---|---|
| `ai-ark:company_search` | Search 70M+ companies. Core validation tool. |
| `ai-ark:people_search` | Search 500M+ contacts. Validates title/seniority gate. |
| `ai-ark:industry_search` | Look up exact industry enum values BEFORE searching. Mandatory. |
| `ai-ark:location_search` | Exact location enum tokens for unusual geographies. |
| `ai-ark:technology_search` | Tech enums when niche is defined by stack (HubSpot, Salesforce). |

### TOOLS THIS SKILL NEVER CALLS

| Tool | Why |
|---|---|
| `ai-ark:email_finder` | Burns credits before visual QA. User does in UI. |
| `ai-ark:email_finder_results` | Companion to email_finder. Same prohibition. |
| `ai-ark:export_single` | Real-time email export. Burns credits. Off-limits. |
| `ai-ark:mobile_phone_finder` | Mobile enrichment. User controls in UI. |
| `ai-ark:personality_analysis` | Out of scope. |
| `ai-ark:reverse_people_lookup` | Not relevant to list building. |

---

## Keyword Filter Contract (READ BEFORE ANY KEYWORD SEARCH)

The AI ARK keyword filter is NOT a bare string. In the REST API it is a structured object where
every keyword phrase is matched against one or more SOURCES, each carrying a MATCH MODE. The MCP
tool flattens that object into three parameters, and **all three must be sent together**:

| Param | Value | Required |
|---|---|---|
| `keyword` | Comma-separated phrases: `warehouse management, fulfillment software` | Yes |
| `keywordMode` | `SMART` \| `WORD` \| `STRICT` | Yes |
| `keywordSources` | `NAME, KEYWORD, SEO, DESCRIPTION, INDUSTRY` | **Yes -- never omit** |

`keywordSources` is the one that gets forgotten. It is not optional and it has no default.
The `Sources:` line printed in every recipe in this skill IS this parameter -- pass it through
literally, do not treat it as documentation-only decoration.

### Failure signature (memorise this)

Omitting `keywordSources` returns:

    {"error": "401 service unavailable"}

**This is a lying error.** It is not auth, not credits, not an outage. With no source to match
against, the backend rejects the query and mislabels it as 401. If a keyword search 401s while
the SAME search without keywords succeeds, the cause is a malformed keyword filter -- add
`keywordSources` and re-run. Do not report an AI ARK outage, do not tell the user to
re-authenticate, and do not fall back to offline mode on this error.

### Verified proof (vertical-ERP niche, 15-250 employees, 2026-07-30)

| Call | Result |
|---|---|
| No keyword params at all | 2.099 companies -- works |
| `keyword` + `keywordMode`, no `keywordSources` | `401 service unavailable` |
| Bare `keyword` alone, no other filters | `401 service unavailable` |
| `keyword` + `keywordMode` + `keywordSources` | 36 companies -- works, on-target |

### Diagnosing a real 401 vs a malformed keyword filter

Run the identical search with the keyword params stripped out. If it returns results, the
service is healthy and the keyword filter was malformed. Only if the keyword-free search ALSO
401s is it a genuine service or auth problem.

---

## Viability Rules (Hard Rules, No Exceptions)

### Rule 1: Minimum Pool = 1,500 Companies
If Round 1 returns less than 1,500 totalElements, discard the niche, do not iterate.

| Pool | Verdict |
|---|---|
| <500 | Discard. Bifurcate or replace. |
| 500-1,499 | Marginal. 1 campaign only. Proceed with explicit user OK. |
| 1,500-4,999 | Viable. Multiple campaign rounds. |
| 5,000+ | Solid. Scale, segment, rotate. |

**Why this floor.** The US market holds roughly 2 million emailable decision-makers at
10-200 employee companies. In a market that size, the question is no longer "does a pool
exist" — it is "is this pool worth working." The floor is derived from
`/experiment-design`'s own requirement of 2,000+ leads per experiment arm: at the
2-contacts-per-company export cap, a single clean A/B test consumes ~2,000 companies, and
a niche you intend to run for more than one round needs meaningful headroom past that.

These numbers are a starting calibration, not measured truth. Recalibrate against real
`totalElements` counts as US niches come through, and update this table when you have them.

### Rule 2: Iterate Until 80% Quality, Hard Cap = 5 Iterations
Keep iterating company search until sample quality reaches >=80%. If the cap is hit before
reaching 80%, deliver the best recipe found, note the quality gap, and state what couldn't
be fixed. Never run iteration 6.

### Rule 3: People Search -- Same Standard as Company Search
Iterate people search until sample quality reaches >=80% on the 25-contact sample.
Same hard cap of 5 iterations. Do not stop at 1 round if quality is below threshold.
After 5 rounds without hitting 80%, deliver best recipe found and note the limitation.

### Rule 4: Export Cap = 2 Contacts Per Company
User enforces visually at export time in AI ARK UI.

---

## Workflow

Cardinal rule: research -> propose -> confirm -> run -> iterate -> hand off.

### Step 0: Verify MCP (silent, first turn only)
Confirm AI ARK MCP tools are loaded. If not, tell the user and offer offline mode.

### Step 1: Gather ICP
Target role, niche/industry, company size, geography, solution. Use what is in conversation.
Default to the United States. Ask ONE consolidated question only if critical input is missing
and can't be inferred.

### Step 2: Channel-fit gate
Refuse for tender-driven, RFP-driven, or pure-relationship niches. Redirect to cold-email-viable sub-niche.

### Step 3: Niche viability pre-check
Can this niche clear 1,500 companies? Run the keyword-free baseline first (Step 7) and read the
number before investing iterations.

There is no pre-verified US niche library yet — this skill was rebuilt for the US market and
the empirical pool counts have to be earned niche by niche. **Do not assume a niche is thin
before measuring it.** US pools run roughly 15-40x their European equivalents, and a niche
that is structurally unviable in a small market is often comfortably viable here. Measure,
then judge.

As US niches clear, record the verified `totalElements`, the working filter recipe, and any
noise pattern worth remembering, so this step stops being guesswork.

### Step 4: Research the niche
Always run `industry_search` FIRST with 3-5 keyword variants. Mandatory.
Web research for unfamiliar niches: practitioner terms, decision-maker titles, noisy adjacent industries.

LinkedIn underrepresentation rule: AI ARK employee counts = LinkedIn headcount.
Field workers (cleaning, HVAC, security) are underrepresented 3-5x on LinkedIn.
Use minEmployees 10-15 for field-service niches; 15-20 for office-based niches.

### Step 5: Propose filters (then WAIT)

Present like this:

  Proposed AI ARK search for [niche] in [geography]

  Companies:
  - Location: [enum value]
  - Employees: [min]-[max] ([rationale])
  - Industry include: [exact enum values CSV]
  - Industry exclude: [exact enum values CSV]
  - Type exclude: [government_agency, non_profit if relevant]
  - Keywords ([SMART/WORD]): [CSV]
  - Sources: NAME, KEYWORD, SEO, DESCRIPTION, INDUSTRY

  People:
  - Seniority: [enum values]
  - Titles include: [CSV]
  - Titles exclude: [CSV]
  - Location: [country]

WAIT for user approval. If they say "lanzamos" / "go" / "arrancamos" / "si" -> proceed immediately.

### Step 6: Run Company Search and analyze quality

Call `company_search` with size: 25. Report:
1. totalElements (exactly)
2. Quality table of the 25-company sample (name | description | verdict: PERFECT/Good/Borderline/Noise)
3. Quality score: % good+perfect out of 25
4. Root cause of noise (WHY are bad companies appearing)
5. Proposed fix, or final recipe if quality >= 80%

If totalElements < 1,500: discard immediately.

### Step 7: Iterate Company Search (target 80%, hard cap 5 rounds)

Common fixes:

| Problem | Fix |
|---|---|
| Software vendors | Exclude: software development, enterprise software, enterprise resource planning (erp) |
| Government agencies | Add excludeType: government_agency |
| Nonprofits/associations | Add excludeType: non_profit |
| Credit/data companies | Exclude: information services |
| Waste mgmt/remediation | Exclude: environmental services; use environmental engineering with caution |
| Residential companies | Exclude: home services, individual and family services |
| Recruitment in outsourcing | Exclude: staffing and recruiting |
| Investment firms in financial | Exclude: investment management |
| Generic SMART over-matches | Add more specific regulated-sector keywords; or try WORD |
| WORD over-filtered (below 1,500) | Back to SMART with more targeted keywords |
| `401 service unavailable` on a keyword search | Malformed keyword filter, NOT an outage. Add the missing `keywordSources`. See Keyword Filter Contract |
| Keyword search collapses the pool below 1,500 | Drop keywords entirely, keep the industry pool, apply the sub-specialism by reading companies individually |

SMART vs WORD rule: Start SMART. If noise >30% from generic matching, try WORD.
If WORD drops below 1,500, go back to SMART with more specific keywords instead.
Never stack both modes.

Baseline rule: run every niche keyword-free FIRST and record that pool, then run the keyword
variant and record it. Proceed with whichever clears 1,500 with more headroom, and report both
numbers. This is two calls per niche and it is what turns the keyword question into data.

Never print request JSON during iteration. Plain English only.

### Step 8: People Search (target 80%, hard cap 5 rounds)

Mirror company-level filters plus:
- seniority: owner, founder, partner, c_suite, director
- Title includes/excludes from Standard Personas
- location: United States (or target country)

Report totalElements + quality table of 25-contact sample (same format as company search:
name | title | company | verdict: PERFECT/Good/Borderline/Noise).

Iterate using the same logic as company search: keep refining title includes/excludes and
seniority until quality >=80% or 5 rounds are hit. Common people search noise fixes:

| Problem | Fix |
|---|---|
| Junior/IC titles appearing | Tighten excludeTitle with niche-specific list |
| Wrong department (ops, admin) | Add department exclusions or tighten title includes |
| Decision-makers at wrong companies | Tighten company-level filters inherited from Step 7 |
| Too few contacts (<50 total) | Loosen seniority (add vp, head); widen title includes |
| Person-level keywords over-filtering | Remove keyword filter entirely; title+seniority only |

Person-level keyword warning: Do NOT add keyword filters for niches where decision-makers
do not use industry jargon on LinkedIn (cleaning, PRL, field services). This cuts contacts
50-70%. Use title and seniority filters only.

### Step 9: Final recipe handoff

  FINAL RECIPE -- [NICHE NAME]

  COMPANY SEARCH
  Location:         United States
  Employees:        [min]-[max]
  Industry include: [exact enum CSV]
  Industry exclude: [exact enum CSV]
  Type exclude:     [government_agency, non_profit if used]
  Keywords [MODE]:  [CSV]
  Sources:          NAME, KEYWORD, SEO, DESCRIPTION, INDUSTRY
  Pool:             ~[N] companies | Quality: ~[X]%

  PEOPLE SEARCH
  Seniority:        owner, founder, partner, c_suite, director
  Titles include:   [CSV]
  Titles exclude:   [CSV]
  Location:         United States
  Cap at export:    2 contacts/company
  Contacts est.:    ~[N]

  NEXT STEPS (you do these in the panel):
  1. Open AI ARK -> Company Search with these filters
  2. Eyeball the list before exporting
  3. Apply 2/company cap in export modal
  4. Export with email from UI
  5. Verify emails (MillionVerifier)
  6. Import to Smartlead

---

## Standard Personas -- United States

Seniority (all niches): owner, founder, partner, c_suite, director

Title includes:
  Owner, President, Founder, Co-Founder, CEO, Managing Partner, Managing Director,
  Principal, Partner, Chief Operating Officer, Chief Revenue Officer, VP, SVP, EVP,
  Vice President of Operations, Vice President of Sales, Director of Operations,
  Head of Operations, General Manager

Title excludes:
  intern, trainee, student, assistant, associate, analyst, specialist, coordinator,
  administrator, receptionist, clerk, representative, technician, apprentice,
  "open to work", "seeking opportunities"

Seniority-inflation warning: US job titles inflate hard, and far more than European ones.
"VP" at a 30-person company is often an individual contributor; "Director" at a 20-person
agency may report to nobody. Read `company_size` alongside the title rather than trusting
the title alone, and lean on Owner/President/Founder at the small end where those titles
still mean what they say.

---

## Building the US Niche Library

There is no pre-verified niche library in this skill. It was rebuilt for the US market and
the pool counts have to be measured, not inherited.

Record each niche here as it clears, so the next run starts from data:

```
### NICHE -- [name]
Status: ACTIVE / MARGINAL / DISCARDED | Pool: ~[N] companies | Quality: ~[X]%
Verified: [YYYY-MM-DD]

  Employees:        [min]-[max]
  Industry include: [exact enum CSV]
  Industry exclude: [exact enum CSV]
  Type exclude:     [government_agency, non_profit if used]
  Keywords [MODE]:  [CSV]
  Sources:          NAME, KEYWORD, SEO, DESCRIPTION, INDUSTRY

Keyword-free baseline: [N]    Keyword variant: [N]
Noise patterns seen:  [what showed up and which exclusion fixed it]
```

Two rules for anything recorded here:

1. **Write the date.** Enum coverage and index freshness drift. A pool count with no date
   is a rumor.
2. **Never port a pool count across markets.** A niche's viability in one country says
   nothing about its viability in another. Coverage is a function of how companies in that
   country self-classify on LinkedIn, which varies enormously by market and by trade.

---

## Industry Noise Encyclopedia -- United States

Empty by design. The exclusion patterns that matter are market-specific: they come from
how companies in a given country actually classify themselves, not from the industry taxonomy
in the abstract. Populate this from observed US noise as niches come through.

Record entries as: `| industry tag | what it actually brings | action |`

Generic exclusions that hold up across most B2B niches regardless of market:

| Industry tag | What it actually brings | Action |
|---|---|---|
| individual and family services | Consumer/domestic services | Exclude for any B2B niche |
| home services | Residential services | Exclude for any B2B niche |
| staffing and recruiting | Temp agencies, headhunters | Exclude for outsourcing/consulting niches |
| software development / enterprise software | Vendors selling TO the niche, not the niche | Exclude when targeting service firms |
| information services | Credit bureaus, data brokers | Exclude for finance/consulting niches |
| non_profit / government_agency (type) | Associations, public bodies | excludeType whenever the industry pool is public-sector adjacent |

---

## Keyword Mode Decision Tree

Valid modes: `SMART` (semantic/fuzzy), `WORD` (word-boundary match), `STRICT` (exact match).
Whichever you pick, it travels with `keyword` AND `keywordSources`. See Keyword Filter Contract.

Start: SMART

- totalElements >1000 AND high noise -> try WORD
  - WORD drops below 200 -> back to SMART with more specific keywords
  - WORD quality >70% -> keep WORD
- totalElements 200-1000 AND quality <60% -> add more specific keywords (do not change mode)
- totalElements 200-1000 AND quality >=70% -> converged, stay on SMART

STRICT is a last resort: it collapses pools hard and is only worth trying on a niche defined by
an exact term of art (an acronym, a certification, a regulated designation).

Observed keyword-collapse pattern (vertical-ERP niche, 15-250 employees, 2026-07-30):
- No keywords: 2,099 companies
- SMART + all 5 sources, four on-target phrases: 36 companies
- A 98% pool collapse. Below the floor, so that niche ran KEYWORD-FREE and the
  sub-specialism was applied by reading each company individually, not by the keyword filter.

Conclusion: keyword mode is usually not the root cause. Keywords narrow far harder than
they sharpen -- always measure the keyword-free pool first, every niche, and report both
numbers. A collapse of this shape means the keyword filter is wrong for the niche, not that
the niche is absent.

---

## Substitute Niche Selection Protocol

When a niche fails the 1,500-company floor, select a substitute against these criteria, in order:

1. Primary channel must include Cold Email or LinkedIn
2. LTV >= $15,000 USD (matches `/outbound-viability-check`'s ideal band)
3. Company self-classification is reliable on LinkedIn — trades that describe themselves
   plainly in their company name or description index far better than ones that don't
4. Sort by composite score among qualifying niches

Before discarding a niche as too thin, confirm the keyword-free baseline was measured
(Step 7 baseline rule). Most apparent thinness in this pipeline has been keyword collapse,
not genuine absence of companies.

---

## Universal Rules

- Research before propose, propose before run, run before iterate, iterate before handoff.
- Minimum 200 companies: hard discard if Round 1 is below. Do not iterate.
- Iterate until 80% quality, hard cap 5 rounds for BOTH company search and people search.
- After 5 rounds without hitting 80%: deliver best recipe found, note the gap.
- Search-only: no email_finder, export_single, mobile_phone_finder. Export in UI.
- No JSON during iteration: plain English only during the loop.
- JSON only on explicit user request after handoff.
- Surface totalElements exactly, always.
- English keywords for the US, all 5 sources by default. Add a second language only when the target market actually needs it.
- Keyword filter is a THREE-param call: `keyword` + `keywordMode` + `keywordSources`. Never
  send one without the other two. `keywordSources` has no default and omitting it fails.
- A `401 service unavailable` on a keyword search means a malformed keyword filter, not an
  outage. Re-run the same search keyword-free to confirm the service is healthy before
  reporting any problem to the user.
- Measure the keyword-free pool before the keyword pool, every niche, and report both.
- Industries from enum only: invented strings return nothing. Run industry_search first.
- excludeType: government_agency whenever financial or public-sector-adjacent industries included.
- No person-level keyword filters for field-service or jargon-light niches.
- LinkedIn underrepresentation for field-service niches: minEmployees 10-15, not 20+.
- Mirror the user's working language. Enum values stay canonical.
- No MCP, no faking: offline mode if AI ARK not connected.
