---
name: outbound-compliance-check
description: >
  Compliance gate for US cold email campaigns under CAN-SPAM. Run after
  cold-email-generator produces a sequence, before uploading to Smartlead or any sending
  tool. Checks the five things CAN-SPAM actually requires — accurate header/From
  information, a non-deceptive subject line, a valid physical postal address in every
  email, a working opt-out, and opt-out honored within 10 business days — plus list
  provenance (no harvested or dictionary-attack addresses) and vendor responsibility.
  Also acts as the market gate: confirms the list is US-only and blocks sends into
  Canada, the UK, and Australia, which run on consent-first regimes this pipeline is not
  set up for. Routes European campaigns to /gdpr-compliance-check instead. Trigger on
  "check compliance," "is this campaign compliant," "compliance check," "CAN-SPAM,"
  "review this sequence before sending," "can I send this," "is this safe to send," or
  before any upload/send when no compliance check has run. A structured screen, not a
  legal opinion — never issues "compliant"; the most permissive outcome is "pass — no
  flags raised."
---

# Outbound Compliance Check — US / CAN-SPAM

**Pipeline position:** runs after `cold-email-generator`, before uploading to Smartlead.

```
outbound-viability-check → icp-onboarding → list build
  → fetch / gate / QA → cold-email-generator → outbound-compliance-check → Smartlead → send
```

**What this is:** a pre-flight screen against the CAN-SPAM Act (15 U.S.C. § 7701 et seq.),
which is the law that governs commercial email to US recipients. CAN-SPAM is an
**opt-out** regime. You do not need consent before sending a cold B2B email to a US
recipient. What you do need is a small set of mechanical requirements that this skill
checks, every one of which is objectively verifiable from the copy and the list.

**What this is NOT:** a legal opinion. Claude is not a lawyer. The most permissive
verdict here is `pass` — meaning this screen raised no flags — never "compliant."

**Why this is much shorter than the EU screen:** because the law is much shorter. There
is no legitimate-interest balancing test, no LIA to document, no national do-not-contact
registry for B2B email, and no prior-consent requirement. Most of what makes EU cold
email hard simply does not exist here. Do not import that anxiety into a US campaign —
and do not import this relaxed posture into a European one.

**Out of scope:** writing the copy (`cold-email-generator`), EU/UK/CA/AU campaigns
(see Layer 0 routing), consumer/B2C email marketing, SMS (TCPA — different statute,
much stricter, do not reason by analogy), and telemarketing.

---

## Inputs needed before scoring

1. The drafted sequence — subject lines, body copy, footer/signature.
2. The lead list or its targeting criteria — roles, company size, **country**, and how
   the addresses were sourced.
3. Client and campaign name, for the record.
4. The sending domain and the From/Reply-To identity that will actually be used.
5. The physical postal address that will appear in the footer.

If any are missing, ask. Don't infer a pass.

---

## Layer 0 — Market gate (run this FIRST, before anything else)

CAN-SPAM covers US recipients. It does not cover anyone else, and the assumption that
"English-speaking" means "one set of rules" is the single most expensive mistake
available in this pipeline. Four English-language markets, four different regimes.

**Check the country distribution of the list before scoring anything else.**

| Recipient country | Regime | Status in this pipeline |
|---|---|---|
| **United States** | CAN-SPAM | ✅ Proceed to Layer 1 |
| **Canada** | CASL | ⛔ **DO NOT SEND** |
| **United Kingdom** | PECR + UK GDPR | ⛔ **DO NOT SEND** |
| **Australia** | Spam Act 2003 | ⛔ **DO NOT SEND** |
| **EU / EEA** | GDPR + national ePrivacy | ↪ Stop here. Route to `/gdpr-compliance-check` |
| Anywhere else | Unknown | ⛔ **DO NOT SEND** — research before promising anything |

See `references/regime-matrix.md` for why each blocked market is blocked and what it
would actually take to unblock it.

**If the list is mixed**, that is not a warning — it is a `fail` until the non-US
addresses are removed or split into a separate campaign. A single Canadian recipient in
a 5,000-lead US campaign puts that send under CASL, which requires consent you do not
have. Split the list; do not average the risk.

**Default is US-only.** Only treat another market as sendable if the operator has
explicitly said so for this specific campaign.

---

## Layer 1 — List provenance & targeting

CAN-SPAM is permissive about who you contact and unforgiving about **how you got the
address**. Two sourcing methods are independently unlawful and are also aggravated
violations that raise the penalty ceiling:

