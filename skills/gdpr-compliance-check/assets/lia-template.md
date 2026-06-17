# Legitimate Interest Assessment (LIA)

> Not a legal opinion. This document records the reasoning used to rely on GDPR Art.
> 6(1)(f) for the campaign below — adapted from the standard three-part LIA structure
> (purpose / necessity / balancing) used in EDPB and national regulator guidance, with
> extra prompts specific to B2B cold email. It's the artifact you produce if a data
> protection authority asks why this outreach was lawful. If Part 3's decision is weak
> or borderline, route this campaign to `needs_legal_review` rather than completing it
> as a `pass`.

## Campaign metadata

- **Client:**
- **Campaign name:**
- **Date assessed:**
- **Completed by:**
- **Markets targeted:**
- **Approx. list size:**
- **Lead source(s):**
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
  large-scale automated profiling)? List the ones that actually apply here.
- **Can you offer individuals a working opt-out?** Yes / No — if no, stop; this is a
  baseline requirement independent of the rest of the balancing test.

### Balancing test conclusion

**Conclusion for this campaign:**

---

## Decision

- **Can you rely on legitimate interest for this processing?** Yes / No / Borderline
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
- Make sure this purpose and legitimate interest are reflected in the relevant privacy
  notice (ties to the privacy-policy check in the main skill's Layer 0).
- Re-assess on the review-by date above, or sooner if the offer, list, or cadence
  changes materially.
