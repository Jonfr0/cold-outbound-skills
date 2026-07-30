---
name: ai-ark-list-builder
description: >-
  Converge on the right AI ARK (ai-ark.com) search-filter recipe for an ICP through a
  research-first, iterative MCP loop, then hand the user a clean recipe they replicate in the
  AI ARK web app to save and export the list visually. Use WHENEVER the user wants to build a
  lead list, prospect list, or audience in AI ARK; mentions "AI ARK search", "company search",
  "people search", "find the people from those companies", "ICP for list building"; hands over
  ICP fields; pastes a niche or example company and asks for filters; or asks to refine a list.
  Default to Spain + Spanish when unspecified, adapt to any market named.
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
| `keyword` | Comma-separated phrases: `erp industrial, software para fabricacion` | Yes |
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

### Verified proof (ERP industrial, Spain, 15-250 employees, 2026-07-30)

| Call | Result |
|---|---|
| No keyword params at all | 2.099 companies -- works |
| `keyword` + `keywordMode`, no `keywordSources` | `401 service unavailable` |
| Bare `keyword` alone, no other filters | `401 service unavailable` |
| `keyword` + `keywordMode` + `keywordSources` | 36 companies -- works, on-target (Mapex, Ofimatica) |

### Diagnosing a real 401 vs a malformed keyword filter

Run the identical search with the keyword params stripped out. If it returns results, the
service is healthy and the keyword filter was malformed. Only if the keyword-free search ALSO
401s is it a genuine service or auth problem.

---

## Viability Rules (Hard Rules, No Exceptions)

### Rule 1: Minimum Pool = 200 Companies
If Round 1 returns less than 200 totalElements, discard the niche, do not iterate.

| Pool | Verdict |
|---|---|
| <50 | Discard. Bifurcate or replace. |
| 50-149 | Marginal. 1 campaign only. Proceed with explicit user OK. |
| 150-199 | Below threshold. Discard. |
| 200-299 | Viable. 2-3 campaign rounds. |
| 300+ | Solid. Scale, segment, rotate. |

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
Default to Spain. Ask ONE consolidated question only if critical input is missing and can't be inferred.

### Step 2: Channel-fit gate
Refuse for tender-driven, RFP-driven, or pure-relationship niches. Redirect to cold-email-viable sub-niche.

### Step 3: Niche viability pre-check
Can this niche hit 200 in AI ARK Spain? Use the Niche Library and Industry Coverage appendix.
Known structural failures: HVAC installers (16 results), customs brokerage (82 results, unfilterable).
Say so immediately and propose substitutes rather than wasting iterations.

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
  - Keywords ([SMART/WORD]): [bilingual CSV]
  - Sources: NAME, KEYWORD, SEO, DESCRIPTION, INDUSTRY

  People:
  - Seniority: [enum values]
  - Titles include: [bilingual CSV]
  - Titles exclude: [bilingual CSV]
  - Location: [country]

WAIT for user approval. If they say "lanzamos" / "go" / "arrancamos" / "si" -> proceed immediately.

### Step 6: Run Company Search and analyze quality

Call `company_search` with size: 25. Report:
1. totalElements (exactly)
2. Quality table of the 25-company sample (name | description | verdict: PERFECT/Good/Borderline/Noise)
3. Quality score: % good+perfect out of 25
4. Root cause of noise (WHY are bad companies appearing)
5. Proposed fix, or final recipe if quality >= 80%

If totalElements < 200: discard immediately.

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
| WORD over-filtered (below 200) | Back to SMART with more targeted keywords |
| `401 service unavailable` on a keyword search | Malformed keyword filter, NOT an outage. Add the missing `keywordSources`. See Keyword Filter Contract |
| Keyword search collapses the pool below 200 | Drop keywords entirely, keep the industry pool, apply the sub-specialism by reading companies individually |

SMART vs WORD rule: Start SMART. If noise >30% from generic matching, try WORD.
If WORD drops below 200, go back to SMART with more specific keywords instead.
Never stack both modes.

Baseline rule: run every niche keyword-free FIRST and record that pool, then run the keyword
variant and record it. Proceed with whichever clears 200 with more headroom, and report both
numbers. This is two calls per niche and it is what turns the keyword question into data.

