---
name: outbound-viability-check
description: >
  Pre-pipeline gate that determines whether a prospect or client is worth pursuing
  via cold outbound. Use this skill immediately whenever someone asks "is this a good
  fit," "should we do outbound for X," "can we run cold email to Y," "viability check,"
  "is this niche worth pursuing," "client intake," or any time a new prospect, niche,
  or business type is being evaluated before list-building begins. Always run this
  BEFORE icp-onboarding, ai-ark-list-builder, or any outreach work. If the user
  pastes a URL, describes a business, or mentions a potential client — run this skill.
  It checks two things: economics and channel fit. Both must pass for a GO verdict.
---

# Outbound Viability Check

**Pipeline position:** This is Step 0.

```
outbound-viability-check  →  icp-onboarding  →  ai-ark-list-builder
  →  fetch / gate / QA  →  cold-email-generator  →  send
```

Run this before touching AI ARK, before writing copy, before any list work. Economically viable does not equal outbound viable. Check both. Issue a verdict. Route forward or stop.

**Out of scope:** niche brainstorming, ICP interviews, list building, CSV qualification, copywriting. If asked, name the right downstream skill instead.

---

## Layer 1: Hard Exclusions — Check First

These are structurally broken for cold outbound. If a prospect matches any of these, issue `no_outbound` immediately — do not proceed to economics or channel gates.

| # | Category | Why it's a hard fail |
|---|----------|----------------------|
| 1 | **Law firms & legal practices** | Cold traffic doesn't convert; results are unattributable; bar rules restrict solicitation |
| 2 | **IT managed services & cybersecurity** | Multi-stakeholder procurement, low buyer awareness, extremely hard to attribute results |
| 3 | **Real estate agents & mortgage brokers** | Power-law economics — individual agents typically can't sustain $3k+/month fees |
| 4 | **Info products, coaching, courses, masterminds** | Dead on cold traffic; audience is saturated with cold pitches; conversion economics don't work |
| 5 | **Low-ticket / thin-margin businesses** | Restaurants, residential pest control, lawn mowing, supplements, dropshipping, e-com under ~$200 AOV — LTV structurally too low |

**Matching a Layer 1 category = immediate `no_outbound`. No further analysis needed.**

---

## Layer 2: The Actual Cold Email Exclusions

Beyond Layer 1, cold email fails in only three structural situations — everything else is a targeting and messaging problem, not a channel problem:

1. **Pure B2C** — their customers are consumers, so you can't generate leads for them via cold email (e.g. dental, plastic surgery, med spas, gyms). This is a **channel mismatch**, not saturation: you'd run PPC or content for these clinics, not cold email to their patients. A cold-email agency cannot deliver results here.
2. **Procurement/tender-driven** — government, public sector, large-enterprise defense where the buyer's purchasing is controlled by formal RFP/tender. Cold email cannot win a tender award; the buying process doesn't admit it. (Selling *to* government contractors as private B2B firms is different and can work — judge the prospect's own buyer.)
3. **Institutional relationship-only motion** — private banking, family offices, and institutional M&A advisory where deals are sourced entirely through warm banker/CEO networks. Note the nuance: **SME business brokerage** targeting owner-operators considering an exit *can* work via outbound; only the institutional tier fails.

### Saturation is not an exclusion — these segments WORK

Do not exclude a niche because its inbox is "saturated." Saturation is an execution problem solved by a tighter ICP and a sharper hook. The following are commonly mistaken for exclusions but are viable with clean targeting:

- **B2B SaaS** — one of the most documented cold-email channels in existence. Saturation is real in US Series-A+ SaaS, and narrowing the ICP is the fix: a documented case moved reply rates from 2% to 11% by going from "all SaaS" to a specific company-size + tech-stack segment. Assume the buyer already gets 20+ cold emails a day and that nothing about the market is going to soften — the ICP and the hook are the only levers.
- **HR Directors** — saturation is a US-enterprise problem. HR Directors at 50–200 person manufacturing/logistics firms are not drowning in cold email.
- **Marketing automation / CRM consulting** — HubSpot/Salesforce partners and CRM implementation firms actively acquire clients via cold email. Concrete, ROI-attributable pitch. (Distinct from Layer 1 IT MSP — judge the offer, not the adjacency.)
- **Corporate wellness** — no hard saturation data outside US enterprise. Mid-size-company HR buyers are reachable.
- **Fractional CFO** — works for the right sub-segment (founders at Series A–B, growing SMEs) with a specific use-case hook. Referral/inbound is the default motion, so flag it as a constraint — not a fail. The "trust-based" objection applies to wealth management, not fractional CFO services.

**Everything else in B2B is viable when the list is clean, the decision-maker is identifiable, and the hook is relevant.** The question is always execution quality — not niche eligibility. Never fail a prospect for being "referral-heavy" or "mostly inbound." Those are messaging challenges, not structural blockers.

---

## Workflow

1. **Get input** — a URL, company name, or short business description.
2. **Scrape / read the site** — identify what they sell, to whom, pricing signals, and how they currently acquire customers.
3. **Check Layer 1 Hard Exclusions** — if matched, stop immediately with `no_outbound`.
4. **Score Gate 1: Economics** — 5 parameters, all must pass (or be flagged unknown).
5. **Score Gate 2: Channel fit** — check only the three structural cold-email blockers.
6. **Deliver verdict** — plain English, with reasons and recommended next step.

Ask one clarifying question at a time when data is missing. After 2–3 rounds of back-and-forth, give a best-effort verdict and clearly flag any unknowns that could flip the outcome.

---

## Gate 1: Economics

All five must pass, or be clearly unknown (not assumed to pass).

| # | Parameter | Pass threshold |
|---|-----------|----------------|
| 1 | LTV | ≥ $5k minimum; ideally ≥ $15k |
| 2 | Gross margin | ≥ 50%; ideally ≥ 70% |
| 3 | Upfront revenue | Core offer is $5k–$10k+ collected upfront, not spread over years |
| 4 | Marketing spend | Already investing in growth (ads, agencies, outbound, content) |
| 5 | Agency budget capacity | Can absorb $3k+/month without financial strain |

**Key ratios to check:**
- LTV:CAC ≥ 5× (ideally 10×)
- For call-based businesses with CAC in the $1.5k–$4.5k range: LTV must be ≥ $15k to be structurally sound
- Low-ticket patterns → automatic fail: supplements, sub-$200 e-com, thin-margin local services

**How to score each parameter:**
- `PASS` — clear evidence from pricing page, case studies, or market norms
- `FAIL` — clear evidence of disqualifying economics
- `UNKNOWN` — not inferable; flag it, ask if needed, don't assume pass

---

## Gate 2: Channel Fit

Run this only after economics pass (or are GO-worthy with caveats). This gate checks only the three structural cold-email blockers identified in Layer 2. Do not fail prospects for being referral-heavy, inbound-focused, or having long sales cycles — those are targeting and messaging problems, not channel problems.

**FAIL if:**
- Pure B2C — their customers are consumers (cold email reaches businesses, not the clinic's patients or the gym's members). Channel mismatch, not saturation.
- Procurement/tender-driven — the prospect's buyers purchase via RFP, government portal, or formal tender that cold email cannot enter
- Institutional relationship-only motion — private banking, family offices, institutional M&A sourced exclusively through warm networks. (SME business brokerage to owner-operators is NOT a fail.)

**PASS — including all of the following (these are NOT channel fails):**
- Primarily referral-driven businesses that could benefit from supplemental outbound
- Businesses that currently rely on inbound — outbound is an additive channel
- Long sales cycles (60–120 days) — viable, flag for timeline expectations only
- Niches where cold outbound isn't currently used — that's an opportunity, not a blocker
- Small addressable list — flag list volume as a constraint, not a channel fail

**CAUTION (flag, don't fail):**
- List volume may be tight — note it, proceed with `go_with_constraints`
- Sales cycle >90 days — note it, set realistic timeline expectations
- Decision-maker hard to identify precisely — targeting challenge, not a channel block

---

## Verdicts

| Verdict | Meaning | Next step |
|---------|---------|-----------|
| `go` | Both gates pass cleanly | → `icp-onboarding` → `ai-ark-list-builder` |
| `go_with_constraints` | Pass with flagged caveats (e.g., long cycle, small pool, 1–2 unknown params) | → `icp-onboarding` with constraints documented |
| `no_outbound` | Either gate fails clearly | Stop. State why. Do not list-build. |
| `pivot_offer` | Economics fixable if client changes pricing/offer structure | Stop until offer is restructured. Explain what needs to change. |

Do not proceed to list-building on a `no_outbound` or `pivot_offer` verdict. Say so clearly.

---

## Output Format

Deliver the verdict in this structure:

```
VERDICT: [go / go_with_constraints / no_outbound / pivot_offer]

LAYER 1 — HARD EXCLUSIONS
  Category match:    [NONE / MATCHED: <category name>]

GATE 1 — ECONOMICS
  LTV:               [PASS/FAIL/UNKNOWN] — [1-line evidence]
  Gross margin:      [PASS/FAIL/UNKNOWN] — [1-line evidence]
  Upfront revenue:   [PASS/FAIL/UNKNOWN] — [1-line evidence]
  Marketing spend:   [PASS/FAIL/UNKNOWN] — [1-line evidence]
  Agency budget:     [PASS/FAIL/UNKNOWN] — [1-line evidence]

GATE 2 — CHANNEL FIT
  Structural blocker: [NONE / <blocker type>] — [1-line evidence]

SUMMARY
  [2–4 sentences plain English: why this verdict, what was decisive, what to watch]

NEXT STEP
  [Specific instruction: go to icp-onboarding, stop, or what must change first]
```

---

## Examples

**Example 1 — GO (B2B SaaS — saturation is an ICP problem, not a fail)**
> US B2B SaaS, $18k average annual contract, ~85% gross margin, sells field-service software to mid-market logistics and facilities companies. Founder-led sales, books demos off LinkedIn and a small SDR effort. Wants more pipeline.

```
VERDICT: go

LAYER 1 — HARD EXCLUSIONS
  Category match:    NONE

GATE 1 — ECONOMICS
  LTV:               PASS — $18k ACV, multi-year retention common → LTV well above $15k
  Gross margin:      PASS — ~85%, standard for SaaS
  Upfront revenue:   PASS — annual contracts billed upfront
  Marketing spend:   PASS — active SDR + LinkedIn motion
  Agency budget:     PASS — economics easily support $3k+/month

GATE 2 — CHANNEL FIT
  Structural blocker: NONE — already books demos with net-new accounts

SUMMARY
  B2B SaaS is not an exclusion. Inbox saturation is real in US Series-A+ SaaS but is an
  execution problem fixed by a tight ICP, not a reason to walk. Field-service software
  for logistics and facilities is a specific enough wedge that the saturation objection
  mostly evaporates — these buyers are not the ones drowning in SaaS pitches. Tighten to
  one vertical + a company-size band and the hook does the work.

NEXT STEP
  Proceed to icp-onboarding. Narrow to one vertical (logistics OR facilities) and a
  company-size band before list build — do not target "all SaaS buyers."
```

---

**Example 2 — GO_WITH_CONSTRAINTS (fractional CFO — right sub-segment)**
> Fractional CFO firm, $8k–$12k/month engagements, ~75% margin. Targets venture-backed founders. Most clients have come from referrals, but the founder wants a repeatable outbound channel.

```
VERDICT: go_with_constraints

LAYER 1 — HARD EXCLUSIONS
  Category match:    NONE

GATE 1 — ECONOMICS
  LTV:               PASS — $8k–$12k/mo, multi-month engagements → strong LTV
  Gross margin:      PASS — ~75%
  Upfront revenue:   PASS — monthly retainer, healthy cash flow
  Marketing spend:   CAUTION — referral-led to date, limited paid investment
  Agency budget:     PASS — economics support agency spend

GATE 2 — CHANNEL FIT
  Structural blocker: NONE — referral-default, but outbound is viable with a
                      specific use-case hook to Series A–B founders / growing SMEs

SUMMARY
  Fractional CFO works for this sub-segment. The "trust-based" objection applies to
  wealth management and private banking — not fractional CFO services. Referral-heavy
  is a constraint, not a blocker: outbound succeeds when the hook is a concrete use
  case (runway, fundraise prep, KPI/forecasting) rather than a generic "fractional CFO."

NEXT STEP
  Proceed to icp-onboarding with constraints noted: narrow to a funding stage and a
  triggering use case. Expect a referral-style, low-pressure tone in copy.
```

---

**Example 3 — NO_OUTBOUND (Layer 1 — low-ticket economics)**
> DTC supplement brand. $49 bottles, ~3 orders per customer lifetime. Sells via Amazon and Shopify. Running Meta ads themselves.

```
VERDICT: no_outbound

LAYER 1 — HARD EXCLUSIONS
  Category match:    MATCHED: Low-ticket / thin-margin (supplements, sub-$200 AOV)

SUMMARY
  Supplements are a Layer 1 hard exclusion. LTV of ~$147 (3 × $49) cannot support any
  viable CAC in the $1.5k–$4.5k range. This is not a messaging problem — the unit
  economics are broken.

NEXT STEP
  Stop. Do not build a list. If they reposition to a subscription/bundle at $500+
  LTV, revisit under pivot_offer.
```

---

**Example 4 — NO_OUTBOUND (Gate 2 — pure B2C channel mismatch)**
> Plastic surgery clinic, procedures $6k–$20k, strong margins, actively advertising. Wants more patient bookings.

```
VERDICT: no_outbound

LAYER 1 — HARD EXCLUSIONS
  Category match:    NONE — economics are actually attractive

GATE 1 — ECONOMICS
  LTV:               PASS — $6k–$20k per procedure
  Gross margin:      PASS — high-margin elective procedures
  Upfront revenue:   PASS — paid at point of service
  Marketing spend:   PASS — already advertising
  Agency budget:     PASS — economics support agency spend

GATE 2 — CHANNEL FIT
  Structural blocker: MATCHED — pure B2C. Their buyers are individual patients,
                      not businesses. A cold-email agency cannot reach patients
                      via outbound.

SUMMARY
  The economics are excellent — this is NOT a saturation or low-ticket fail. It fails
  on channel: a cold-email agency sells to businesses, and this clinic's customers are
  consumers. The right channels here are PPC and content, not cold email. If the
  agency offered paid media this would be a fit — for cold outbound specifically, it
  is not.

NEXT STEP
  Stop for cold outbound. If the agency has a paid-media offer, route there instead.
  Otherwise refer out.
```

---

**Example 5 — NO_OUTBOUND (Gate 2 — procurement/tender-driven buyer)**
> Firm selling specialized equipment whose customers are public hospitals and government agencies. Deal sizes $200k+, strong margins. Revenue comes through public tenders and framework agreements.

```
VERDICT: no_outbound

LAYER 1 — HARD EXCLUSIONS
  Category match:    NONE

GATE 1 — ECONOMICS
  LTV:               PASS — $200k+ contracts
  Gross margin:      PASS — strong
  Upfront revenue:   UNKNOWN — depends on contract milestones
  Marketing spend:   UNKNOWN — no clear signal
  Agency budget:     PASS — deal sizes support spend

GATE 2 — CHANNEL FIT
  Structural blocker: MATCHED — procurement/tender-driven. Buyers purchase via
                      formal public RFP/framework processes that cold email cannot
                      enter.

SUMMARY
  Economics pass, but the buying motion is tender-controlled. A cold email cannot win
  a public tender award — the process doesn't admit it. Note the distinction: a
  private B2B firm that happens to sell to government contractors can still be a fit;
  it's the tender-gated buyer that fails. Here the end buyer is the public body.

NEXT STEP
  Stop. Cold outbound cannot penetrate a tender-based buying process. The right motion
  is bid/tender capture, not outreach — outside this agency's offer.
```

---

## Optional: Save Verdict

If working within a named client or campaign folder, save the verdict to:

```
~/cold-email-ai-skills/profiles/<client-slug>/viability-verdict.yaml
```

Minimal schema:
```yaml
client: ""
url: ""
date: ""
verdict: ""          # go | go_with_constraints | no_outbound | pivot_offer
economics_gate: ""   # pass | fail | partial
channel_gate: ""     # pass | fail | caution
blockers: []         # list of specific fail reasons
constraints: []      # list of go_with_constraints caveats
next_step: ""
```
