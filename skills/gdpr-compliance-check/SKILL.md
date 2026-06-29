---
name: gdpr-compliance-check
description: >
  Standalone compliance gate for cold email campaigns targeting Spain and the EU. Run
  manually after cold-email-generator produces a campaign sequence, before uploading
  to Smartlead or any sending tool. Validates the legitimate interest basis under GDPR
  Art. 6(1)(f), checks Spain's LSSI-CE requirements, flags targeting/data-hygiene
  issues (personal vs. role-based addresses, free-webmail domains, Lista Robinson),
  verifies footer/unsubscribe mechanics, and saves a Legitimate Interest Assessment
  (LIA) per campaign for audit trail. Trigger on "check compliance," "validate GDPR,"
  "is this campaign compliant," "run an LIA," "review this sequence for compliance,"
  mentions of LSSI-CE or AEPD, or before any upload/send if no compliance check has run
  yet. A structured screen, not a legal opinion — never issues "compliant"; the most
  permissive outcome is "pass — no flags raised."
---

# GDPR / LSSI-CE Compliance Check

**Pipeline position:** runs after `cold-email-generator`, before uploading to Smartlead.

```
outbound-viability-check → icp-onboarding → ai-ark-list-builder
  → fetch / gate / QA → cold-email-generator → gdpr-compliance-check → Smartlead → send
```

**What this is:** a structured pre-flight screen, plus the actual Legitimate Interest
Assessment (LIA) document that GDPR Art. 6(1)(f) and EDPB guidance expect you to
produce for every campaign relying on legitimate interest. It checks what's objectively
checkable — footer mechanics, targeting hygiene, missing documentation — and walks
through the LIA's three-part test for the specific campaign in front of you.

**What this is NOT:** a legal opinion. Claude is not a lawyer, and this skill doesn't
replace one. The output makes your position defensible and demonstrates accountability;
it does not guarantee AEPD or any other regulator would agree with the conclusion. For
Spain specifically, the legitimate-interest basis for B2B cold email is genuinely
contested in the available guidance — some sources treat Spain as opt-in even for B2B,
others note AEPD recognizes legitimate interest for professionally-relevant outreach to
corporate contacts. Verdicts below reflect that uncertainty honestly. Never label
anything "compliant" — only "pass" (no flags raised by this screen).

**Out of scope:** writing the email copy itself (`cold-email-generator`'s job),
consumer/B2C consent flows (different legal basis entirely), and negotiating or signing
actual DPAs with vendors — Layer 0 below only checks whether they already exist.

---

## Inputs needed before scoring

1. The drafted campaign sequence — subject lines, body copy, footer/signature.
2. The lead list or its targeting criteria — roles, company size, country, how the
   addresses were sourced.
3. Client and campaign name, for filing the LIA.

If any of these are missing, ask for them. Don't infer or assume a pass.

---

## Layer 0 — Standing Infrastructure (check status, don't regenerate)

These live at the agency or vendor level, not per campaign. Confirm they're in place.
If something's missing, flag it clearly as a parallel action item — don't block today's
campaign on it unless it's missing for a tool *this specific campaign actually uses*.

| # | Item | Why it matters | Check |
|---|------|------|-------|
| 1 | DPA signed with every vendor in this campaign's stack (Workspace/reseller, sending tool, warmup tool, enrichment/data provider) | Art. 28 — mandatory wherever a vendor processes personal data for you | Y/N per vendor used |
| 2 | RoPA covers this campaign's data flow | Art. 30 — applies to nearly every business doing this regularly; the <250-employee exemption only covers genuinely occasional, non-risky processing, which cold outreach isn't | Y/N — has this client/campaign type been logged? |
| 3 | Public privacy policy exists and is linkable from the footer | Art. 13/14 transparency obligation | Y/N |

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
   for this campaign specifically.
3. **Balancing test** — first screen whether this actually needs a full DPIA instead
   (special category data, large-scale profiling, vulnerable individuals, novel
   sourcing tech — rare for standard cold email, but check). Then work through three
   sub-areas: the **nature of the data** (is this a role address, a named individual at
   a company domain, or a named individual at a free webmail domain — webmail addresses
   should be flagged for removal here, not scored), **reasonable expectations** (existing
   relationship, how the data was sourced, whether this kind of outreach is normal for
   the industry), and **likely impact** (objection risk, cadence, and whether a working
   opt-out actually exists — a hard requirement, not just a balancing factor).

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
It covers Germany, France, the Netherlands, Italy, Ireland, Poland, and the UK. Only
load it when a campaign actually targets one of those markets — don't pull it in for
Spain-only campaigns.

---

## Workflow

1. Collect the campaign copy, the lead list / targeting criteria, and the client +
   campaign name.
2. Run Layer 0 — flag infrastructure gaps, don't block on them alone.
3. Run Layer 1 — flag webmail-domain or off-target leads.
4. Run Layer 2 — PASS/FAIL/MISSING per footer item.
5. Run Layer 3 — fill and save `lia-template.md` with the real reasoning for this
   campaign.
6. If the campaign reaches beyond Spain, pull in `references/country-notes.md` for the
   relevant market(s).
7. Issue a verdict and save it alongside the LIA.

Ask one clarifying question at a time when something needed to score is missing.
Don't assume a pass to fill a gap.

---

## Verdicts

| Verdict | Meaning | Next step |
|---|---|---|
| `pass` | All layers clean, LIA fully documented | Proceed to upload/send. Keep the saved LIA on file. |
| `pass_with_flags` | LIA documented; minor issues only (e.g. a few webmail addresses to strip, RoPA needs a one-line update) | Fix the flagged items, then proceed — don't block on these alone. |
| `needs_legal_review` | The balancing test is weak or borderline, or this is a higher-risk market/segment/volume | Stop. Get an actual Spanish or EU data-protection lawyer to review before sending. If that's not available right now, see "When Legal Review Isn't Available" below — don't just override the flag silently. |
| `fail` | Missing opt-out mechanism, missing sender ID, or the list is mostly non-professional/webmail addresses | Stop. Fix the structural issue, then re-run this check. |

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

LAYER 1 — TARGETING & DATA HYGIENE
  Address breakdown:    [role-based / named-corporate / named-webmail counts]
  Professional fit:     [tight / loose] — [1-line note]
  Lista Robinson check: [confirmed / not confirmed]

LAYER 2 — FOOTER MECHANICS
  Sender ID:            [PASS/FAIL]
  Physical address:     [PASS/FAIL]
  Opt-out (link+reply):  [PASS/FAIL]
  Subject honesty:       [PASS/FAIL]

LAYER 3 — LIA
  Purpose test:    [1-2 lines]
  Necessity test:  [1-2 lines]
  Balancing test:  [1-2 lines]
  Saved to:        ~/cold-email-ai-skills/profiles/<client-slug>/compliance/<campaign-slug>-lia.md

LAYER 4 — JURISDICTION
  Markets targeted: [Spain / Spain + others]
  Notes:            [anything market-specific worth flagging]

SUMMARY
  [2-4 plain-English sentences: why this verdict, what was decisive, what to fix or watch]

NEXT STEP
  [concrete instruction]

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
```
