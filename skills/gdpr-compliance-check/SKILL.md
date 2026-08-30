---
name: gdpr-compliance-check
description: >
  Standalone compliance gate for cold email campaigns targeting Spain and the EU. Run
  manually after cold-email-generator produces a campaign sequence, before uploading
  to Smartlead or any sending tool. Validates the legitimate interest basis under GDPR
  Art. 6(1)(f), checks Spain's LSSI-CE and EU ePrivacy requirements, flags
  targeting/data-hygiene issues (personal vs. role-based addresses, free-webmail
  domains, Lista Robinson), verifies footer/unsubscribe/source-disclosure mechanics,
  screens AI-generated or AI-sent outreach against 2026 EU AI Act transparency and
  human-oversight obligations, updates the sequence with Smartlead-compatible AI
  disclosure footers when legally required, and saves a Legitimate Interest Assessment
  (LIA) per campaign for audit trail. **Europe-only — this is the optional EU branch, not
  the default gate.** Use it only when a campaign targets EU/EEA recipients **other than
  Ireland**. US, UK and Irish campaigns are screened by `/outbound-compliance-check`, the
  Anglosphere gate. This skill remains the home of the LIA template, which UK and Irish
  campaigns still need. Trigger on "validate GDPR," "GDPR
  check," "EU compliance," "AI Act outreach compliance," "run an LIA," mentions of
  LSSI-CE, AEPD, ePrivacy, Lista Robinson, legitimate interest, or a campaign targeting
  any European market. A structured screen, not a legal opinion — never issues
  "compliant"; the most permissive outcome is "pass — no flags raised."
---

# GDPR / LSSI-CE Compliance Check

**Optional EU branch.** The default compliance gate in this pipeline is
`/outbound-compliance-check`, which since 2026-08-30 is an Anglosphere gate screening the
US (CAN-SPAM), the UK (PECR reg. 22 + UK GDPR) and **Ireland** (S.I. 336/2011 reg. 13 +
GDPR + EU AI Act). Use this skill instead when, and only when, a campaign targets EU/EEA
recipients **outside Ireland**.

**Two things still route back here from a UK or Irish campaign**, because the Anglosphere
gate references them rather than duplicating them:
- **the LIA** — Layer 3's legitimate-interest machinery transfers to UK GDPR essentially
  unchanged, and applies to Ireland as GDPR proper. A UK/IE send with no LIA is a fail.
- **the AI Act disclosure wording and Smartlead-compatible footer format** in Layer 5 —
  needed for Ireland (an EU member state), not for the UK, which did not adopt the AI Act.

Do **not** run this skill's market/ePrivacy layers on an Irish campaign; Ireland's reg. 13
screen lives in `/outbound-compliance-check` and the two would disagree.

**Pipeline position:** runs after `cold-email-generator`, before uploading to Smartlead.

```
outbound-viability-check → icp-onboarding → list build
  → fetch / gate / QA → cold-email-generator → outbound-compliance-check → Smartlead → send
                                                        └─ EU campaign? → gdpr-compliance-check
```

**What this is:** a structured pre-flight screen, plus the actual Legitimate Interest
Assessment (LIA) document that GDPR Art. 6(1)(f) and EDPB guidance expect you to
produce for every campaign relying on legitimate interest. For AI-generated or AI-sent
outreach, it also checks the operational controls that become important in 2026 under
the EU AI Act: clear AI disclosure where required, human approval before send, data
minimization in prompts, model/sub-processor disclosure, and audit logs. It checks
what's objectively checkable — footer mechanics, targeting hygiene, source disclosure,
AI controls, missing documentation — and walks through the LIA's three-part test for
the specific campaign in front of you.

**What this is NOT:** a legal opinion. Claude is not a lawyer, and this skill doesn't
replace one. The output makes your position defensible and demonstrates accountability;
it does not guarantee AEPD or any other regulator would agree with the conclusion. For
Spain specifically, the legitimate-interest basis for B2B cold email is genuinely
contested in the available guidance — some sources treat Spain as opt-in even for B2B,
others note AEPD recognizes legitimate interest for professionally-relevant outreach to
corporate contacts. Verdicts below reflect that uncertainty honestly. Never label
anything "compliant" — only "pass" (no flags raised by this screen).