- **Harvesting** — scraping addresses from websites or online services whose terms
  prohibited it. Check that the list came from a provider with terms permitting
  commercial outreach use, not from an unsanctioned scrape.
- **Dictionary attacks** — generating addresses by combining names, letters, or numbers
  against a domain. **This matters directly to this pipeline.** The stage 4 email
  waterfall runs a permutation sweep of up to ~15 name-pattern guesses per lead. That
  is permissible because each guess is anchored to a real, known person at a real,
  known company and is verified before use — it is enrichment of an identified
  contact, not generation of random addresses. Confirm the sweep is still gated on a
  named individual. If anyone ever points it at a bare domain and takes whatever
  verifies, that becomes a dictionary attack.

Also check:

- **Role vs named addresses.** Both are fine under CAN-SPAM. Note the split for the
  record; it changes nothing legally.
- **Suppression list is global and current.** Anyone who opted out of any prior
  campaign must be excluded from this one. Campaign-local suppression is not enough.
- **Known-hostile domains removed** — competitors, existing customers, prior
  complainants.

Unlike the EU screen, there is **no** free-webmail flag here. A `gmail.com` address for
a US small-business owner is perfectly sendable under CAN-SPAM. Deliverability may
suffer; the law does not care.

---

## Layer 2 — The five mechanical requirements

This is the core of the skill. Every item is checkable from the copy. Mark each
PASS / FAIL / MISSING with a one-line note.

**1. Header and From information must be accurate and not misleading.**
The From name, From address, Reply-To, and routing information must identify the actual
sender. A sending domain that is a lookalike of the client's brand, or a From name of a
person who does not exist, fails this. Sending from an alias domain you own is fine as
long as it resolves to a real, identifiable sender.

**2. The subject line must not be deceptive.**
It must not misrepresent the contents of the message. `RE:` and `Re:` prefixes on a
first-contact email are the live risk in this pipeline —
`/cold-email-generator` lists `RE: Quick question {{first_name}}` as a template subject.
On a genuine follow-up inside a thread, that is accurate. On Email 1, it implies a prior
exchange that never happened. **Flag `RE:` on any first-contact email.** It is the
kind of thing an FTC action gets built on, and it is trivially avoidable.

**3. A valid physical postal address must appear in every email.**
Not just email 1 — every email in the sequence, including follow-ups. It must be a
current street address, a USPS-registered PO box, or a private mailbox registered with
a commercial mail receiving agency. A registered-agent address you do not actually
receive mail at is a fail. This is set via `SENDER_PHYSICAL_ADDRESS` in
`/smartlead-inbox-manager` — confirm it is populated and real, not a placeholder.

**4. A working opt-out mechanism must be present.**
An internet-based mechanism the recipient can use to say stop. It must work for at
least 30 days after the send. You may not charge a fee, require them to log in, require
any information beyond an email address and opt-out preference, or make them visit more
than one page. Confirm Smartlead's unsubscribe placeholder (`%unsubscribe-text%`) is
present and the one-click List-Unsubscribe header toggle is enabled for this campaign.

A reply-based opt-out (`just reply 'no thanks'`) is good practice and improves reply
rates, but it does not substitute for the link. Both, ideally. The link is the one the
statute is about.

**5. Opt-outs must be honored within 10 business days.**
Smartlead suppresses on unsubscribe automatically, but confirm suppression is global
across campaigns, not campaign-local. Also confirm nobody is manually re-importing an
old CSV that would resurrect a suppressed address. Check the sequence does not promise
faster than reality, and check nothing in the copy claims a stop condition the system
does not honor — `/spam-word-checker`'s closeout-line rules cover the copy side.

**Plus one that is not a footer item:**

**6. You are responsible for what vendors do on your behalf.**
Both the company whose product is promoted and the entity actually sending can be held
liable. If this campaign is run by an agency for a client, both are exposed. Confirm the
client knows the sequence is going out and in whose name.

---

## Layer 3 — Advertisement identification

CAN-SPAM requires that a commercial message give clear and conspicuous notice that it
is an advertisement. In practice a cold B2B sales email that plainly pitches a service
from an identified company, with a business signature and an unsubscribe link, is
self-evidently commercial and satisfies this on its face.

Where it gets thin is the Trojan Horse pattern in `/cold-email-generator` — posing as a
consumer who signed up for a newsletter before pivoting to a pitch. That is fine when
the consumer framing is *true* (you really did opt into their flow) and the email
resolves into an identified commercial offer. It is not fine if the message reads
end-to-end as non-commercial correspondence. Flag any variant where a recipient could
finish reading without understanding that a company is selling them something.

