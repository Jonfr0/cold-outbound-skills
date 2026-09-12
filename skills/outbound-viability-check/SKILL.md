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
  It checks three things: economics (including TAM), channel fit (including whether their
  offer can be sold to cold traffic), and whether results are actually deliverable for
  them. All three must pass for a GO verdict.
---

# Outbound Viability Check

**Pipeline position:** This is Step 0.

```
outbound-viability-check  →  icp-onboarding  →  ai-ark-list-builder
  →  fetch / gate / QA  →  cold-email-generator  →  send
```

Run this before touching AI ARK, before writing copy, before any list work. Economically viable does not equal outbound viable, and outbound viable does not equal *deliverable for*. Check all three. Issue a verdict. Route forward or stop.

**Out of scope:** niche brainstorming, ICP interviews, list building, CSV qualification, copywriting. If asked, name the right downstream skill instead.

---

## Layer 1: Hard Exclusions — Check First

These are structurally broken for cold outbound. If a prospect matches any of these, issue `no_outbound` immediately — do not proceed to economics or channel gates.

| # | Category | Why it's a hard fail |
|---|----------|----------------------|
| 1 | **Law firms & legal practices** | Cold traffic doesn't convert; results are unattributable; bar rules restrict solicitation |
| 2 | **IT managed services & cybersecurity** | Multi-stakeholder procurement, low buyer awareness, extremely hard to attribute results. Fazio: "clients to stay away from under any circumstance — cybersecurity, IT, recruiting" (Course, Intro + Cold Email Training, "02 - The Business Model & Offers"). Note: "cybersecurity software vendors" and "MSPs" appear in his *illustrative* AI-generated sub-niche list in the Niches module — that list shows what "give me every sub-niche" returns, it is not a target list. The exclusion stands. |
| 3 | **Individual residential real estate agents** | "90% of realtors sell zero homes a year… there's never been a single person come through Client Ascension who grew a 20, 30, 50k a month agency selling to real estate agents" ("The Worst Niche You Can Pick For An Agency", 2026-06-21). **Scope this row narrowly.** Commercial RE brokers, real estate brokerages, RE investment firms and funds, investors/wholesalers, PropTech, and commercial/business lenders are on Fazio's recommended niche list and are NOT excluded here. Mortgage brokers are a **caution**, not a fail — "I'm not saying you can't, it's just way less common… the difficulty of it is probably higher" (same video). |
| 4 | **Info products, coaching, courses, masterminds** | Dead on cold traffic; audience is saturated with cold pitches; conversion economics don't work |
| 5 | **Low-ticket / thin-margin businesses** | Restaurants, residential pest control, lawn mowing, supplements, dropshipping, e-com under ~$200 AOV — LTV structurally too low |
| 6 | **Won't pay the hard-cost fee — wants pure revenue share** | Any prospect who negotiates the fixed component (the ~$600/mo tech fee in the pay-per-call model, or the equivalent minimum in any other model) down to zero and asks to work on revenue share alone. Fazio: "If they cannot afford $600 as a business owner, they are an absolute bottom feeder… do not work with this person under any circumstance" (Course, "02 - The Business Model & Offers"). He adds that there has never been a case where accepting the pure-rev-share deal went anywhere good. This is behavioural, not a category — it can surface at any stage, and it is a fail whenever it does. |

**Matching a Layer 1 category = immediate `no_outbound`. No further analysis needed.**

Row 1 (law firms) is this skill's own rule; Fazio's material takes no position on it either way.

---

## Layer 2: The Actual Cold Email Exclusions

Beyond Layer 1, cold email fails in only four structural situations — everything else is a targeting and messaging problem, not a channel problem:

1. **Pure B2C** — their customers are consumers, so you can't generate leads for them via cold email (e.g. dental, plastic surgery, med spas, gyms). This is a **channel mismatch**, not saturation: you'd run PPC or content for these clinics, not cold email to their patients. A cold-email agency cannot deliver results here.
2. **Procurement/tender-driven** — government, public sector, large-enterprise defense where the buyer's purchasing is controlled by formal RFP/tender. Cold email cannot win a tender award; the buying process doesn't admit it. (Selling *to* government contractors as private B2B firms is different and can work — judge the prospect's own buyer.)
3. **Institutional relationship-only motion** — the prospect's *own buyers* can only be reached through warm banker/CEO networks and will not take a cold-sourced meeting at all (private banking and ultra-high-net-worth wealth management are the clean examples). **Do not put deal-driven finance in this bucket.** M&A advisory firms, business brokers, investment banks, private equity firms, family offices, commercial/business lenders and commercial insurance brokers are the *first* category on Fazio's recommended niche list ("Finance & Deal-Driven", Course, Intro + Cold Email Training, "03 - Niches") — they are deal-flow businesses whose revenue tracks how many new prospects they talk to, and his own campaign script opens with "Are you looking to source more deals right now?" (Course, "09 - Writing Scripts & Launching Campaigns"). The question is never "is this firm institutional?" — it is "can the people this firm needs deal flow *from* be cold-emailed?" For a PE firm or family office that means owners of the companies they buy; for an M&A advisor it means owner-operators considering an exit. Both are cold-reachable.
4. **Referral-dominated end market** — the category the prospect *sells into* buys almost entirely on referral and personal trust, so a stranger's email cannot enter the buying process at all. Known weak fits: **financial planners, consumer insurance, B2C coaching**, and any category where referral is not merely the default motion but effectively the only one. You cannot force a category into working with cold email — if you want something to work on cold email, it has to be something that already works on cold email.

**Read blocker 4 precisely — it is not "referral-heavy prospect."** Two different questions:

| Question | Verdict |
|---|---|
| *Your prospect* acquired their own clients via referral | **Not a fail.** Outbound is an additive channel for them. See line below. |
| *Your prospect's buyers* purchase almost exclusively via referral/trust networks | **Gate 2 fail.** The leads you generate cannot convert. |

A referral-led prospect selling into a cold-reachable market is a normal `go`. A prospect
with a slick paid-acquisition history selling into a referral-only market is a `no_outbound`.
Judge the buyer's market, never the prospect's own history.

Note the boundary inside financial services: **B2B financial services, commercial lending,
M&A advisory and search funds are strong cold email fits.** It is *financial planners* and
*consumer insurance* — the consumer-facing, trust-brokered tier — that fail. Do not
generalise "finance" in either direction.

### Saturation is not an exclusion — these segments WORK

Do not exclude a niche because its inbox is "saturated." Saturation is an execution problem solved by a tighter ICP and a sharper hook. The following are commonly mistaken for exclusions but are viable with clean targeting:

- **B2B SaaS** — one of the most documented cold-email channels in existence. Saturation is real in US Series-A+ SaaS, but narrowing the ICP fixes it (a documented case moved reply rates from 2% to 11% by going from "all SaaS" to a specific company-size + tech-stack segment). Under-resourced markets (e.g. Spain) respond especially well.
- **HR Directors** — saturation is a US-enterprise problem. HR Directors at 50–200 person manufacturing/logistics firms are not drowning in cold email.
- **Marketing automation / CRM consulting** — HubSpot/Salesforce partners and CRM implementation firms actively acquire clients via cold email. Concrete, ROI-attributable pitch. (Distinct from Layer 1 IT MSP — judge the offer, not the adjacency.)
- **Corporate wellness** — no hard saturation data outside US enterprise. Mid-size-company HR buyers are reachable.
- **Fractional CFO** — works for the right sub-segment (founders at Series A–B, growing SMEs) with a specific use-case hook. Referral/inbound is the default motion, so flag it as a constraint — not a fail. The "trust-based" objection applies to wealth management, not fractional CFO services.

**Everything else in B2B is viable when the list is clean, the decision-maker is identifiable, and the hook is relevant.** The question is always execution quality — not niche eligibility. Never fail a prospect for being "referral-heavy" or "mostly inbound." Those are messaging challenges, not structural blockers.

### But saturation is still a cost — price it, don't ignore it

"Not an exclusion" is not the same as "not a factor." Two corrections to keep the rule from
being over-applied:

**There are no proven niches — only a scale of saturation.** The moment a niche gets named
publicly as proven, everyone targets it and it stops being proven, usually within days. So
never underwrite a `go` on the basis that a niche is *known* to work. Underwrite it on the
economics, the channel, and the fulfillment path. What is genuinely proven is the *offer*,
not the audience.

**Obscurity is a strong positive signal, and should raise a score.** A niche nobody thinks
to target has never been pitched marketing or AI services in any capacity, and response
rates there run materially higher for that reason alone. When two candidates are otherwise
economically identical, the obscure one wins — same business model, underserved customer
segment. Prefer the specific and unglamorous (regional logistics, industrial calibration,
niche compliance) over the visible and crowded.

**Saturation *is* a constraint when the operator has no authority yet.** An operator with no
case studies pitching a market saturated with high-authority competitors is running a much
steeper hill than the "tighten the ICP" advice implies. It is still not a structural fail —
but note it in constraints, and expect the risk-reversal structure to carry the offer.

**Never fail a niche because a scored list or a research tool ranked it low, and never
`go` because it ranked high.** Ranked niche datasets are structurally blind to current
market dynamics — whether an industry is contracting right now, and whether anyone can
currently deliver results in it — and there is no way for them to know. A composite score
collapses the response axis and the fulfillment axis into one number and hides exactly the
conflict Gate 3 exists to catch. Use such a list to generate candidates. Use these gates,
and then live testing, to decide.

---

## Workflow

1. **Get input** — a URL, company name, or short business description.
2. **Scrape / read the site** — identify what they sell, to whom, pricing signals, and how they currently acquire customers.
3. **Check Layer 1 Hard Exclusions** — if matched, stop immediately with `no_outbound`.
4. **Score Gate 1: Economics** — 7 parameters, all must pass (or be flagged unknown).
5. **Size the TAM (Gate 1b)** — a small addressable market is an economic fail, not a note.
6. **Score Gate 2: Channel fit** — the four structural cold-email blockers, Fazio's two
   hard checks (sells via calls; list can be built), plus the cold-traffic offer test on
   the prospect's own offer.
7. **Score Gate 3: Fulfillment** — can you actually get this client results?
8. **Deliver verdict** — plain English, with reasons and recommended next step.

Ask one clarifying question at a time when data is missing. After 2–3 rounds of back-and-forth, give a best-effort verdict and clearly flag any unknowns that could flip the outcome.

---

## Gate 1: Economics

All must pass, or be clearly unknown (not assumed to pass).

| # | Parameter | Pass threshold |
|---|-----------|----------------|
| 1 | LTV | ≥ $5k minimum; ideally ≥ $15k (Fazio's "$15,000 LTV rule") |
| 2 | Gross margin | ≥ 50%; ideally ≥ 70% |
| 3 | Upfront revenue | Core offer is $5k–$10k+ collected upfront, not spread over years |
| 4 | Marketing spend | Already investing in growth (ads, agencies, outbound, content) |
| 5 | **Acquisition budget (offer-agnostic)** | Can fund ~$2k–$3k/month of acquisition cost *in whatever form the offer takes* and pays the fixed component without negotiating it — see below |
| 6 | **Their buyer's deal size** | The prospect's *own* customers pay $10k+ per sale; $5k floor. Fazio's framing: a booked call must be "obviously worth $250–500 to them" |
| 7 | **TAM size** | ≥ 30,000 scrapable contacts — see below |
| 8 | **Prospect's own revenue** | ≥ ~$1M/yr. Below that "the owner or founder associates the business heavily with their personal income… when they think of paying you money, they're thinking of their personal income" (Course, "03 - Niches"). Not a category exclusion — a small firm in a great niche is still a `go_with_constraints` at best, and the constraint is that every invoice will feel personal. |

**Key ratios to check:**
- LTV:CAC ≥ 5× (ideally 10×)
- For call-based businesses with CAC in the $1.5k–$4.5k range: LTV must be ≥ $15k to be structurally sound
- Low-ticket patterns → automatic fail: supplements, sub-$200 e-com, thin-margin local services

**Use lifetime gross profit, not lifetime revenue.** LTV on its own hides the client's
cost of delivery. Take their gross margin × total revenue collected, divided by customer
count. The client is in business to make profit; an agency is simply scalping a share of
growth it can execute. If the growth you drive isn't profitable growth, you get fired and
the LTV you underwrote never materialises. A $20k LTV at 25% margin is a $5k client.

**Parameter 5 — acquisition budget, offer-agnostic.** This gate does not assume a pricing
model. It asks one question that is the same under every model Fazio teaches: *can this
prospect fund the cost of acquiring one customer, and is that cost an obvious win against
what a customer is worth to them?* His CAC conversation is the test — about five booked calls
to one closed deal at $200–$300 per call puts CAC around $1,500; "imagine their client LTV is
$10,000. You just ask your client, are you willing to pay $1,500 to acquire that customer? Yes
or no?" (Course, Client Management & Operations, "16 - Billing Ops, Weekly Invoices, Call
Qualification"). Run that arithmetic with *their* numbers and *your* offer, whichever it is.

What "can fund it" means under each of his models:

| Model | Fazio's numbers | Budget test for the prospect |
|---|---|---|
| **Pay-per-call** (his default; "the model we teach") | ~$600/mo tech fee — the literal cost of 1,000 emails/day on ListKit, scaling to $1,200 for 2,000/day — plus $200–$500 per booked/attended call. Students' real deals range $400–$1,000 tech fee + $200–$500/call (Course, "01 - Introduction"; "02 - The Business Model & Offers"). | Pays the tech fee without blinking, and can absorb call fees at run-rate: 5 calls × $300 + $600 ≈ $2,100 to acquire one customer at a 20% close (AI Cold Email Agency, "26 Close the deal and explain the numbers"). Watch for the "moment of maximum resistance" — tech fee paid, five calls booked, none closed yet, invoice arrives (AI Cold Email Agency, "16 Get paid for the results you produce"). A prospect who will visibly panic at that moment is a caution. Clients who end up paying $7k–$8k/mo in call fees complain about it and want a retainer — that is a *good* problem and a normal upsell path ("Case Study: Selling His $70k/mo Cold Email Agency for $700,000 Cash", 2026-09-01). |
| **Flat retainer** | $2,500–$5,000/mo typical; $3k is his standard reference and "a minimum of 3K plus performance bonuses for growth" is the bar he sets for AI-agency niches ("How to use AI to find profitable agency niches that aren't saturated", 2025-10-06). $5k–$8k/mo is "not a lot of money" to a business doing real volume ("Scaling a Tik Tok Agency to $29.5k/mo in 45 Days", 2023-06-12). | Can carry $3k+/mo without strain. Note the operator-side warning: a plain retainer with no guarantee is a high-commitment offer — on cold traffic "your close rate is just flat out 0%… cost per qualified call could be $600, $700, $800" ("The best offers to sell in 2025", 2025-06-02). If your offer is a retainer, the prospect's budget passing does not mean the *offer* will sell cold; risk-reversal has to carry it. |
| **Setup fee → retainer upsell** | ~$2,500 setup, ~$3,000/mo retainer, ~20% of setup clients upgrade after ~8 weeks ("This Google Sheet will get you to $100k/mo in 3 months", 2025-02-04). | Can pay the setup fee upfront; retainer capacity assessed as above. |
| **Revenue share / performance-only** | Rev share is worth taking only when the upside is uncapped and the client's own machine (sales team, case studies, LTV) makes success likely — a client who is confident it will work wants to *cap* what they pay you, not share ("Retainers or Revenue Shares - Which Should You Charge?", 2024-04-29). | A prospect who *proposes* pure rev share to avoid the fixed fee is Layer 1 row 6 — `no_outbound`. Rev share on top of a fixed component is negotiable when their deal size is large (see parameter 6). |

**Scoring parameter 5:** `PASS` when their customer LTV makes a ~$1,500–$3,000 CAC a
≥5× return *and* there is no sign they would resist the fixed component. `FAIL` when the
arithmetic does not clear or they push for zero-fixed-fee. `UNKNOWN` when you cannot get
their customer value — ask; do not assume.

**Parameter 6 — their buyer's deal size.** Check one level down the chain: what does the
prospect sell, and for how much? A client whose own customers pay $500 cannot fund $3k+/mo
of lead gen no matter how healthy their P&L looks, because every booked call has to carry
a fraction of your fee. $10k+ per sale on their side is the target; above ~$30k, a revenue
share on top of retainer becomes negotiable. This is a *separate* check from parameter 1 —
a prospect can clear the LTV bar on volume and still fail here.

**Parameter 7 — TAM size.** See the dedicated section below. A too-small TAM is an economic
fail, not a "constraint," and it is the single most common thing missed at this stage.

**How to score each parameter:**
- `PASS` — clear evidence from pricing page, case studies, or market norms
- `FAIL` — clear evidence of disqualifying economics
- `UNKNOWN` — not inferable; flag it, ask if needed, don't assume pass

---

## Gate 1b: TAM Sizing — Do Not Skip This

A small addressable market is **not** a soft constraint to note and move past. It sets a
hard revenue ceiling and it inflates cost per call before a single email is written.

**The cost-per-call spread.** For a B2B offer sold to companies doing $1M+/year, a booked
call typically costs $200–$400. In heavily-farmed small markets — coaches, marketing
agencies, consultants, "info" — a normal (not magnificent) offer routinely runs **$600–$800
per qualified call**. Same offer, same operator; the market alone roughly doubles CAC. At
60% show rates and a 20% close rate, $200–$400 per booked call puts CAC at $1,665–$3,330;
the small-market version blows straight past the $15k LTV threshold's tolerance.

**The local-maximum problem.** A sub-niche has some finite aggregate annual spend on your
category. If thirty agencies are all selling into a TAM of ~10,000 companies, everyone
equalises around a slice of market share and every one of them hits a revenue cap. The
question "how do I scale?" has no answer at that point except *expand the TAM* — and that
means rebuilding positioning, list, and copy from scratch. Catch it here instead.

**How to size it, roughly:**
- **Floor: 30,000 scrapable contacts.** "The TAM needs to be at least 30,000… you might get
  some people who say, I only want to work with founder-led dental clinics in exactly this
  city, and there's eight of them in existence. You can't work with them. Sorry, it's not
  for you" (Course, "03 - Niches"). The number comes from send volume: one client at
  $600/mo sends 1,000 emails/day = 30,000 emails/month = ~10,000 fresh leads/month with a
  three-step sequence (Course, "02 - The Business Model & Offers"). 30,000 contacts is one
  quarter of sending for a single client; anything under that is exhausted before results
  are readable.
- Count contacts you can actually pull with email addresses — not companies, and not the
  category's headline market size — in the geographies you can reach.
- Under 30,000 → `TIGHT`: `go_with_constraints` at best, and say plainly that the ceiling is
  low and the campaign will exhaust the list. Fix is usually to *widen the definition* (see
  "go broad" below), not to abandon the prospect.
- Under ~5,000 contacts → treat as a TAM fail unless deal sizes are large enough that a
  handful of clients is the whole business.
- Ask: at your client's close rate, how many total customers exist in this market *ever*?

**Go broad; do not micro the niche.** The most common way a TAM gets artificially small is
the operator stacking exclusion criteria to hit a hyper-specific company profile. Fazio:
"You need to go broad in your outreach… when you try to micro, micro, micro these people,
you end up getting rid of so many people who are good, relevant prospects… Nobody who runs
this business at high volume cares about the trickle of irrelevant leads. If they respond,
delete the message and ignore them" (Course, "03 - Niches"). A "niche" is a category with
10–30 sub-niches inside it — "finance companies" is the list; "deal origination companies"
is a filter you apply *after* the list exists. Size the TAM at the category level.

**The marketing/agency/coach segment specifically.** This is the most over-targeted market
in outbound and the most commonly proposed by people new to it, because it is the market
they can see. It is far smaller than it looks from inside it. A benchmark worth holding:
in a large, well-run cold email offer, agencies and coaches account for **under 10% of
buyers** — a business selling *only* to them would be a tenth the size. Flag it every time
someone proposes fractional CMOs, marketing automation agencies, demand gen agencies, CRO
agencies, or "agency owners" as the target. Not an automatic fail, but it must be named,
and "expand the TAM" is usually the correct advice rather than "sharpen the hook."

**Breadth is a positive signal.** The inverse pattern performs unusually well: prospects
who can serve tens of thousands of businesses across a large geography. A regional
commercial services firm with a national addressable market beats a national firm with
400 possible customers, even at similar deal sizes.

---

## Gate 2: Channel Fit

Run this only after economics pass (or are GO-worthy with caveats). This gate checks the four structural cold-email blockers identified in Layer 2, two hard checks from Fazio's niche criteria (revenue closes via sales calls; a list can actually be built), plus the cold-traffic offer test. Do not fail prospects for being inbound-focused, having long sales cycles, or having acquired their own clients by referral — those are targeting and messaging problems, not channel problems. (Blocker 4 concerns the market the prospect *sells into*, not how the prospect themselves got clients — keep those separate.)

**FAIL if:**
- Pure B2C — their customers are consumers (cold email reaches businesses, not the clinic's patients or the gym's members). Channel mismatch, not saturation.
- Procurement/tender-driven — the prospect's buyers purchase via RFP, government portal, or formal tender that cold email cannot enter
- Institutional relationship-only motion — the prospect's own buyers cannot be cold-sourced at all (private banking, UHNW wealth management). M&A advisory, business brokers, investment banks, PE, family offices and commercial lenders are NOT a fail — they are on Fazio's deal-driven target list; judge whether *their* deal sources are cold-reachable.
- **Revenue is not tied to sales calls** — the prospect does not close through calls (self-serve / product-led SaaS, B2B e-commerce, catalogue or marketplace sales). Fazio's filter: "they sell via sales calls — the way they conduct sales in their company needs to be done through sales calls" (Course, "03 - Niches"). A booked call is the unit of value in every one of his pricing models; if a call is not how this prospect makes money, there is nothing to sell them.
- **The list cannot be built** — "some niches are impossible to build a list for. You therefore cannot work with them. It literally functionally doesn't work because you can't find them" (Course, "03 - Niches"). Distinct from "the right title is hard to pin down" (a caution, below): this is when no database, scrape or directory yields the companies at all. Hard fail.
- Referral-dominated end market — the prospect's *buyers* purchase almost exclusively on referral and personal trust (financial planners, consumer insurance, B2C coaching). Judge the buyer's market, not how the prospect themselves got clients.
- **Warm-traffic-only offer** — the prospect's own offer cannot be bought by a stranger. See below. This one is usually `pivot_offer`, not `no_outbound`.

### The cold-traffic offer test

You are not just checking whether the prospect's *buyers* are reachable by email. You are
checking whether the thing they sell can be bought by someone who has never heard of them.
An outbound campaign generates cold leads; if the offer only converts warm traffic, the
leads arrive and die, and the agency eats the blame.

A cold traffic offer works on warm traffic. A warm traffic offer does **not** work on cold
traffic. That asymmetry is the whole test.

**Signals the offer is cold-traffic-ready:**
- A specific, quantifiable, promised result — not a capability, not a category
- Risk reversal: guarantee, performance pricing, pilot, or money-back
- A complete solution rather than a component the buyer must assemble
- Low perceived effort on the buyer's side
- Actively purchased by strangers in the market *right now*

**Signals it is warm-traffic-only:**
- The core deliverable is advisory, strategic, or "consulting calls" — strangers do not
  buy a consulting call
- Value depends on trust in a named individual or personal brand
- Vague or unvisualisable scope ("we help you implement X," "we optimise your Y")
- Every existing customer came from referral, network, or content, and the offer was
  designed for people who already trusted them
- Sales-management and similar embedded-operator services — these have a long track record
  of never converting cold, even for operators doing seven figures on warm traffic

**Verdict handling.** A warm-traffic-only offer is a `pivot_offer`, not a hard `no_outbound`:
the fix is for the client to build a separate front-end offer designed for cold traffic
(they can keep the warm one for inbound — two offers, not one). Say exactly that. If they
won't restructure, the honest answer is that their route is content and warm audience
building, and outbound will not work for them at all. There are no exceptions to this worth
gambling a campaign on.

**PASS — including all of the following (these are NOT channel fails):**
- Primarily referral-driven businesses that could benefit from supplemental outbound
- Businesses that currently rely on inbound — outbound is an additive channel
- Long sales cycles (60–120 days) — viable, flag for timeline expectations only
- Niches where cold outbound isn't currently used — that's an opportunity, not a blocker

**CAUTION (flag, don't fail):**
- Sales cycle >90 days — note it, set realistic timeline expectations
- Decision-maker hard to identify precisely — targeting challenge, not a channel block.
  (If the *companies* themselves cannot be listed at all, that is the "list cannot be
  built" FAIL above, not this caution.)
- Mortgage brokers — viable but uncommon; expect above-average difficulty (Fazio, "The Worst
  Niche You Can Pick For An Agency", 2026-06-21)

**Market note — Spanish-speaking markets.** "If you speak Spanish, cold emails in Spanish
performed 10 times better than English to Spanish-speaking markets. If you speak Spanish, you
should go to Spanish markets. It'll annihilate" (Course, "03 - Niches"). When the prospect
sells into Spain or LATAM and the campaign can run in Spanish, note it as a positive in the
summary — it lowers the expected cost per call.

Note: list volume is no longer handled here. Size it in **Gate 1b** and treat a small TAM
as an economic result, not a channel note.

---

## Gate 3: Fulfillment — Can You Actually Get Them Results?

Run this on every prospect that clears Gates 1 and 2. Skipping it is the most expensive
mistake available at this stage, because it does not surface until 60–90 days into a
signed engagement.

**Evaluate every prospect on two axes, not one:**

1. **Will their market respond to outreach?** — a marketing problem
2. **Can you get them results after they sign?** — a fulfillment problem

Almost everyone scores axis 1 and calls it a verdict. Axis 2 is what determines whether the
client renews, refers, and becomes a case study, or churns angry at month three.

**High response rates do not mean a good niche.** The counter-intuitive failure: an industry
in a downturn responds *enthusiastically* to lead gen outreach — their pipeline is empty and
they are desperate. They are easy to sign. Then delivery is brutal, because their whole
market is contracting and they cannot close the leads you generate. Their eagerness was the
warning sign, not the buying signal. Reply rate and deliverability of results can be
inversely correlated, and often are.

**Named current example — recruiting & staffing (as of 2026).** "Don't work with
recruiting right now. If you were to go cold email recruiters… you are gonna get responses,
and they're gonna really be interested. But when you try to get them results, they're not
gonna get any, because no one wants to hire recruiters" (Course, "03 - Niches"; same point in
"Live breakdown fixing 11 different AI Assisted Agencies", 2026-04-09). He also lists
recruiting alongside cybersecurity and IT in his "under any circumstance" exclusions
(Course, "02"). Treat recruiting/staffing as a Gate 3 `FAIL` until the hiring market turns —
and note the "right now": this row is time-stamped, re-check it, unlike Layer 1 rows 1–6.
Dying-category examples he names: newspapers, radio advertising. Contrast: "a category that
would work really well is AI — they sell AI software" (Course, "03").

**Check before issuing `go`:**
- Is this industry currently growing, flat, or contracting? Trailing signals only — this
  flips fast and no static list or scored dataset can know it.
- Do they already have case studies and proof of their own? A client who cannot convert the
  leads you send has a sales problem you cannot fix, and their poor results become your
  missing case study. Treat "no proof of their own" as a real constraint; some operators
  make it a hard requirement of every engagement they accept.
- Can they handle inbound volume — is there someone to take the calls?
- Do they understand the offer they're buying, and do they actually have the problem it
  solves, or do they just want *something* to change?
- Are there clients in this niche who are structurally easy to serve, and can you tell them
  apart from the hard ones up front?

**Scoring:** `PASS` / `CAUTION` / `FAIL`.
- `FAIL` on a contracting market with no proof and no sales capacity → `no_outbound`, even
  if economics and channel both passed. Say plainly that they will respond and then not
  convert.
- `CAUTION` → `go_with_constraints`, with the fulfillment risk written into the constraints
  and, where possible, a performance-weighted or pilot structure rather than a flat retainer.

---

## Before You Blame the Niche: Targeting Failures Look Identical

**Roughly 60% of apparent cold email niche failures are targeting failures, not niche
failures.** This matters at two moments: when someone brings you a niche that "didn't work"
and asks whether to abandon it, and when you are tempted to issue `no_outbound` on evidence
of a failed campaign rather than on structure.

A dead campaign and a dead niche are indistinguishable from the outside. Work the checks in
this order before concluding the niche is at fault:

**1. Check the list — literally open it.** The most common cause and the least suspected.
Scroll it, pick ten rows at random, and verify each one is actually the ICP. The classic
failure: an offer written for e-commerce owners, a script written for e-commerce owners, and
a purchased list where none of the contacts were e-commerce brands at all. The operator
blamed his offer, then his deliverability, then his copy. It was the list. Check it first,
every time.

**2. Check the job title.** Same offer, same script, same niche, wrong seat — sending to
marketing managers who have no purchasing authority and simply forward it to the founder.
Re-point the identical campaign at the owner or founder and it starts working. Target
decision-makers: CEO, owner, founder, VP, CMO. Exclude account managers and account
executives — they cannot buy.

**3. Check company size.** Filter out companies under ~10 employees; the 20–200 employee
band is the usual sweet spot. Revenue filters (e.g. $1M+) are useful but lossy, because many
records simply do not have the field populated — expect to widen when list volume gets thin.

**4. Only then question the niche.** If the list is genuinely the right companies, the right
titles, and the right size band, and it still produced nothing, the niche is a legitimate
suspect.

**Diagnostic shortcut:** hand the whole campaign — the entire lead list, every script, every
response line by line — to an AI and ask it to explain why it isn't working. It will surface
list and title mismatches that are invisible when you are looking at aggregate reply rates.

**Rule for this skill:** never issue `no_outbound` on the basis that "we tried this niche and
it didn't work" unless steps 1–3 have been checked. A failed campaign is not evidence about
a niche. Structure is.

---

## Verdicts

| Verdict | Meaning | Next step |
|---------|---------|-----------|
| `go` | All gates pass cleanly | → `icp-onboarding` → `ai-ark-list-builder` |
| `go_with_constraints` | Pass with flagged caveats (e.g., long cycle, small pool, 1–2 unknown params) | → `icp-onboarding` with constraints documented |
| `no_outbound` | Any gate fails clearly — including Gate 3 alone | Stop. State why. Do not list-build. |
| `pivot_offer` | Fixable if the client changes pricing, packaging, or builds a cold-traffic front-end offer | Stop until the offer is restructured. Explain exactly what must change. |

A Gate 3 failure is sufficient on its own. A prospect can pass economics, TAM and channel
cleanly and still be a `no_outbound` because their market is contracting and the leads will
not convert. Do not let three green gates override one red one.

Do not proceed to list-building on a `no_outbound` or `pivot_offer` verdict. Say so clearly.

---

## Output Format

Deliver the verdict in this structure:

```
VERDICT: [go / go_with_constraints / no_outbound / pivot_offer]

LAYER 1 — HARD EXCLUSIONS
  Category match:    [NONE / MATCHED: <category name>]

GATE 1 — ECONOMICS
  LTV (gross profit): [PASS/FAIL/UNKNOWN] — [1-line evidence]
  Gross margin:       [PASS/FAIL/UNKNOWN] — [1-line evidence]
  Upfront revenue:    [PASS/FAIL/UNKNOWN] — [1-line evidence]
  Marketing spend:    [PASS/FAIL/UNKNOWN] — [1-line evidence]
  Acq. budget:        [PASS/FAIL/UNKNOWN] — [1-line: CAC ~$1.5–3k vs their customer LTV; fixed fee accepted?]
  Their buyer's deal: [PASS/FAIL/UNKNOWN] — [1-line evidence: what their customer pays]
  Prospect revenue:   [PASS/FAIL/UNKNOWN] — [1-line: ≥ ~$1M/yr?]

GATE 1b — TAM
  Addressable count:  [~N scrapable contacts] — [PASS ≥30k / TIGHT <30k / FAIL <5k]
  Est. cost per call: [$200–400 general B2B / $600–800 over-farmed segment] — [1-line why]

GATE 2 — CHANNEL FIT
  Structural blocker: [NONE / <blocker type>] — [1-line evidence]
  Their buyer's motion:[COLD-REACHABLE / REFERRAL-DOMINATED] — [1-line: how their market buys]
  Sells via calls:    [YES / NO] — [1-line: is a booked call how they close revenue?]
  List buildable:     [YES / NO] — [1-line: can the companies be pulled from a database?]
  Cold-traffic offer: [PASS / WARM-ONLY] — [1-line: is their offer buyable by a stranger?]

GATE 3 — FULFILLMENT
  Market direction:   [GROWING / FLAT / CONTRACTING] — [1-line evidence]
  Their own proof:    [HAS CASE STUDIES / NONE] — [1-line evidence]
  Can we get results: [PASS/CAUTION/FAIL] — [1-line evidence]

SUMMARY
  [2–4 sentences plain English: why this verdict, what was decisive, what to watch]

NEXT STEP
  [Specific instruction: go to icp-onboarding, stop, or what must change first]
```

Where a gate was not reached (e.g. Layer 1 matched, or economics failed hard), omit the
later gates rather than filling them with UNKNOWN.

---

## Examples

**Example 1 — GO (B2B SaaS — saturation is an ICP problem, not a fail)**
> Spanish B2B SaaS, $18k average annual contract, ~85% gross margin, sells field-service software to mid-market logistics and facilities companies. Founder-led sales, books demos off LinkedIn and a small SDR effort. Wants more pipeline.

```
VERDICT: go

LAYER 1 — HARD EXCLUSIONS
  Category match:    NONE

GATE 1 — ECONOMICS
  LTV (gross profit): PASS — $18k ACV × ~85% margin, multi-year retention → well above $15k
  Gross margin:       PASS — ~85%, standard for SaaS
  Upfront revenue:    PASS — annual contracts billed upfront
  Marketing spend:    PASS — active SDR + LinkedIn motion
  Acq. budget:        PASS — $18k ACV makes a ~$2k CAC a 9× return under any model
  Their buyer's deal: PASS — $18k ACV to mid-market logistics/facilities buyers
  Prospect revenue:   PASS — funded, multi-rep sales team implies well past $1M/yr

GATE 1b — TAM
  Addressable count:  Mid-market logistics + facilities, ES + LATAM expansion — well
                      above 30k contacts — PASS
  Est. cost per call: $200–400 — general B2B, not an over-farmed segment

GATE 2 — CHANNEL FIT
  Structural blocker: NONE — already books demos with net-new accounts
  Sells via calls:    YES — demo-led sales motion
  List buildable:     YES — logistics/facilities firms by size and geography
  Cold-traffic offer: PASS — named software, visible scope, demo-able outcome

GATE 3 — FULFILLMENT
  Market direction:   GROWING — field-service digitisation still expanding
  Their own proof:    HAS CASE STUDIES — existing mid-market logos
  Can we get results: PASS — founder-led sales already converts cold demos

SUMMARY
  B2B SaaS is not an exclusion. Inbox saturation is real in US Series-A+ SaaS but is
  an execution problem fixed by a tight ICP — and a Spanish, under-resourced market
  responds well to clean outbound. All three gates clear; TAM is adequate and the
  market is growing, so the leads generated should actually close.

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
  LTV (gross profit): PASS — $8k–$12k/mo × ~75% over multi-month engagements
  Gross margin:       PASS — ~75%
  Upfront revenue:    PASS — monthly retainer, healthy cash flow
  Marketing spend:    CAUTION — referral-led to date, limited paid investment
  Acq. budget:        PASS — one closed engagement repays a $3k CAC in the first month
  Their buyer's deal: PASS — engagement value is itself $8k–$12k/mo
  Prospect revenue:   UNKNOWN — ask; a solo fractional CFO may be under $1M/yr

GATE 1b — TAM
  Addressable count:  TIGHT — venture-backed founders is a narrow pool; widen to
                      growing SMEs and PE-backed portfolio companies to clear it
  Est. cost per call: $200–400 if TAM widened; risks $600+ if held to VC-backed only

GATE 2 — CHANNEL FIT
  Structural blocker: NONE — referral-default, but outbound is viable
  Cold-traffic offer: CAUTION — "fractional CFO" alone is a category, not an outcome.
                      Passes only if reframed around a triggering use case with a
                      concrete deliverable (runway model, fundraise-ready books).

GATE 3 — FULFILLMENT
  Market direction:   FLAT-to-GROWING
  Their own proof:    HAS CASE STUDIES — referral clients delivered
  Can we get results: PASS — founder closes warm; cold will need a tighter hook

SUMMARY
  Fractional CFO works for this sub-segment. The "trust-based" objection applies to
  wealth management and private banking — not fractional CFO services. Two live
  constraints: the venture-backed-only TAM is thin, and the offer needs reframing from
  a role into a specific outcome before it will convert strangers.

NEXT STEP
  Proceed to icp-onboarding with constraints documented: widen beyond venture-backed,
  narrow to a triggering use case, and rewrite the front-end offer around one
  quantifiable deliverable. Expect a referral-style, low-pressure tone in copy.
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

**Example 6 — PIVOT_OFFER (warm-traffic-only offer)**
> AI consulting firm, $25k engagements, ~80% margin, five clients all from the founder's
> LinkedIn following. Sells "AI transformation strategy and implementation roadmaps."
> Wants outbound to replace content as the acquisition channel.

```
VERDICT: pivot_offer

LAYER 1 — HARD EXCLUSIONS
  Category match:    NONE

GATE 1 — ECONOMICS
  LTV (gross profit): PASS — $25k engagements at ~80% margin
  Gross margin:       PASS — ~80%
  Upfront revenue:    PASS — project-based, milestone billed
  Marketing spend:    CAUTION — organic content only, no paid history
  Acq. budget:        PASS — $25k engagements make any model's CAC trivial
  Their buyer's deal: PASS — mid-market enterprise budgets
  Prospect revenue:   PASS — five × $25k delivered

GATE 1b — TAM
  Addressable count:  Large — mid-market enterprises across multiple verticals — PASS
  Est. cost per call: $200–400 — general B2B, not an over-farmed segment

GATE 2 — CHANNEL FIT
  Structural blocker: NONE — buyers are businesses, reachable by email
  Cold-traffic offer: WARM-ONLY — "AI transformation strategy" and "roadmaps" are
                      advisory deliverables with unvisualisable scope. Every existing
                      client already trusted the founder. A stranger cannot picture
                      what they receive or what result is promised.

GATE 3 — FULFILLMENT
  Market direction:   GROWING
  Their own proof:    HAS CASE STUDIES — five delivered engagements
  Can we get results: CAUTION — leads will book, then stall at "what am I buying?"

SUMMARY
  Economics, TAM and channel all pass. The offer is the blocker: it was designed for an
  audience that already trusted the founder, and warm-traffic offers do not convert cold
  no matter how good the list or copy is. This is fixable and it is their work, not ours.

NEXT STEP
  Stop until they build a separate front-end cold traffic offer: one named, quantifiable
  outcome, a fixed scope a stranger can picture, and a guarantee or pilot price. They keep
  the existing $25k engagement for inbound — two offers, not one. Revisit after that.
```

---

**Example 7 — NO_OUTBOUND (Gate 3 — responds eagerly, impossible to deliver for)**
> Freight brokerage services firm, $40k+ annual client value, healthy margins, sells to
> shippers. Contracting freight market; rates depressed and their own volumes are down 30%
> year over year. Very keen to start immediately.

```
VERDICT: no_outbound

LAYER 1 — HARD EXCLUSIONS
  Category match:    NONE

GATE 1 — ECONOMICS
  LTV (gross profit): PASS — $40k+ annual value
  Gross margin:       PASS — healthy
  Upfront revenue:    PASS — retainer plus per-load economics
  Marketing spend:    PASS — actively investing
  Acq. budget:        CAUTION — willing, but revenue is down 30%
  Their buyer's deal: PASS — enterprise shipper contracts
  Prospect revenue:   PASS — well above $1M/yr even after the drop

GATE 1b — TAM
  Addressable count:  Large — PASS
  Est. cost per call: $200–400 — logistics is a strong, under-farmed cold email segment

GATE 2 — CHANNEL FIT
  Structural blocker: NONE — logistics and freight is a textbook cold email fit
  Cold-traffic offer: PASS — concrete, quantifiable, buyable by a stranger

GATE 3 — FULFILLMENT
  Market direction:   CONTRACTING — rates depressed, own volumes down 30% YoY
  Their own proof:    HAS CASE STUDIES — but all from the prior cycle
  Can we get results: FAIL — leads will reply; shippers are not switching brokers into
                      a soft market, so booked calls will not convert

SUMMARY
  Everything upstream passes and the eagerness is the tell, not the buying signal. They
  want lead gen badly *because* their market is down, and that same downturn is what will
  make the leads fail to close. High response rate, low deliverable result — the specific
  trap Gate 3 exists to catch. Signing them produces a churned client and no case study.

NEXT STEP
  Decline for now. Revisit when freight rates recover or if they bring a differentiated
  offer that wins share in a soft market rather than depending on category growth.
```

---

## The Verdict Is Provisional — Testing Beats Scoring

Every verdict this skill issues is a paper judgment. Paper judgments are for *deciding what
to test first*, not for deciding what is true. Do not let a `go` become a six-month
commitment to one segment.

**Test in batches, not one at a time.** Take 15–20 candidate niches that clear these gates
and run outreach at all of them. Then read the answers in order:

1. Do they respond — yes or no?
2. Do they understand the offer — yes or no?
3. Do they actually have the problem you solve — yes or no?
4. Can they afford it — yes or no?
5. Do they get on the phone?
6. Do they buy once they are on the phone?
7. Can you fulfil for this type of client without it being miserable?

If a niche fails, move on. Do not spend weeks reasoning about why it should have worked.

**Do not niche down before results exist.** Specialising is warranted when a specific
segment turns out to be both easy to sign *and* easy to get results for — that is an
operational reason, discovered, not chosen. Picking a niche because it scored well on a
spreadsheet, or because the operator happens to know people in it, is not a reason. And a
niche on the website headline does not make that niche more likely to buy; only proof for
that niche does. Niching down is for productising fulfillment, not for positioning copy.

**Re-run this check when the market moves.** A `go` issued nine months ago is stale. Market
direction — Gate 3's first question — is the fastest-moving input here and flips without
warning.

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
pricing_model: ""    # pay_per_call | retainer | setup_plus_retainer | hybrid | other
prospect_revenue: "" # approx annual revenue; flag if < $1M
tam_size: ""         # approx scrapable contact count (floor 30k)
tam_gate: ""         # pass | tight | fail
channel_gate: ""     # pass | fail | caution
sells_via_calls: ""  # yes | no
list_buildable: ""   # yes | no
cold_traffic_offer: ""  # pass | warm_only
fulfillment_gate: ""    # pass | caution | fail
market_direction: ""    # growing | flat | contracting
blockers: []         # list of specific fail reasons
constraints: []      # list of go_with_constraints caveats
next_step: ""
```

---

## Provenance — where the Fazio-sourced rules come from

Rules attributed to Daniel Fazio above were reconciled against his material on 2026-09-12
(via the `fazio-mentor` RAG). Sources used:

- Course, Intro + Cold Email Training, "01 - Introduction" — observed student pricing (tech fee + per-call ranges)
- Course, Intro + Cold Email Training, "02 - The Business Model & Offers" — B2B-only, $600 tech fee math, "under any circumstance" exclusions (cybersecurity, IT, recruiting, tech-fee negotiators)
- Course, Intro + Cold Email Training, "03 - Niches" — niche criteria, $1M/yr owner rule, 30k TAM floor, go-broad, dying industries, list-buildability, Spanish note, obscure offers
- Course, Intro + Cold Email Training, "09 - Writing Scripts & Launching Campaigns" — "source more deals" script
- Course, Client Management & Operations, "16 - Billing Ops, Weekly Invoices, Call Qualification" — CAC conversation, pay-per-call vs per-reply
- Course, Signing Clients & Sales, "26 - Closing Pay Per Call Lead Gen Deals + Script" — ROI framing on a call
- AI Cold Email Agency, "16 Get paid for the results you produce"; "26 Close the deal and explain the numbers"
- "Why most agencies make no money (the $15,000 LTV rule)" (2025-10-01) — https://www.youtube.com/watch?v=2sDq2bFIES0
- "How to use AI to find profitable agency niches that aren't saturated" (2025-10-06) — https://www.youtube.com/watch?v=OFrEoVUNc5c
- "Building a One Person Online Business with AI in 2026" (2026-02-09) — https://www.youtube.com/watch?v=rdWBPj6M4jE
- "Live breakdown fixing 11 different AI Assisted Agencies" (2026-04-09) — https://www.youtube.com/watch?v=ehInV5GEB9w
- "The Worst Niche You Can Pick For An Agency" (2026-06-21) — https://www.youtube.com/watch?v=ArpRcHb-u5w
- "Retainers or Revenue Shares - Which Should You Charge?" (2024-04-29) — https://www.youtube.com/watch?v=TsOu4COEWdQ
- "The best offers to sell in 2025" (2025-06-02) — https://www.youtube.com/watch?v=9rvFU-nK7E4
- "This Google Sheet will get you to $100k/mo in 3 months" (2025-02-04) — https://www.youtube.com/watch?v=bfrsC5d1SwA
- "Scaling a Tik Tok Agency to $29.5k/mo in 45 Days" (2023-06-12) — https://www.youtube.com/watch?v=VP47i9kdyR0
- "Case Study: Selling His $70k/mo Cold Email Agency for $700,000 Cash" (2026-09-01) — https://www.youtube.com/watch?v=TMkEDChOhyk

Rules with no Fazio source (this skill's own): law firms (Layer 1 row 1), the gross-margin
and upfront-revenue parameters, the four-blocker framing of Layer 2, and the cold-traffic
offer test's signal lists.