**Out of scope:** writing the email copy itself (`cold-email-generator`'s job),
consumer/B2C consent flows (different legal basis entirely), EU AI Act classification
for unrelated high-risk systems (HR, credit, education, law enforcement), and
negotiating or signing actual DPAs with vendors — Layer 0 below only checks whether
they already exist.

---

## Inputs needed before scoring

1. The drafted campaign sequence — subject lines, body copy, footer/signature.
2. The lead list or its targeting criteria — roles, company size, country, how the
   addresses were sourced.
3. Client and campaign name, for filing the LIA.
4. AI usage details, if any — AI-drafted copy, AI personalization, AI-sent messages,
   AI reply classification, model/provider used, data fields passed into prompts,
   human approver, approval timestamp, and whether AI disclosure is included.
5. Planned send date, if different from today's date. Use this to decide whether the
   EU AI Act disclosure obligation is already enforceable for the campaign.

If any of these are missing, ask for them. Don't infer or assume a pass.

---

## AI Disclosure Timing & Copy Updates

The GDPR skill owns the AI disclosure update. When disclosure is required, do not just
flag missing text — update the email sequence itself.

**Enforcement date gate**
- Before **2026-08-02**, AI disclosure is **not required**. Do not add AI disclosure
  unless the user explicitly asks for optional readiness copy, and do not flag missing
  AI disclosure as a readiness item.
- On or after **2026-08-02**, AI-drafted or AI-sent outreach that interacts with a
  natural person needs a clear disclosure unless the AI nature is genuinely obvious.
- Use the planned send date when provided; otherwise use today's date.

**How to update the sequence**
- Add the disclosure at the bottom of every email that was AI-drafted, AI-personalized,
  AI-sent, or AI-replied. Place it after the signature/footer content but before any
  platform-managed unsubscribe placeholder if moving the placeholder would break it.
- Use Smartlead spintax syntax (`{option1|option2|option3}`) with full-sentence or
  self-contained phrase alternatives. Mentally verify every possible combination; no
  broken combinations are acceptable.
- Preserve Smartlead variables exactly (`{{first_name}}`, `{{company_name}}`,
  `%signature%`, `%unsubscribe-text%`) and never use `{{company_name}}` for the sender
  company. The disclosure must name the actual sender/deployer company.
- If the user provides HTML from Smartlead, preserve the existing HTML structure and add
  the disclosure as smaller, muted text:
  `<small style="font-size:11px;line-height:1.35;color:#666;">...</small>`
- If the user provides plain text, append the spintaxed disclosure in plain text and
  note that smaller visual text requires the Smartlead HTML editor.

**Smartlead-ready disclosure snippets**

Spanish HTML:
```html
<br><br><small style="font-size:11px;line-height:1.35;color:#666;">{Este email fue redactado con la ayuda de un sistema de IA.|Este mensaje fue preparado con la ayuda de un sistema de IA.|Este correo fue redactado con apoyo de un sistema de IA.} {<Empresa> opera este sistema y es responsable de su contenido.|<Empresa> es responsable de este sistema y de su contenido.}</small>
```

English HTML:
```html
<br><br><small style="font-size:11px;line-height:1.35;color:#666;">{This email was drafted with the assistance of an AI system.|This message was prepared with help from an AI system.|This note was written with support from an AI system.} {<Company> operates this system and is responsible for its content.|<Company> is responsible for this system and its content.}</small>
```

Spanish plain text:
```text
{Este email fue redactado con la ayuda de un sistema de IA.|Este mensaje fue preparado con la ayuda de un sistema de IA.|Este correo fue redactado con apoyo de un sistema de IA.} {<Empresa> opera este sistema y es responsable de su contenido.|<Empresa> es responsable de este sistema y de su contenido.}
```

English plain text:
```text
{This email was drafted with the assistance of an AI system.|This message was prepared with help from an AI system.|This note was written with support from an AI system.} {<Company> operates this system and is responsible for its content.|<Company> is responsible for this system and its content.}
```

After updating copy, include an `UPDATED SEQUENCE` section in the output, or edit the
source file directly when the user provided a file path. State `All combos clean.` for
the disclosure spintax.

---

## Layer 0 — Standing Infrastructure (check status, don't regenerate)

These live at the agency or vendor level, not per campaign. Confirm they're in place.
If something's missing, flag it clearly as a parallel action item — don't block today's
campaign on it unless it's missing for a tool *this specific campaign actually uses*.

| # | Item | Why it matters | Check |
|---|------|------|-------|
| 1 | DPA signed with every vendor in this campaign's stack (Workspace/reseller, sending tool, warmup tool, enrichment/data provider, model/API provider, reply bot/runtime if used) | Art. 28 — mandatory wherever a vendor processes personal data for you | Y/N per vendor used |
| 2 | RoPA covers this campaign's data flow | Art. 30 — applies to nearly every business doing this regularly; the <250-employee exemption only covers genuinely occasional, non-risky processing, which cold outreach isn't | Y/N — has this client/campaign type, AI processing if used, and reply handling been logged? |
| 3 | Public privacy policy exists and is linkable from the footer | Art. 13/14 transparency obligation | Y/N |
| 4 | Privacy notice discloses relevant processors/sub-processors | Art. 13/14 + Art. 28 — model provider, sending tool, CRM, enrichment source, warmup/sending infrastructure | Y/N |
| 5 | Data-source audit trail exists per contact | Art. 14(2)(f) — source/category of source must be available for DSARs and first-contact disclosure | Y/N |
| 6 | Global suppression/opt-out process works across campaigns | GDPR/ePrivacy — unsubscribe must not be campaign-local only | Y/N |
| 7 | AI governance record exists when AI is used | EU AI Act 2026 posture — risk level, data categories, human oversight flag, approved_by, approved_at, logs | Y/N / N/A |

---

## Layer 1 — Targeting & Data Hygiene

Pull the lead list (or its targeting criteria) and check:

**Address type**, for a sample or the full list if small:
- Generic role address (`info@`, `contacto@`, `ventas@`) — not personal data under
  GDPR at all. Lower friction, but rarely the actual cold-outreach target.
- Named individual at a company domain (`nombre.apellido@empresa.com`) — personal data,
  full GDPR balancing test applies. This is the normal case for cold outreach — flag it
  as expected, not as a problem, and make sure the LIA in Layer 3 actually covers it.
- Named individual at a free webmail domain (gmail.com, hotmail.com, outlook.com,
  yahoo.com, etc.) — almost never survives the balancing test for B2B legitimate
  interest; it reads as personal-life data rather than professional data. **Flag for
  removal** unless there's a genuine pre-existing relationship or actual consent on file.

**Professional relevance** — does the offer relate to the recipient's actual job
function? Legitimate interest leans heavily on this. Flag loosely-targeted ICPs ("all
SaaS buyers," generic title lists with no functional fit) as weakening the balancing
test, not as an automatic fail.

**Data-source audit trail** — every contact should have a known source or category of
source, collection/enrichment date where available, and provider/source used. If the
list is from a purchased database without verifiable consent or legitimate-interest
basis at collection, flag it as a serious LIA weakness. If the campaign copy does not
disclose the source/category of source at first contact, Layer 2 should fail until
fixed.

**AI personalization minimization** — if AI generated any personalization, check what
data went into the prompt. Passing a narrowly relevant professional signal (role,
company, hiring/funding/news trigger, public company page) is usually proportionate.
Passing full LinkedIn histories, personal social activity, consumer data, private
emails, or sensitive/special-category data is not. If the system cannot explain which
fields were used, flag it at least `pass_with_flags`; if excessive or sensitive data
was used, route to `needs_legal_review` or `fail` depending on severity.

**Spain-specific suppression check** — before sending into Spain, the list should be
checked against Spain's national do-not-contact registry, **Lista Robinson**
(listarobinson.es), and any sector-specific exclusion list that applies. Ask whether
this check has been run against the current list. Don't assume yes.

---

## Layer 2 — Structural / Footer Mechanics

Check the actual drafted copy for:

- **Sender identification** — the real company name appears, not just a person's name.
- **Physical or registered business address** in the footer.
- **Working opt-out**, both forms present: a text-reply option (e.g. responder "Baja")
  AND an actual clickable link. Confirm Smartlead's unsubscribe placeholder/header is
  turned on for this campaign (`%unsubscribe-text%` plus the one-click header toggle in
  campaign settings) — Smartlead doesn't have a literal keyword-list auto-unsubscribe
  field, so don't assume one exists; the reply-based half of compliance depends on the
  wording itself plus Smartlead's default stop-on-any-reply behavior.
- **Source disclosure** — the first contact should disclose where the data came from or
  the category of source, e.g. "I found your details through public professional
  sources" or the named provider if that is accurate. Missing source disclosure is an
  Article 14 transparency gap.
- **AI disclosure when AI is used** — before 2026-08-02, mark this N/A / not yet
  required and do not add disclosure unless the user explicitly asks. On or after
  2026-08-02, AI-drafted or AI-sent outreach intended to interact with a natural person
  should include a clear disclosure unless the AI nature is genuinely obvious. The GDPR
  skill is responsible for adding or updating this footer using the Smartlead-ready
  spintax snippets above, in the same language as the outreach, at smaller visual size
  when HTML is available.
- **Subject-line honesty** — doesn't misrepresent the sender or the nature of the email.
- **No false personal intimacy** — the copy doesn't pose as a non-commercial personal
  message when it's a sales sequence.

Mark each PASS / FAIL / MISSING with a one-line note.

---

## Layer 3 — Legitimate Interest Assessment (the actual LIA)

Walk through GDPR's three-part test for *this specific campaign* and fill in
`assets/lia-template.md`:

1. **Purpose test** — the specific, articulable business purpose, plus whether the
   campaign separately complies with electronic-marketing rules (LSSI-CE, or the
   equivalent ePrivacy implementation) beyond the GDPR basis itself. A vague purpose
   ("general outreach") doesn't pass.
2. **Necessity test** — is email proportionate to that purpose, with no reasonably
   available less-intrusive route? Usually yes for cold B2B outreach — write down why
   for this campaign specifically. If AI personalization is used, explain why the exact
   data fields passed to the model are necessary and why less data would not achieve the
   same relevance.
3. **Balancing test** — first screen whether this actually needs a full DPIA instead
   (special category data, large-scale profiling, vulnerable individuals, novel
   sourcing tech — rare for standard cold email, but check). Then work through three
   sub-areas: the **nature of the data** (is this a role address, a named individual at
   a company domain, or a named individual at a free webmail domain — webmail addresses
   should be flagged for removal here, not scored), **reasonable expectations** (existing
   relationship, how the data was sourced, whether this kind of outreach is normal for
   the industry), and **likely impact** (objection risk, cadence, and whether a working
   opt-out actually exists — a hard requirement, not just a balancing factor). If AI is
   used, include the automated nature of personalization/reply handling, source
   disclosure, human approval, and whether any automated classification could affect
   future outreach.

Write the outcome of each part in plain language — this is the artifact that
demonstrates accountability if AEPD (or any DPA) ever asks. Save the filled template to:

```
~/cold-email-ai-skills/profiles/<client-slug>/compliance/<campaign-slug>-lia.md
```

---

## Layer 4 — Jurisdiction Notes

**Spain (primary market) — the strict default.** LSSI-CE (Ley 34/2002) sits on top of
GDPR and LOPDGDD, enforced by AEPD — rated among the strictest, most active EU
regulators. The legitimate-interest basis for B2B cold email is contested rather than
settled in the available guidance, so treat Spain as the strict read by default:
targeted, role-relevant outreach to named individuals at real company domains, a fully
documented LIA, a working dual opt-out, and a Lista Robinson check. "It's B2B so
consent doesn't matter" is not a safe assumption here — that's the part of the original
brief that needed correcting, and it's the single most common shortcut agencies take.

**Any other European market** — read `references/country-notes.md` before scoring.
It covers Germany, Belgium, Austria, France, the Netherlands, Italy, Ireland, Poland,
and the UK. Only load it when a campaign actually targets one of those markets — don't
pull it in for Spain-only campaigns. **Its Ireland and UK sections are now superseded by
`/outbound-compliance-check` and its `references/regime-matrix.md`** — read those two
instead for either market; the notes here predate the Anglosphere gate and are kept only
for the other seven countries.

---

## Layer 5 — AI Act / AI Automation Screen

Run this layer whenever any part of the campaign is AI-drafted, AI-personalized,
AI-sent, AI-prioritized, or AI-classified. If no AI is used, mark this layer N/A.

**AI scope and risk classification**
- Identify what AI does: copy drafting, per-lead personalization, send scheduling,
  reply drafting, reply classification, lead scoring, suppression, or routing.
- Classify the use case: standard B2B outbound is usually limited/minimal risk, but
  do not assume. If the system makes decisions in HR, credit, education, law
  enforcement, access to essential services, or another Annex III-style domain, stop
  and route to `needs_legal_review`.
- If a high-risk concern is present, this cold-email screen is not enough. Flag the need
  for the AI Act governance pack: risk-management record, data-governance documentation,
  technical documentation, logging, human oversight, FRIA where applicable, incident
  reporting, and post-market monitoring.
- Confirm the campaign is not using any Article 5 prohibited practice: deception,
  manipulative targeting, exploitation of vulnerable people, sensitive-attribute
  inference, or social scoring.

**Article 50 transparency**
- Before 2026-08-02, disclosure is not required. Mark AI disclosure as N/A / not yet
  required, do not add disclosure by default, and do not downgrade the verdict for
  missing disclosure.
- On or after 2026-08-02, if an AI system generates or sends text that interacts with a
  natural person, check whether the email clearly discloses AI assistance unless the
  context makes it obvious.
- Missing AI disclosure for AI-generated or AI-sent email on or after 2026-08-02 should
  be treated as `fail` until fixed. Fix it by updating the sequence with the smaller
  Smartlead spintax disclosure footer from this skill.

**Human oversight**
- Confirm a human approved this campaign before send, with `approved_by` and
  `approved_at` recorded for this campaign or material configuration change.
- Confirm a human can pause, override, or edit AI-generated sends/replies.
- Auto-send reply bots should be conservative: high-confidence scheduling may be
  acceptable only after trust is established; pricing, objections, custom questions,
  and low-confidence outputs should route for approval.

**Logging and audit trail**
- Confirm logs retain model/provider where available, data categories used, prompt/input
  fields, output, timestamp, campaign ID, and approver metadata.
- Confirm logs are retained long enough to answer complaints, DSARs, and internal audit
  requests. Use at least 6 months as the minimum benchmark if no stricter retention
  policy exists.

**Automated decision-making**
- Confirm AI is not making a legal or similarly significant decision about a person.
- If AI classifies replies or suppresses contacts, confirm there is human review for
  material decisions or a clear route for the person to contest/ask for human review.

**Sub-processors and transfers**
- Identify model provider, enrichment provider, sending platform, CRM, and any runtime
  agent. Confirm DPA/sub-processor disclosure and transfer basis for EU personal data.
- If EU contact data is processed on US infrastructure, flag the transfer basis
  (DPF/SCCs/other) and whether the client has sector-specific data-residency concerns.

---

## Workflow

1. Collect the campaign copy, the lead list / targeting criteria, the client + campaign
   name, and the planned send date. If AI is used, collect the AI usage details listed
   in Inputs.
2. Run Layer 0 — flag infrastructure gaps, don't block on them alone.
3. Run Layer 1 — flag webmail-domain, off-target leads, weak data provenance, and
   excessive AI-personalization data.
4. If AI disclosure is required on the planned send date, update the sequence with the
   smaller Smartlead spintax disclosure footer before scoring Layer 2. If no disclosure
   is required yet, leave the sequence unchanged.
5. Run Layer 2 — PASS/FAIL/MISSING per footer, source disclosure, opt-out, and AI
   disclosure item.
6. Run Layer 3 — fill and save `lia-template.md` with the real reasoning for this
   campaign.
7. If the campaign reaches beyond Spain, pull in `references/country-notes.md` for the
   relevant market(s).
8. Run Layer 5 when AI is used. Mark N/A only when the campaign uses no AI in drafting,
   personalization, sending, scoring, classification, or reply handling.
9. Issue a verdict and save it alongside the LIA. Include `UPDATED SEQUENCE` if copy was
   changed.

Ask one clarifying question at a time when something needed to score is missing.
Don't assume a pass to fill a gap.

---

## Verdicts

| Verdict | Meaning | Next step |
|---|---|---|
| `pass` | All GDPR, ePrivacy, LIA, and AI layers clean; AI layer may be N/A | Proceed to upload/send. Keep the saved LIA on file. |
| `pass_with_flags` | LIA documented; minor fixable issues only (e.g. a few webmail addresses to strip, RoPA needs a one-line update, minor audit-trail cleanup) | Fix the flagged items, then proceed — don't block on these alone. |
| `needs_legal_review` | The balancing test is weak or borderline, strict-market exposure is high, AI uses excessive/unclear data, transfers/sub-processors are uncertain, or automated decisions may affect people materially | Stop. Get an actual Spanish or EU data-protection lawyer/DPO to review before sending. If that's not available right now, see "When Legal Review Isn't Available" below — don't just override the flag silently. |
| `fail` | Missing opt-out mechanism, missing sender ID, missing source disclosure, missing required AI disclosure on or after 2026-08-02, prohibited AI practice, or list is mostly non-professional/webmail addresses | Stop. Fix the structural issue, then re-run this check. |

---

## When Legal Review Isn't Available

A `needs_legal_review` verdict means the balancing test (or the market read) is
genuinely uncertain — not that the campaign is dead. If a lawyer or DPO consultation
genuinely isn't available right now, work through this before deciding what to do.

**Step 1 — identify what specifically drove the verdict.** It's almost always one or
two of the following, not the whole campaign:

| Driver | What it looks like | Tightening fix |
|---|---|---|
| Loose ICP / weak professional relevance | Offer only loosely connects to the role; broad title lists | Narrow the role/seniority criteria; drop segments where the "why this role" line is weak; require one explicit relevance sentence per segment |
| Ambiguous data sourcing | List built from scraped social content, comment sections, or a purchased list with unverified consent/legitimate-interest basis | Re-source from a documented B2B provider with a signed DPA; drop the ambiguous contacts rather than keeping them in this campaign |
| Strict-market read without strong mitigants | Spain/Germany/Italy cluster, generic sequence-style copy, no differentiator | Increase personalization per contact; cut to a single tightly-justified touch instead of a multi-step cadence; consider routing this segment through a warmer channel instead of cold outbound |
| Cadence/volume too high to support an individualized claim | Long multi-touch sequence at high volume | Reduce touch count, widen spacing, cap segment size so the LIA's claims are credible at that scale |
| High-friction or buried opt-out | Opt-out present but not prominent, or the one-click header isn't actually enabled | Move the opt-out earlier in the copy, confirm Smartlead's unsubscribe header toggle is on, shorten the reply phrase |
| Material share of webmail/off-target addresses | Borderline-personal data dragging Part 3's "nature of the data" question | Actually remove those contacts and re-score the cleaned list — this alone often resolves it |
| AI disclosure / governance gap | On or after 2026-08-02, AI-generated or AI-sent outreach has no disclosure; or any AI campaign has no human approval record or no logs | Add the smaller Smartlead spintax disclosure footer when required, record approved_by/approved_at, log data fields/model/output, and keep auto-send disabled until approval flow is proven |
| Excessive AI personalization data | Full profiles, personal social activity, or sensitive data passed to the model | Reduce prompt payload to the narrow professional signal needed for relevance; remove sensitive/personal-life data entirely |
| Cross-border / sub-processor uncertainty | EU data sent to unclear model/sending infrastructure with no DPA or transfer basis | Confirm DPA, sub-processor disclosure, DPF/SCC/transfer basis, or route through EU-resident infrastructure |

**Step 2 — apply the matching fix(es) and re-run Layers 1–3.** Many
`needs_legal_review` verdicts move to `pass` or `pass_with_flags` once the specific
weak link is addressed. That's tightening the campaign, not getting a legal opinion —
it doesn't require a lawyer.

**Step 3 — be honest about the limit.** If, after applying the relevant fix, Part 3's
balancing-test conclusion is still genuinely uncertain, tightening has done what it
can. That's a sign this specific judgment call actually needs a human — not a signal
to keep adjusting settings until the screen stops flagging it. A one-off paid
consultation with a data-protection lawyer or fractional DPO is usually proportionate
relative to the fine exposure (up to 4% of turnover under GDPR), especially since most
campaigns should clear Layers 1–3 without ever reaching this tier.

**Step 4 — if proceeding anyway without resolving it, document that decision.** Don't
silently override the flag. Fill in the "If proceeding without formal legal review"
section of `assets/lia-template.md` — who decided, why, and what extra mitigations
were added. That turns an unreviewed risk into a documented, informed business
decision instead of an oversight.

---

## Output Format

```
VERDICT: [pass / pass_with_flags / needs_legal_review / fail]

LAYER 0 — INFRASTRUCTURE
  DPAs in place:        [Y/N per vendor used in this campaign]
  RoPA covers this:     [Y/N]
  Privacy policy:       [Y/N]
  Sub-processors listed: [Y/N]
  Source audit trail:    [Y/N]
  Global suppression:    [Y/N]
  AI governance record:  [Y/N/N/A]

LAYER 1 — TARGETING & DATA HYGIENE
  Address breakdown:    [role-based / named-corporate / named-webmail counts]
  Professional fit:     [tight / loose] — [1-line note]
  Data source:           [provider/public source/purchased/unknown] — [audit-trail note]
  AI data minimization:  [PASS/FAIL/N/A] — [fields passed to model]
  Lista Robinson check: [confirmed / not confirmed]

LAYER 2 — FOOTER MECHANICS
  Sender ID:            [PASS/FAIL]
  Physical address:     [PASS/FAIL]
  Opt-out (link+reply):  [PASS/FAIL]
  Source disclosure:     [PASS/FAIL]
  AI disclosure:         [PASS/FAIL/N/A/not required until 2026-08-02]
  Subject honesty:       [PASS/FAIL]

LAYER 3 — LIA
  Purpose test:    [1-2 lines]
  Necessity test:  [1-2 lines]
  Balancing test:  [1-2 lines]
  Saved to:        ~/cold-email-ai-skills/profiles/<client-slug>/compliance/<campaign-slug>-lia.md

LAYER 4 — JURISDICTION
  Markets targeted: [Spain / Spain + others]
  Notes:            [anything market-specific worth flagging]

LAYER 5 — AI ACT / AUTOMATION
  AI used:             [yes/no] — [drafting / personalization / sending / replies / scoring]
  Risk classification: [minimal / limited / high-risk concern / N/A]
  Prohibited use:      [PASS/FAIL/N/A]
  Human approval:      [approved_by + approved_at / missing / N/A]
  Logging:             [PASS/FAIL/N/A]
  Automated decisions: [PASS/FAIL/N/A]
  Sub-processors:      [model/sending/enrichment stack + transfer basis]

SUMMARY
  [2-4 plain-English sentences: why this verdict, what was decisive, what to fix or watch]

NEXT STEP
  [concrete instruction]

UPDATED SEQUENCE (include only if disclosure copy was added or changed)
  [spintaxed sequence/email bodies with smaller HTML disclosure text when applicable]
  All combos clean.

TIGHTENING OPTIONS (only fill in if VERDICT is needs_legal_review)
  Driver:            [which specific layer/test pushed this here — see the table in
                      "When Legal Review Isn't Available"]
  Suggested fix(es): [1-3 concrete changes mapped to that driver]
  After re-running:  [pass / pass_with_flags / still needs_legal_review — fill in once
                      the fixes are applied and Layers 1-3 are re-scored]
```

---

## Example — pass_with_flags

> Spain-only campaign, HR Directors at 50-200 person manufacturing firms, pitching a
> wellness platform. List of 340 contacts pulled via AI ARK, mostly `nombre.apellido@`
> company domains, 12 are `@gmail.com`. RoPA hasn't been touched in 6 months.

```
VERDICT: pass_with_flags

LAYER 0 — INFRASTRUCTURE
  DPAs in place:        Y — Smartlead, Google Workspace reseller, AI ARK
  RoPA covers this:     CAUTION — exists but stale (6 months); HR-wellness ICP not
                         explicitly logged as a processing purpose yet
  Privacy policy:       Y

LAYER 1 — TARGETING & DATA HYGIENE
  Address breakdown:    328 named-corporate, 12 named-webmail, 0 role-based
  Professional fit:     tight — HR Director role + wellness offer is a clean functional
                         match
  Lista Robinson check: confirmed

LAYER 2 — FOOTER MECHANICS
  Sender ID:             PASS
  Physical address:      PASS
  Opt-out (link+reply):  PASS — text-reply line + Smartlead unsubscribe link enabled
  Subject honesty:       PASS

LAYER 3 — LIA
  Purpose test:    Informing HR Directors at mid-size manufacturing firms about a
                   wellness platform relevant to their HR remit.
  Necessity test:  Email is proportionate; no existing relationship to route through.
  Balancing test:  Tight role-based targeting, capped 3-step cadence, low-friction
                   opt-out. Surprise risk is low for the 328 corporate addresses.

  Saved to: ~/cold-email-ai-skills/profiles/acme-wellness/compliance/hr-directors-q3-lia.md

LAYER 4 — JURISDICTION
  Markets targeted: Spain only
  Notes: none beyond the standard strict-default treatment above.

SUMMARY
  The campaign is well-targeted and the LIA holds up on all three tests. Two things to
  fix before it's clean: strip the 12 gmail.com addresses (they won't survive a
  balancing-test challenge), and add this HR-wellness processing purpose to the RoPA —
  it's overdue for an update regardless of this specific campaign.

NEXT STEP
  Remove the 12 webmail addresses, then proceed to Smartlead. Update the RoPA this week,
  not blocking on it today.
```

---

## Example — needs_legal_review

> Fractional CFO firm targeting "finance leaders" broadly, sent to Germany and Spain.
> 1,200 contacts: 900 named-corporate sourced cleanly, 300 from a purchased list with
> no documented consent/legitimate-interest basis from the provider. 5-step cadence
> over 3 weeks. Footer mechanics are all fine.

```
VERDICT: needs_legal_review

LAYER 1 — TARGETING & DATA HYGIENE
  Address breakdown:    900 named-corporate (clean source), 300 named-corporate
                         (purchased list, sourcing undocumented)
  Professional fit:     loose — "finance leaders" isn't specific; CFO vs. controller
                         vs. AP manager have very different relevance to this offer
  Lista Robinson check: confirmed (Spain segment only)

LAYER 2 — FOOTER MECHANICS
  Sender ID:             PASS
  Physical address:      PASS
  Opt-out (link+reply):  PASS
  Subject honesty:       PASS

LAYER 3 — LIA
  Purpose test:    Reasonably specific, but undercut by the broad role targeting below.
  Necessity test:  Email is proportionate.
  Balancing test:  Borderline. The 300 purchased contacts can't be shown to have a
                   verifiable legitimate-interest or consent basis from the provider,
                   and "finance leaders" is too broad to support an individualized
                   relevance claim across 1,200 contacts. Germany's stricter read
                   compounds this for that segment specifically.

  Saved to: ~/cold-email-ai-skills/profiles/cfo-partners/compliance/finance-leaders-eu-lia.md

LAYER 4 — JURISDICTION
  Markets targeted: Spain + Germany
  Notes: Germany (UWG §7) treats this more strictly than Spain does; the same
         borderline campaign is a bigger risk there than in Spain alone.

SUMMARY
  Two separate issues are stacking: a list-sourcing problem (the 300 purchased
  contacts) and a targeting problem ("finance leaders" is too broad). Neither alone
  might force this tier, but together — especially with Germany in the mix — the
  balancing test doesn't hold up confidently enough to call it a pass.

NEXT STEP
  See tightening options below before deciding whether to send as-is.

TIGHTENING OPTIONS
  Driver:            Ambiguous data sourcing (300 contacts) + loose ICP ("finance
                      leaders") + strict-market read (Germany)
  Suggested fix(es): (1) Drop the 300 purchased contacts from this run — keep them
                      out until the provider can document their basis. (2) Narrow
                      "finance leaders" to CFOs/Finance Directors specifically, with
                      a one-line relevance note per segment. (3) Run Germany separately
                      with a single, more personalized touch rather than the 5-step
                      cadence, or hold Germany for this campaign and pilot Spain only.
  After re-running:  Re-score with the 900 clean contacts + narrowed CFO/Finance
                      Director filter; expect pass_with_flags if Germany is held back,
                      or pass if Germany is also narrowed to a single tailored touch.
```

---

## Example — fail

> Generic SaaS pitch, list of 900 contacts scraped from LinkedIn comment sections, no
> footer beyond a first-name signature, single link with no reply alternative, no
> physical address.

```
VERDICT: fail

LAYER 2 — FOOTER MECHANICS
  Sender ID:             FAIL — only a first name, no company identified
  Physical address:      MISSING
  Opt-out (link+reply):  FAIL — link only, no reply alternative, and link destination
                          wasn't verified as functional
  Subject honesty:       PASS

SUMMARY
  This fails on structure before the LIA is even worth assessing — there's no sender
  identification and no physical address, which are independent requirements regardless
  of legitimate interest. Comment-scraped LinkedIn data also weakens any future balancing
  test, since recipients didn't expose that data in a professional-outreach context.

NEXT STEP
  Stop. Add full sender ID, a physical address, and a dual opt-out to the template, and
  reconsider the sourcing method before re-running this check.
```

---

## Save Location

```
~/cold-email-ai-skills/profiles/<client-slug>/compliance/<campaign-slug>-lia.md       (filled LIA)
~/cold-email-ai-skills/profiles/<client-slug>/compliance/<campaign-slug>-verdict.yaml (machine-readable verdict)
```

Minimal verdict schema:
```yaml
client: ""
campaign: ""
date: ""
verdict: ""          # pass | pass_with_flags | needs_legal_review | fail
markets: []
flags: []
lia_path: ""
ai_used: false
ai_disclosure_required: false
ai_disclosure_present: false
human_approval:
  approved_by: ""
  approved_at: ""
subprocessors: []
```

## 2026 Reference Notes

- GDPR does not ban B2B cold email, but Art. 6(1)(f) legitimate interest needs a real
  LIA; Recital 47 supports direct marketing only when the balancing test holds.
- Art. 13/14 transparency means first contact should identify the sender, give contact
  details, disclose the data source/category of source, and explain the right to object.
- ePrivacy Art. 13 varies by member state. Treat strict jurisdictions conservatively and
  load `references/country-notes.md` for non-Spain campaigns.
- From 2026-08-02, the AI Act transparency regime means AI-generated or AI-sent outreach
  should disclose AI assistance unless obvious, and the deployer sending the campaign
  remains responsible for the content. Before that date, this disclosure is not required
  and should not be added by default.
- Human approval, data minimization, logging, and sub-processor/transfer records are the
  practical controls that make AI-generated outreach auditable.