Never print request JSON during iteration. Plain English only.

### Step 8: People Search (target 80%, hard cap 5 rounds)

Mirror company-level filters plus:
- seniority: owner, founder, partner, c_suite, director
- Title includes/excludes from Standard Personas
- location: Spain (or target country)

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
  Location:         Spain
  Employees:        [min]-[max]
  Industry include: [exact enum CSV]
  Industry exclude: [exact enum CSV]
  Type exclude:     [government_agency, non_profit if used]
  Keywords [MODE]:  [bilingual CSV]
  Sources:          NAME, KEYWORD, SEO, DESCRIPTION, INDUSTRY
  Pool:             ~[N] empresas | Quality: ~[X]%

  PEOPLE SEARCH
  Seniority:        owner, founder, partner, c_suite, director
  Titles include:   [bilingual CSV]
  Titles exclude:   [bilingual CSV]
  Location:         Spain
  Cap at export:    2 contactos/empresa
  Contacts est.:    ~[N]

  NEXT STEPS (you do these in the panel):
  1. Open AI ARK -> Company Search with these filters
  2. Eyeball the list before exporting
  3. Apply 2/company cap in export modal
  4. Export with email from UI
  5. Verify emails (MillionVerifier)
  6. Import to Smartlead

---

## Standard Personas -- Spain

Seniority (all niches): owner, founder, partner, c_suite, director

Title includes (bilingual):
  gerente, CEO, director general, director comercial, director de ventas,
  fundador, propietario, socio, managing director, socio director,
  responsable comercial, jefe de ventas

Title excludes (bilingual):
  tecnico, operario, supervisor, coordinador, becario, administrativo,
  jefe de equipo, auxiliar, responsable de turno, intern, trainee, assistant, associate

Niche-specific exclusion additions:
- PRL/Occupational Health: tecnico de PRL, tecnico superior, medico, enfermero, inspector
- Cleaning/Facilities: jefe de equipo, encargado de limpieza, responsable de contrata
- Accounting/Asesoria: contable, asesor fiscal junior, graduado en practicas

---

## Niche Library -- Spain (Verified Results)

### NICHE 1 -- Commercial Cleaning & Facilities Management
Status: ACTIVE | Pool: ~301 companies

  Employees:        20-200
  Industry include: janitorial service, facilities services, facilities support services,
                    facility management, building maintenance
  Industry exclude: cleaning products, home services, individual and family services,
                    environmental services
  Keywords (SMART): limpieza comercial, limpieza oficinas, servicios de limpieza,
                    cleaning services, facility management, mantenimiento edificios
  Sources:          NAME, KEYWORD, SEO, DESCRIPTION, INDUSTRY

Niche 3 bifurcation (Industrial Cleaning): Use Niche 1 pool, different messaging.
Add to messaging variant: limpieza alimentaria, limpieza farmaceutica, HACCP, GMP,
limpieza industrial especializada.
Standalone industrial cleaning: 15-22 companies, below threshold, not viable alone.

---

### NICHE 2 -- Occupational Health Services (PRL / SPA)
Status: MARGINAL (1 campaign) | Pool: ~106 companies

  Employees:        10-150
  Industry include: business consulting and services, management consulting, compliance,
                    medical practices, health care
  Industry exclude: health insurance, home health care, mental health care,
                    staffing and recruiting, hospitals and health care,
                    wellness and fitness services
  Keywords (WORD):  prevencion de riesgos laborales, servicio de prevencion ajeno,
                    salud laboral, medicina del trabajo, vigilancia de la salud, PRL
  Sources:          NAME, KEYWORD, SEO, DESCRIPTION, INDUSTRY

NOTE: Omit person-level keyword filter in People Search. Raises contacts from ~40 to ~80-120.

---

### NICHE 4 -- Commercial HVAC (DISCARDED, 16 companies)

Spanish HVAC installers classify under construction, mechanical engineering, facilities services.
The enum "heating, ventilation, and air conditioning (hvac)" has near-zero Spanish company adoption.
Structurally unfixable. Do not attempt.

---

### NICHE 5 -- Customs Brokerage / Import-Export Consulting (DISCARDED, 82 companies)

