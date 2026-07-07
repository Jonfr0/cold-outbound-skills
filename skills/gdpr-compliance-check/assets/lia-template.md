# Legitimate Interest Assessment (LIA)

> Not a legal opinion. This document records the reasoning used to rely on GDPR Art.
> 6(1)(f) for the campaign below — adapted from the standard three-part LIA structure
> (purpose / necessity / balancing) used in EDPB and national regulator guidance, with
> extra prompts specific to B2B cold email and AI-assisted outreach. It's the artifact
> you produce if a data protection authority asks why this outreach was lawful. If Part
> 3's decision is weak or borderline, route this campaign to `needs_legal_review` rather
> than completing it as a `pass`.

## Campaign metadata

- **Client:**
- **Campaign name:**
- **Date assessed:**
- **Completed by:**
- **Markets targeted:**
- **Approx. list size:**
- **Lead source(s):**
- **Data source disclosed in first email:** Yes / No — exact wording:
- **AI used:** Yes / No — drafting / personalization / sending / reply handling / scoring:
- **AI provider/model or platform:**
- **Human approver and approval timestamp:**
- **Review-by date:** (re-assess if the offer, list, or cadence changes materially, or after 6 months — whichever comes first)

---

## Part 1: Purpose Test

Is there a genuine legitimate interest behind this processing?

- What's the specific business purpose? Use this shape: "Informing [role] at
  [company type / sector] about [specific service], because [why it's relevant to
  their job function]." A purpose like "general outreach" or "lead generation" with no
  further detail doesn't pass — sharpen it before continuing.
- What benefit do you (or your client, if this is run on their behalf) expect from the
  processing? How important is that benefit, and what's the impact if you couldn't run
  this campaign?
- Beyond the GDPR lawful-basis question, does this campaign also comply with the
  relevant electronic-marketing rules for the markets it targets — LSSI-CE for Spain,
  the equivalent ePrivacy implementation for any other market? (These checks differ
  from the GDPR legitimate-interest test and can fail independently of it.)
- If AI drafts, personalizes, sends, or classifies replies, is that processing part of
  the stated purpose, and is the AI-assisted nature disclosed where required?
- Does it comply with any other relevant law, industry code, or sector-specific
  marketing restriction that applies to this client's vertical?
- Are there other ethical concerns with this outreach — a sensitive industry, a
  vulnerable audience, a context where cold contact itself could cause harm beyond
  ordinary annoyance?

**Purpose, and conclusion of Part 1, for this campaign:**

---

## Part 2: Necessity Test

Is this processing actually necessary to achieve the purpose above?

- Will sending this campaign actually help achieve that purpose?
- Is it proportionate — could the same purpose be achieved with less data, a smaller
  list, or a less intrusive method (an existing relationship, an inbound channel, a
  referral already in motion)?
- Is there a reasonably available alternative that avoids processing this data at all?
- If AI personalization is used, which exact fields/signals are sent to the model? Are
  they the minimum needed to make the outreach professionally relevant?

**Necessity reasoning for this campaign:**

---

## Part 3: Balancing Test

Before scoring this part, screen for whether a full DPIA is required instead of (or in
addition to) this LIA: special category or criminal-offence data, large-scale
systematic profiling, children's or other vulnerable individuals' data, or novel/
invasive sourcing technology. Standard role-targeted B2B cold email usually does not
trigger a DPIA — but check if any enrichment or scraping step in this campaign's
sourcing goes beyond basic firmographic/contact data before assuming that.

**DPIA triggered?** Yes / No — if yes, stop and complete a DPIA before relying on this LIA.

### Nature of the personal data