---

## Layer 4 — AI usage

There is **no federal US requirement to disclose AI assistance in a commercial email.**
The EU AI Act's Article 50 transparency obligation does not apply to a US-only send.
Do not add AI disclosure to US copy by default, and do not downgrade a verdict for its
absence.

Mark this layer `N/A — no US requirement` and move on. Two things still worth checking
because they are operationally sound rather than legally mandated:

- A human approved the campaign before send (`approved_by`, `approved_at`).
- AI-generated claims in the copy are true. Fabricated case studies, invented metrics,
  or a made-up signal are a **deception problem** under FTC Act § 5 regardless of the
  AI angle — and `/cold-email-generator` is explicitly instructed never to invent proof
  points. Verify any number in the copy traces to something real.

State-level AI disclosure rules are developing and some target commercial communications.
If a campaign targets a single state at scale, that is worth a fresh look — not a blocker
today.

---

## Workflow

1. Collect the sequence, list/targeting criteria, sending identity, and postal address.
2. **Run Layer 0 first.** If the list is not US-only, stop — route or fail. Do not
   score a campaign you are going to block.
3. Run Layer 1 — sourcing, suppression, exclusions.
4. Run Layer 2 — the five mechanical requirements plus vendor responsibility.
5. Run Layer 3 — advertisement identification, with attention to Trojan Horse variants.
6. Mark Layer 4 N/A and verify claims are real.
7. Issue a verdict and save it.

Ask one clarifying question at a time when something needed to score is missing.
Don't assume a pass to fill a gap.

---

## Verdicts

| Verdict | Meaning | Next step |
|---|---|---|
| `pass` | US-only list, all five mechanical requirements clean, sourcing documented | Proceed to upload. |
| `pass_with_flags` | Minor fixable issues — a `RE:` subject on Email 1, a follow-up missing the postal address, suppression not confirmed global | Fix the flagged items, then proceed. Don't block on these alone. |
| `needs_legal_review` | Sourcing genuinely unclear, the client disputes responsibility for the send, or the copy makes claims that may be substantiation problems | Stop. Get counsel. |
| `fail` | Non-US addresses on the list, missing postal address, missing or broken opt-out, deceptive header/From, harvested or generated addresses, or fabricated proof in the copy | Stop. Fix, then re-run. |

Penalties run north of $50,000 **per individual email** under FTC civil penalty
authority, adjusted annually for inflation, and each email in a campaign counts
separately. There is no private right of action for individuals — enforcement comes
from the FTC, state attorneys general, and ISPs. The math on a 5,000-lead campaign is
why the mechanical items are not negotiable even though they are easy.

---

## Output Format

```
VERDICT: [pass / pass_with_flags / needs_legal_review / fail]

LAYER 0 — MARKET GATE
  Country breakdown:    [US: n | CA: n | UK: n | AU: n | EU: n | other: n]
  Regime:               [CAN-SPAM / blocked / routed to EU screen]
  US-only confirmed:    [Y/N]

LAYER 1 — LIST PROVENANCE
  Source:               [provider / public / enrichment waterfall / unknown]
  Harvesting risk:      [PASS/FAIL] — [1-line note]
  Dictionary-attack:    [PASS/FAIL] — [permutation sweep anchored to named contacts?]
  Global suppression:   [confirmed / not confirmed]
  Exclusions applied:   [competitors / customers / prior complainants]

LAYER 2 — CAN-SPAM MECHANICS
  Accurate From/header: [PASS/FAIL]
  Non-deceptive subject:[PASS/FAIL] — [flag RE: on first contact]
  Postal address:       [PASS/FAIL] — [present in ALL emails?]
  Working opt-out:      [PASS/FAIL] — [link + header toggle enabled?]
  10-day honor + global:[PASS/FAIL]
  Vendor responsibility:[client aware / not confirmed]

LAYER 3 — AD IDENTIFICATION
  Commercial nature clear: [PASS/FAIL] — [note any Trojan Horse variant]

LAYER 4 — AI
  AI disclosure:        N/A — no US requirement
  Human approval:       [approved_by + approved_at / missing]
  Claims verified:      [PASS/FAIL] — [do the numbers trace to something real?]

SUMMARY
  [2-4 plain sentences: why this verdict, what was decisive, what to fix]

NEXT STEP
  [concrete instruction]
```

---

## Example — pass_with_flags