"international trade and development" conflates customs service providers with their clients
(importers/exporters of goods). Cannot separate the two. Structurally unfixable.

---

### NICHE 6 -- Payroll & Accounting Outsourcing (Mid-Market)
Status: IN PROGRESS | Pool: ~285 companies | Round 1 quality: ~64%

  Employees:        15-150
  Industry include: accounting, bookkeeping and payroll, financial services,
                    outsourcing and offshoring consulting, business consulting and services,
                    human resources services
  Industry exclude: individual and family services, home services, staffing and recruiting,
                    investment management, information services, software development,
                    enterprise software
  Type exclude:     government_agency, non_profit
  Keywords (SMART): asesoria laboral, gestoria, nominas, outsourcing contabilidad,
                    asesoria contable, gestion nominas, contabilidad externalizada,
                    asesoria fiscal empresas, payroll outsourcing, accounting outsourcing
  Sources:          NAME, KEYWORD, SEO, DESCRIPTION, INDUSTRY

Noise patterns seen:
- Software vendors (DELSOL, Softwariza3) -- classify under business consulting and services
- Government audit bodies (Camara de Cuentas) -- use excludeType: government_agency
- Credit data firms (Experian/axesor) -- exclude information services

---

## Industry Noise Encyclopedia -- Spain

| Industry tag | What it actually brings | Action |
|---|---|---|
| environmental services | Waste mgmt, environmental remediation | Always exclude for cleaning niches |
| environmental engineering | Mixed: good (industrial cleaning specialists like DEYSE) + bad (soil remediation) | Use with caution |
| individual and family services | Domestic cleaners, home care | Always exclude for B2B |
| home services | Residential services | Always exclude for B2B |
| staffing and recruiting | Temp agencies, headhunters | Exclude for outsourcing/consulting niches |
| investment management | Asset managers, wealth managers | Exclude for financial consulting niches |
| information services | Credit data, business intelligence (Experian/axesor type) | Exclude for accounting/consulting niches |
| software development | Software vendors that sell TO asesorias | Exclude when targeting pure asesorias |
| enterprise software | Same pattern | Exclude together with software development |
| hospitals and health care | Hospitals, clinics | Exclude for PRL niche |
| wellness and fitness services | Gyms, wellness centers | Exclude for PRL niche |
| international trade and development | Conflates customs brokers + their clients | Unfixable for customs brokerage niche |
| heating ventilation and air conditioning hvac | Very low Spanish company adoption | Insufficient for HVAC niche in Spain |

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

Real-world example (industrial cleaning Spain):
- SMART generic: 116 results @ 44% quality
- WORD specific: 22 results @ 70% quality -- too few companies
- SMART specific (HACCP, alimentaria, farmaceutica): 15 results @ 80% -- niche structurally thin

Real-world example (ERP industrial Spain, 15-250 employees, 2026-07-30):
- No keywords: 2.099 companies
- SMART + all 5 sources (erp industrial, mes, software para fabricacion, erp vertical): 36
- A 98% pool collapse. Below the 200 floor, so this niche runs KEYWORD-FREE and the
  sub-specialism gets applied by reading each company individually, not by the keyword filter.

Conclusion: keyword mode is often not the root cause. Thin niche coverage in AI ARK is.
Keywords narrow far harder than they sharpen -- always measure the keyword-free pool first.

---

## Substitute Niche Selection Protocol

When original niches fail (<200 companies), select substitutes from scored niche dataset:

Selection criteria (in order):
1. Primary channel must include Cold Email or LinkedIn
2. LTV >= 10000 EUR
3. High AI ARK Spain coverage probability:
   - Financial services (insurance, accounting): very high
   - Real estate / property management: very high
   - Corporate training / B2B education: high
   - HVAC installers: very low (confirmed failure)
   - Customs brokerage: low (confirmed failure)
4. Sort by composite score among qualifying niches

Confirmed substitutes for Spain (ordered by confidence):
1. Payroll & Accounting Outsourcing -- score 7.94, est. 400-600 companies
2. Business Insurance Brokerage (Commercial Lines) -- score 7.74, est. 300-500 companies
3. Property Management Companies -- score 7.68, est. 500-800 companies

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
- Bilingual keywords for Spain: ES + EN, all 5 sources by default.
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