- Is any of it special category or criminal-offence data? (Should always be "no" for
  cold B2B outreach — flag immediately and stop if it isn't.)
- Is it data people would reasonably consider particularly private?
- Does it include children's data or data about other vulnerable individuals?
- Does AI personalization use only professional data and public company/role signals,
  or does it include personal social data, consumer data, or full-profile dumps that go
  beyond what the campaign needs?
- Is the data about the person in a personal or professional capacity — is this a
  generic role address (`info@`), a named individual at a company domain
  (`nombre.apellido@empresa.com`), or a named individual at a free webmail domain
  (gmail.com, hotmail.com, etc.)? Webmail-domain addresses read as personal-life data
  and rarely survive this test — flag for removal rather than scoring them here.

### Reasonable expectations

- Is there an existing relationship with this individual, and how has their data been
  used before, if at all?
- Was the data collected directly from the individual (e.g. their own company site),
  or sourced from a third party? If third-party, what were individuals told about
  reuse, and does that cover this specific use?
- Can you produce a per-contact source/category-of-source audit trail if the recipient
  asks where their data came from?
- How long ago was the data collected, and has anything changed since that would
  affect what the individual would reasonably expect?
- Is this kind of outreach widely understood and expected in their industry, or does
  it read as novel or invasive for this audience?
- Is there any evidence about expectations from past campaigns (e.g. reply sentiment,
  complaint rate) that should inform this one?

### Likely impact

- What's the realistic impact on the recipient — an unwanted email, or something more
  significant? What's the likelihood and severity of objection or distress?
- Are some recipients likely to find this intrusive, given the content, source, and
  cadence?
- Would you be comfortable explaining this exact campaign, including how the list was
  built, directly to a recipient who asked?
- What safeguards reduce the impact for this campaign specifically (e.g. role-based
  targeting only, a capped touch count, a dual opt-out, no special-category data, no
  large-scale automated profiling, AI disclosure, human approval before send,
  suppression across campaigns)? List the ones that actually apply here.
- **Can you offer individuals a working opt-out?** Yes / No — if no, stop; this is a
  baseline requirement independent of the rest of the balancing test.
- Could AI classification, scoring, or reply handling materially affect future outreach
  to this person? If yes, is there human review or a way for the person to contest/ask
  for human review?

### Balancing test conclusion

**Conclusion for this campaign:**

---

## Part 4: AI Transparency and Automation Record

Fill this section when AI is used for drafting, personalization, sending, reply
handling, classification, scoring, or routing. Mark N/A only if no AI is used anywhere
in the campaign.

- **AI system/use:** (drafting / personalization / sending / replies / scoring / none)
- **Risk classification:** (minimal / limited / high-risk concern / N/A)
- **Prohibited-use review:** Confirm this does not use deception, manipulative targeting,
  vulnerable-person exploitation, sensitive-attribute inference, or social scoring.
- **AI disclosure wording in email:** (exact text, in the same language as the outreach, or N/A with reason)
- **Human oversight:** Who approved the campaign and when? Can they pause/override before
  send or before AI-drafted replies go out?
- **Logs retained:** model/provider where available, input data categories, prompt fields,
  output, timestamp, campaign ID, approved_by, approved_at.
- **Automated decision safeguards:** If AI suppresses, classifies, scores, or routes
  people, what human review or contest path exists?
- **Sub-processors and transfer basis:** model provider, enrichment provider, sending
  platform, CRM/runtime, DPA status, EU/US processing, DPF/SCC/other transfer basis.

**AI transparency / automation conclusion for this campaign:**

---

## Decision

- **Can you rely on legitimate interest for this processing?** Yes / No / Borderline
- **Can the AI-assisted parts proceed with the documented controls?** Yes / No / N/A / Borderline
- If Borderline or No, route this campaign to `needs_legal_review` (or `fail`, if a
  baseline requirement like the opt-out is also missing) rather than `pass`.

**Comments / rationale for this decision:**

### If proceeding without formal legal review

Only fill this in if the decision above is Borderline or No, and the campaign is being
sent anyway rather than waiting for legal review. Leave this blank if a lawyer or DPO
actually reviewed and cleared the campaign — record their input above instead. Check
`SKILL.md`'s "When Legal Review Isn't Available" section first; most borderline cases
should be tightened and re-scored before reaching this point at all.

- **Decided by:**
- **Date:**
- **Why proceeding despite the borderline/no result:**
- **Tightening already applied before this decision:**
- **Additional mitigations accepted as a trade-off:**
- **Re-check date:** (sooner than the standard review-by date above)

---

## Next Steps

- Keep this LIA on file for as long as the campaign runs, plus your standard retention
  period after — it's the record an authority would ask for.
- If Part 3 flagged a DPIA trigger, complete that DPIA before relying on this LIA.
- If Part 4 flagged an AI disclosure, approval, logging, or automated-decision issue,
  fix it and re-run the check before upload.
- Make sure this purpose and legitimate interest are reflected in the relevant privacy
  notice, including source disclosure and sub-processors where applicable (ties to the
  privacy-policy check in the main skill's Layer 0).
- Re-assess on the review-by date above, or sooner if the offer, list, or cadence
  changes materially.