> US-only campaign, 1,840 Operations Directors at 50–200 employee 3PL and warehousing
> firms, pitching a WMS integration service. List built through the standard pipeline.
> Sequence is 4 Email-1 variants + 2 follow-ups. Variant B uses subject
> `RE: Quick question {{first_name}}`. Postal address is in Email 1's signature.

```
VERDICT: pass_with_flags

LAYER 0 — MARKET GATE
  Country breakdown:    US: 1,840 | all others: 0
  Regime:               CAN-SPAM
  US-only confirmed:    Y

LAYER 1 — LIST PROVENANCE
  Source:               provider export + enrichment waterfall
  Harvesting risk:      PASS — provider terms permit commercial outreach
  Dictionary-attack:    PASS — permutation sweep anchored to named individuals at
                        known companies, every guess verified before use
  Global suppression:   confirmed
  Exclusions applied:   2 existing customers removed

LAYER 2 — CAN-SPAM MECHANICS
  Accurate From/header: PASS — real sender, alias domain resolves to the agency
  Non-deceptive subject:FAIL — Variant B uses `RE:` on a first-contact email,
                        implying a prior exchange that did not happen
  Postal address:       FAIL — present in Email 1 only, absent from both follow-ups
  Working opt-out:      PASS — %unsubscribe-text% present, one-click header enabled
  10-day honor + global:PASS
  Vendor responsibility:client aware, sending in client's name

LAYER 3 — AD IDENTIFICATION
  Commercial nature clear: PASS — no Trojan Horse variant in this mix

LAYER 4 — AI
  AI disclosure:        N/A — no US requirement
  Human approval:       approved_by: Jon, approved_at: 2026-08-01
  Claims verified:      PASS — the 22% pick-rate figure traces to a real client result

SUMMARY
  The list and its sourcing are clean and this is a straightforward CAN-SPAM send. Two
  mechanical misses, both trivial to fix. The `RE:` subject on a first-contact email is
  the one that actually matters — it is exactly the kind of subject-line deception the
  statute names, and it buys you nothing that a plain subject doesn't. The missing
  postal address on follow-ups is the more common error: the requirement applies to
  every commercial email, not just the first one in a sequence.

NEXT STEP
  Swap Variant B's subject to `Quick question` or `{{company_name}} outbound`. Add the
  signature block with the postal address to both follow-ups. Then upload as DRAFT.
```

---

## Example — fail

> Campaign of 5,200 leads targeting operations leaders across "North America." Copy is
> clean, footer has a real address and a working unsubscribe link.

```
VERDICT: fail

LAYER 0 — MARKET GATE
  Country breakdown:    US: 4,410 | CA: 790
  Regime:               blocked — mixed US/CA list
  US-only confirmed:    N

SUMMARY
  The copy is fine. The list is not. "North America" is not a market — it is two
  regimes. Those 790 Canadian addresses put the entire send under CASL, which requires
  express or implied consent before the first message, with penalties to $10M CAD.
  Nothing in this pipeline captures or documents that consent. This is not a
  copy problem and no amount of footer work fixes it.

NEXT STEP
  Stop. Filter the list to US-only, re-run this check, and send the 4,410. Hold the 790
  Canadian contacts out entirely — do not move them to a separate campaign, because
  this pipeline has no CASL path. See the regime matrix in this skill's references.
```

---

## Save Location

```
~/cold-email-ai-skills/profiles/<client-slug>/compliance/<campaign-slug>-verdict.yaml
```

```yaml
client: ""
campaign: ""
date: ""
verdict: ""          # pass | pass_with_flags | needs_legal_review | fail
regime: "CAN-SPAM"
markets: ["US"]
list_size: 0
non_us_addresses: 0
flags: []
postal_address_all_emails: false
optout_link_present: false
optout_global_suppression: false
human_approval:
  approved_by: ""
  approved_at: ""
```

---

## What to do next

**If flags cleared:** upload via `/smartlead-campaign-upload-public` (always DRAFT).

**If flags fired:** back to `/cold-email-generator` for copy issues, or fix the list and
re-run.

**If the campaign is European:** run `/gdpr-compliance-check` instead. It is a much
heavier screen — legitimate-interest basis, a documented LIA, source disclosure at first
contact, EU AI Act transparency — because the law is much heavier. Do not shortcut it
with this skill.

## Related skills

- `/gdpr-compliance-check` — the EU/Spain screen. Use for any European campaign.
- `/cold-email-generator` — produces the sequence this skill screens
- `/spam-word-checker` — deliverability guardrails, including closeout-line honesty
- `/smartlead-inbox-manager` — sets the physical address in signatures
- `/smartlead-campaign-upload-public` — the upload step this gate precedes
