---
name: outbound-compliance-check
description: >
  Compliance gate for English-language cold email campaigns. Run after
  cold-email-generator produces a sequence, before uploading to Smartlead or any sending
  tool. Screens three sendable markets, each under its own regime: the United States
  (CAN-SPAM), the United Kingdom (PECR reg. 22 + UK GDPR), and Ireland (S.I. 336/2011
  reg. 13 + GDPR + EU AI Act). Checks the market gate first, then list provenance, the
  per-regime message mechanics (accurate headers, non-deceptive subject, postal
  address, working opt-out, honored promptly), lawful basis and source disclosure
  where GDPR applies, and AI transparency where the AI Act
  applies. Also acts as the blocker: Canada, Australia and New Zealand run consent-first
  regimes this pipeline cannot evidence, and non-Irish EU/EEA campaigns route to
  /gdpr-compliance-check. Trigger on "check compliance," "is this campaign compliant,"
  "compliance check," "CAN-SPAM," "PECR," "can I send to the UK," "review this sequence
  before sending," "is this safe to send," or before any upload/send when no compliance
  check has run. A structured screen, not a legal opinion — never issues "compliant";
  the most permissive outcome is "pass — no flags raised."
---

# Outbound Compliance Check — Anglosphere (US / UK / IE)

**Pipeline position:** runs after `cold-email-generator`, before uploading to Smartlead.

```
outbound-viability-check → icp-onboarding → list build
  → fetch / gate / QA → cold-email-generator → outbound-compliance-check → Smartlead → send
```

**What this is:** a pre-flight screen for the three English-language markets this
pipeline can actually evidence compliance in.

| | United States | United Kingdom | Ireland |
|---|---|---|---|
| Governing rules | CAN-SPAM Act (15 U.S.C. § 7701 et seq.) | PECR reg. 22–23 + UK GDPR | S.I. 336/2011 reg. 13 + GDPR |
| Consent before first send | No — opt-out regime | No — opt-out regime | No — opt-out regime |
| Data-protection layer | None that bites here | UK GDPR in full | GDPR in full |
| AI transparency duty | None federal | None statutory | EU AI Act Art. 50 |

Read that table as three different jobs, not one job with regional footnotes. The US
screen is mechanical and short. The UK and Irish screens carry a **data-protection layer
behind them** that the US does not have — a documented lawful basis, a source disclosure
in the body of Email 1, and a stated right to object. A campaign that sails through the
US screen can fail the UK one on paperwork alone, without a word of the copy changing.

**What this is NOT:** a legal opinion. Claude is not a lawyer. The most permissive
verdict here is `pass` — meaning this screen raised no flags — never "compliant."
Penalty figures and statutory references below are orientation, not advice; confirm
current figures before relying on them.

**Out of scope:** writing the copy (`cold-email-generator`), non-Irish EU/EEA campaigns
(route to `/gdpr-compliance-check`), consumer/B2C email marketing, SMS (TCPA in the US —
a different statute, much stricter, do not reason by analogy), and telemarketing (the UK
and Irish preference-service registers are telephone regimes and have no email
equivalent — do not cite them here).

---

## Inputs needed before scoring

1. The drafted sequence — subject lines, body copy, footer/signature.
2. The lead list or its targeting criteria — roles, company size, **country**, and how
   the addresses were sourced.
3. Client and campaign name, for the record.
4. The sending domain and the From/Reply-To identity that will actually be used.
5. The physical postal address that will appear in the footer.
6. **Whether a reply-bot will handle responses autonomously.** This changes the Irish AI
   analysis materially (Layer 5) and nothing else.

If any are missing, ask. Don't infer a pass.

---

## Layer 0 — Market gate (run this FIRST, before anything else)

The assumption that "English-speaking" means "one set of rules" is the single most
expensive mistake available in this pipeline. Six English-language markets, six regimes,
three of them sendable.

**Check the country distribution of the list before scoring anything else.**

| Recipient country | Regime | Status in this pipeline |
|---|---|---|
| **United States** | CAN-SPAM | ✅ Proceed — skip Layer 3 |
| **United Kingdom** | PECR reg. 22 + UK GDPR | ✅ Proceed — **Layer 3 is mandatory** |
| **Ireland** | S.I. 336/2011 reg. 13 + GDPR | ✅ Proceed — **Layer 3 is mandatory** |
| **Canada** | CASL | ⛔ **DO NOT SEND** |
| **Australia** | Spam Act 2003 (Cth) | ⛔ **DO NOT SEND** |
| **New Zealand** | Unsolicited Electronic Messages Act 2007 | ⛔ **DO NOT SEND** |
| **EU / EEA other than Ireland** | GDPR + national ePrivacy | ↪ Stop here. Route to `/gdpr-compliance-check` |
| Anywhere else | Unknown | ⛔ **DO NOT SEND** — research before promising anything |

CA, AU and NZ are blocked for one shared reason: all three require consent — express,
implied, inferred, or deemed — **before** the first message, with the burden of proof on
the sender, per contact. Nothing in this pipeline captures or retains that proof. See
`references/regime-matrix.md` for what unblocking each would actually cost.

Ireland is screened here rather than routed to `/gdpr-compliance-check` by operator
decision: it is an English-language market that shares the UK's list-building shape, and
splitting a UK+IE campaign across two gates was more error-prone than carrying the GDPR
layer in this file. The GDPR skill remains authoritative for the LIA template and for
every other member state.

**If the list is mixed across sendable markets** (US + UK, say), that is not automatically
a fail — but it is not one campaign either. **One campaign, one country.** Split it and
score each split separately. The regimes disagree on enough (whether a postal address is
mandatory, whether you owe a source disclosure, whether AI use must be disclosed) that a
single sequence cannot satisfy all three without being scored against all three. Do not
average the risk.

**If the list contains a single CA, AU, or NZ address**, that is a `fail` until it is
removed. One Canadian recipient in a 5,000-lead US campaign puts that send under CASL.

**Default is US-only.** Only treat UK or IE as in scope if the operator has explicitly
said so for this specific campaign.

---

## Layer 1 — List provenance & targeting

### All three markets

- **Harvesting.** Scraping addresses from websites or online services whose terms
  prohibited it. Under CAN-SPAM this is independently unlawful and an aggravated
  violation that raises the penalty ceiling. Under UK/EU GDPR it is a lawfulness and
  fairness problem instead. Check the list came from a provider whose terms permit
  commercial outreach use, not from an unsanctioned scrape.
- **Dictionary attacks** — generating addresses by combining names, letters, or numbers
  against a domain. **This matters directly to this pipeline.** The stage 4 email
  waterfall runs a permutation sweep of up to ~15 name-pattern guesses per lead. That is
  permissible because each guess is anchored to a real, known person at a real, known
  company and is verified before use — it is enrichment of an identified contact, not
  generation of random addresses. Confirm the sweep is still gated on a named individual.
  If anyone ever points it at a bare domain and takes whatever verifies, that becomes a
  dictionary attack.
- **Suppression list is global and current.** Anyone who opted out of any prior campaign
  must be excluded from this one. Campaign-local suppression is not enough.
- **Known-hostile domains removed** — competitors, existing customers, prior complainants.

### UK and IE only — provenance must be *nameable*, not just clean

Under UK GDPR / GDPR Art. 14 you must tell the recipient **where you got their data**,
because you did not get it from them. That converts provenance from a hygiene question
into a disclosure obligation, and it has a sharp edge in this pipeline:

**The permutation sweep does not have a "source" in the ordinary sense.** If
`jane.murphy@acme.ie` was guessed from a name pattern and confirmed by a verifier, you
did not obtain that address from a provider — you inferred it. Disclosing "we got your
email from a data provider" would be false.

The honest disclosure, and the one to check for in the copy, separates the two:
the **name, role and employer** came from a named source (the provider, the company
website, a public register), and the **email address was inferred** from that
employer's known address pattern and then verified. Say both. A campaign whose Art. 14
line names a provider for an address the provider never supplied is a worse problem than
one with no line at all, because it is a documented misstatement.

Confirm per contact that the pipeline can still name: source of the person record, and
whether the address was supplied or inferred.

---

## Layer 2 — Message mechanics

Score each item PASS / FAIL / MISSING with a one-line note. The column tells you whether
the item applies to the market you are scoring.

| # | Requirement | US | UK | IE |
|---|---|---|---|---|
| 1 | Accurate, non-misleading header / From / Reply-To | ✅ | ✅ | ✅ |
| 2 | Non-deceptive subject line | ✅ | ✅ | ✅ |
| 3 | Sender identity not concealed or disguised | ✅ | ✅ | ✅ |
| 4 | Valid physical postal address in **every** email | ✅ required | recommended | recommended |
| 5 | Working, free, one-step opt-out | ✅ | ✅ | ✅ |
| 6 | Valid address for opt-out requests | ✅ | ✅ required | ✅ required |
| 7 | Opt-outs honored within 10 business days | ✅ | promptly | promptly |
| 8 | Vendor / client both responsible for the send | ✅ | ✅ | ✅ |

**1. Header and From information must be accurate and not misleading.**
The From name, From address, Reply-To, and routing must identify the actual sender. A
sending domain that is a lookalike of the client's brand, or a From name of a person who
does not exist, fails this in all three markets. Sending from an alias domain you own is
fine as long as it resolves to a real, identifiable sender.

**2. The subject line must not be deceptive.**
It must not misrepresent the contents of the message. `RE:` and `Re:` prefixes on a
first-contact email are the live risk in this pipeline — `/cold-email-generator` lists
`RE: Quick question {{first_name}}` as a template subject. On a genuine follow-up inside
a thread, that is accurate. On Email 1, it implies a prior exchange that never happened.
**Flag `RE:` on any first-contact email.** It is the kind of thing an FTC action gets
built on, it is a PECR reg. 23 / reg. 13 identity-concealment problem in the UK and
Ireland, and it is trivially avoidable.

**3. Postal address.**
*US:* a current street address, a USPS-registered PO box, or a private mailbox
registered with a commercial mail receiving agency, in **every** email in the sequence —
follow-ups included, not just Email 1. A registered-agent address you do not actually
receive mail at is a fail. Set via `SENDER_PHYSICAL_ADDRESS` in
`/smartlead-inbox-manager`; confirm it is populated and real, not a placeholder.
*UK/IE:* not the same hard statutory requirement, but both regimes require the sender to
be identifiable and to provide a valid address for opt-out requests, and the reply-bot
appends the same footer regardless of market. Keep it in. Flag its absence as a
`pass_with_flags` item for UK/IE rather than a `fail`.

**4. A working opt-out mechanism must be present.**
An internet-based mechanism the recipient can use to say stop, working for at least 30
days after the send (US). It must cost nothing, require no login, require no information
beyond an email address and opt-out preference, and take no more than one page. Confirm
Smartlead's unsubscribe placeholder (`%unsubscribe-text%`) is present and the one-click
List-Unsubscribe header toggle is enabled for this campaign.

A reply-based opt-out (`reply STOP and I won't follow up`) is good practice, improves
reply rates, and is what the reply-bot's `compliance.optout_line` emits — but it does not
substitute for the link in any of the three markets. Both, ideally.

**5. Opt-outs honored.**
US: within 10 business days. UK/IE: promptly, and an Irish recipient's recorded objection
must also be respected on any future campaign, not just this one. Smartlead suppresses on
unsubscribe automatically — confirm suppression is **global** across campaigns, not
campaign-local, and confirm nobody is manually re-importing an old CSV that would
resurrect a suppressed address. Check the copy does not promise faster than reality;
`/spam-word-checker`'s closeout-line rules cover that side.

**6. You are responsible for what vendors do on your behalf.**
Both the company whose product is promoted and the entity actually sending can be held
liable — in all three markets. If this campaign is run by an agency for a client, both
are exposed. Confirm the client knows the sequence is going out and in whose name. Under
UK/EU GDPR this is also a controller/processor question: agree in writing which party is
the controller before the first send, because that party owes the Art. 14 disclosure.

---

## Layer 3 — Lawful basis & transparency (UK and IE only — skip for US)

PECR and S.I. 336/2011 settle the **consent** question for business-to-business
outreach. They settle none of the **data protection** one.
`firstname.lastname@company.co.uk` is personal data about a living individual regardless
of who holds the account. UK GDPR and GDPR apply in full.

**1. Lawful basis.** Art. 6(1)(f) legitimate interests is the only workable basis for
cold B2B outreach here. It is not a checkbox: it requires a documented three-part
balancing test — purpose, necessity, and the recipient's rights and expectations.
`/gdpr-compliance-check` holds the LIA template and its machinery transfers to UK GDPR
essentially unchanged. **Require a completed LIA per campaign before a UK or IE send.**
No LIA is a `fail`, not a flag.

**2. Art. 14 transparency at first contact.** Because the data was not obtained from the
recipient, Email 1 must tell them, in plain language and without making them click:
- who the controller is,
- what data you hold and what you are doing with it,
- **the source it came from** — see the Layer 1 note on inferred addresses,
- that the basis is legitimate interests,
- that they have the right to object, and how.

A link to a privacy notice is a reasonable place for the detail, but the source
disclosure and the objection right belong in the email body.

**3. Art. 21 right to object** must be brought to the recipient's attention explicitly
and separately from the marketing opt-out link, at first contact. In practice one clear
sentence does both jobs — check it is present and that it is not buried in a footer
smaller than the rest of the mail.

**4. Retention and rectification.** Confirm there is an answer to "how long do we keep a
non-responder's record, and what happens when they ask us to delete it." An answer of
"forever, in a CSV on a laptop" is a flag.

Score each of the four. Missing LIA is a `fail`. Missing source disclosure is a `fail`.
Missing objection right is a `fail`. Weak retention answer is a flag.

---

## Layer 4 — Advertisement identification

CAN-SPAM requires that a commercial message give clear and conspicuous notice that it is
an advertisement. The UK and Irish rules attack the same thing from the identity angle:
the sender's identity must not be concealed or disguised. In practice a cold B2B sales
email that plainly pitches a service from an identified company, with a business
signature and an unsubscribe link, satisfies all three on its face.

Where it gets thin is the Trojan Horse pattern in `/cold-email-generator` — posing as a
consumer who signed up for a newsletter before pivoting to a pitch. That is fine when the
consumer framing is *true* (you really did opt into their flow) and the email resolves
into an identified commercial offer. It is not fine if the message reads end-to-end as
non-commercial correspondence. Flag any variant where a recipient could finish reading
without understanding that a company is selling them something.

**In the UK and Ireland the Trojan Horse pattern is materially riskier than in the US**,
because concealing the sender's identity is a standalone breach there rather than a
question of whether the ad was identifiable. Treat any Trojan Horse variant on a UK or IE
list as a `fail` unless the consumer framing is documented and true.

---

## Layer 5 — AI usage

**United States.** No federal requirement to disclose AI assistance in a commercial
email. Mark `N/A — no US requirement`. Do not add AI disclosure to US copy by default and
do not downgrade a verdict for its absence. State-level AI disclosure rules are
developing and some target commercial communications; if a campaign targets a single
state at scale, that is worth a fresh look, not a blocker today.

**United Kingdom.** No statutory AI-disclosure obligation for commercial email. Mark
`N/A — no UK requirement`. The UK did not adopt the EU AI Act.

**Ireland.** The EU AI Act applies. Art. 50 transparency is the relevant piece, and
**whether it bites depends on the reply-bot, not on how the copy was drafted**:

- *AI-drafted, human-sent, no autonomous reply handling* — a one-shot generated email
  reviewed and sent by a person is not an AI system interacting directly with a natural
  person. Low exposure. Note it and move on.
- *Autonomous reply-bot in the loop* — a system that reads an inbound reply, classifies
  it, drafts a response and sends it without a human in the path is much closer to the
  interacting-system case Art. 50(1) is written for. **Disclose.** The reply-bot's
  compliance footer is the right place; `/gdpr-compliance-check` holds the tested
  disclosure wording and the Smartlead-compatible footer format.
- *Escalation-gated reply-bot* — drafts prepared by AI but sent only after a human
  approves each one — sits between the two. The revprocess profile is configured this
  way (`escalation.always_escalate` plus an empty `auto_send_allowed`). Record which
  configuration is live at send time; the verdict is only true for that configuration.

Whether the reply-bot auto-sends is a config value, not a fact about the copy. **Re-check
it whenever `auto_send_allowed` changes.**

**All three markets — claims must be true.** Fabricated case studies, invented metrics,
or a made-up signal are a deception problem under FTC Act § 5, UK consumer protection
law, and Irish/EU consumer law alike, regardless of the AI angle.
`/cold-email-generator` is explicitly instructed never to invent proof points. Verify any
number in the copy traces to something real. Also confirm a human approved the campaign
before send (`approved_by`, `approved_at`).

---

## Workflow

1. Collect the sequence, list/targeting criteria, sending identity, postal address, and
   the reply-bot's send configuration.
2. **Run Layer 0 first.** If the list is not confined to one sendable market, stop —
   split, route, or fail. Do not score a campaign you are going to block.
3. Run Layer 1 — sourcing, suppression, exclusions, and (UK/IE) nameable provenance.
4. Run Layer 2 — message mechanics, scoring only the rows that apply to this market.
5. **UK/IE: run Layer 3.** Missing LIA, source disclosure, or objection right is a fail.
6. Run Layer 4 — advertisement identification, with attention to Trojan Horse variants.
7. Run Layer 5 — AI, keyed to the market and the reply-bot configuration.
8. Issue a verdict and save it.

Ask one clarifying question at a time when something needed to score is missing. Don't
assume a pass to fill a gap.

---

## Verdicts

| Verdict | Meaning | Next step |
|---|---|---|
| `pass` | Single sendable market, all applicable mechanics clean, sourcing documented, LIA on file where required | Proceed to upload. |
| `pass_with_flags` | Minor fixable issues — a `RE:` subject on Email 1, a follow-up missing the postal address, suppression not confirmed global, weak retention answer | Fix the flagged items, then proceed. Don't block on these alone. |
| `needs_legal_review` | Sourcing genuinely unclear, the client disputes responsibility for the send, controller/processor roles unagreed on a UK/IE send, or the copy makes claims that may be substantiation problems | Stop. Get counsel. |
| `fail` | CA/AU/NZ addresses on the list; a mixed-market campaign not split; **UK/IE with no LIA, no source disclosure, or no stated objection right**; missing postal address on a US send; missing or broken opt-out; deceptive header/From; harvested or generated addresses; fabricated proof in the copy | Stop. Fix, then re-run. |

**Penalty orientation** — figures move; confirm before relying on them.
*US:* civil penalties north of $50,000 per individual email under FTC authority, adjusted
annually, each email counting separately. No private right of action; enforcement from
the FTC, state AGs, and ISPs.
*UK:* PECR was historically capped at £500,000; the Data (Use and Access) Act 2025 raised
it toward UK GDPR levels — verify the current ceiling. UK GDPR breaches sit at up to
£17.5m or 4% of global turnover. Regulator: the ICO.
*IE:* reg. 13 offences carry fines up to €5,000 summarily and up to €250,000 on
indictment for a body corporate, **per message**, on top of GDPR exposure of up to €20m
or 4% of global turnover. Regulator: the Data Protection Commission.

The math on a 5,000-lead campaign is why the mechanical items are not negotiable even
though they are easy — and why the UK/IE paperwork is not negotiable even though it is
tedious.

---

## Output Format

```
VERDICT: [pass / pass_with_flags / needs_legal_review / fail]
MARKET:  [US / UK / IE]
REGIME:  [CAN-SPAM / PECR + UK GDPR / S.I. 336/2011 + GDPR]

LAYER 0 — MARKET GATE
  Country breakdown:    [US: n | UK: n | IE: n | CA: n | AU: n | NZ: n | EU: n | other: n]
  Single market:        [Y/N]
  Blocked addresses:    [n — removed / present]

LAYER 1 — LIST PROVENANCE
  Source:               [provider / public / enrichment waterfall / unknown]
  Harvesting risk:      [PASS/FAIL] — [1-line note]
  Dictionary-attack:    [PASS/FAIL] — [permutation sweep anchored to named contacts?]
  Global suppression:   [confirmed / not confirmed]
  Exclusions applied:   [competitors / customers / prior complainants]
  Nameable source:      [UK/IE only — supplied vs inferred split disclosed accurately?]

LAYER 2 — MESSAGE MECHANICS
  Accurate From/header: [PASS/FAIL]
  Non-deceptive subject:[PASS/FAIL] — [flag RE: on first contact]
  Postal address:       [PASS/FAIL] — [present in ALL emails?]
  Working opt-out:      [PASS/FAIL] — [link + header toggle enabled?]
  Opt-out honored:      [PASS/FAIL] — [global suppression?]
  Vendor responsibility:[client aware / not confirmed] — [controller agreed? UK/IE]

LAYER 3 — LAWFUL BASIS         [UK/IE only — "N/A — US send" otherwise]
  LIA on file:          [PASS/FAIL] — [path]
  Art. 14 source disc.: [PASS/FAIL] — [in body of Email 1?]
  Art. 21 objection:    [PASS/FAIL] — [stated separately from unsubscribe?]
  Retention answer:     [PASS/FLAG]

LAYER 4 — AD IDENTIFICATION
  Commercial nature clear: [PASS/FAIL] — [note any Trojan Horse variant]

LAYER 5 — AI
  Disclosure required:  [N/A US / N/A UK / IE: yes-no + why]
  Reply-bot config:     [auto_send_allowed: ... | escalation-gated | no reply-bot]
  Human approval:       [approved_by + approved_at / missing]
  Claims verified:      [PASS/FAIL] — [do the numbers trace to something real?]

SUMMARY
  [2-4 plain sentences: why this verdict, what was decisive, what to fix]

NEXT STEP
  [concrete instruction]
```

Omit the `N/A` layers entirely on a US send rather than printing empty rows.

---

## Example — US, pass_with_flags

> US-only campaign, 1,840 Operations Directors at 50–200 employee 3PL and warehousing
> firms, pitching a WMS integration service. List built through the standard pipeline.
> Sequence is 4 Email-1 variants + 2 follow-ups. Variant B uses subject
> `RE: Quick question {{first_name}}`. Postal address is in Email 1's signature.

```
VERDICT: pass_with_flags
MARKET:  US
REGIME:  CAN-SPAM

LAYER 0 — MARKET GATE
  Country breakdown:    US: 1,840 | all others: 0
  Single market:        Y
  Blocked addresses:    0

LAYER 1 — LIST PROVENANCE
  Source:               provider export + enrichment waterfall
  Harvesting risk:      PASS — provider terms permit commercial outreach
  Dictionary-attack:    PASS — permutation sweep anchored to named individuals at
                        known companies, every guess verified before use
  Global suppression:   confirmed
  Exclusions applied:   2 existing customers removed

LAYER 2 — MESSAGE MECHANICS
  Accurate From/header: PASS — real sender, alias domain resolves to the agency
  Non-deceptive subject:FAIL — Variant B uses `RE:` on a first-contact email,
                        implying a prior exchange that did not happen
  Postal address:       FAIL — present in Email 1 only, absent from both follow-ups
  Working opt-out:      PASS — %unsubscribe-text% present, one-click header enabled
  Opt-out honored:      PASS — global suppression confirmed
  Vendor responsibility:client aware, sending in client's name

LAYER 3 — LAWFUL BASIS
  N/A — US send

LAYER 4 — AD IDENTIFICATION
  Commercial nature clear: PASS — no Trojan Horse variant in this mix

LAYER 5 — AI
  Disclosure required:  N/A — no US requirement
  Reply-bot config:     escalation-gated, auto_send_allowed: []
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

## Example — UK, fail

> 2,100 UK owner-operators and directors at independent plumbing, electrical and HVAC
> firms. Copy is clean, footer carries a real UK address and a working unsubscribe link,
> Email 1 opens with a line about the company's Checkatrade rating. List came from a
> provider export filtered on SIC code and headcount 5–50.

```
VERDICT: fail
MARKET:  UK
REGIME:  PECR reg. 22 + UK GDPR

LAYER 0 — MARKET GATE
  Country breakdown:    UK: 2,100 | all others: 0
  Single market:        Y
  Blocked addresses:    0

LAYER 3 — LAWFUL BASIS
  LIA on file:          FAIL — none
  Art. 14 source disc.: FAIL — Email 1 names no source
  Art. 21 objection:    FAIL — unsubscribe link only, no objection right stated
  Retention answer:     FLAG — no stated retention period

SUMMARY
  The copy is fine and the market is genuinely open — but the UK GDPR paperwork behind
  it does not exist. PECR settles the consent question and settles nothing on the data
  protection side, and every one of these 2,100 addresses is personal data about a
  living individual. Three separate failures, each sufficient on its own: no documented
  legitimate-interest assessment, no Art. 14 source disclosure anywhere in Email 1, and
  no stated right to object. All three are buildable in an afternoon; none is built.

NEXT STEP
  Complete an LIA via /gdpr-compliance-check. Add the Art. 14 source disclosure to the
  body of Email 1 — naming where the person record came from and, separately, that the
  address was inferred from the employer's pattern and then verified. Add a plain
  sentence giving the right to object, distinct from the unsubscribe link. Re-run.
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
verdict: ""            # pass | pass_with_flags | needs_legal_review | fail
market: ""             # US | UK | IE  — one only
regime: ""             # CAN-SPAM | PECR + UK GDPR | S.I. 336/2011 + GDPR
list_size: 0
blocked_market_addresses: 0     # CA/AU/NZ found on the list — must be 0
flags: []
postal_address_all_emails: false
optout_link_present: false
optout_global_suppression: false
gdpr:                            # UK/IE only; omit for US
  lia_path: ""
  source_disclosure_in_body: false
  objection_right_stated: false
  inferred_addresses_disclosed: false
  controller: ""
ai:
  disclosure_required: false
  reply_bot_auto_send: false
human_approval:
  approved_by: ""
  approved_at: ""
```

---

## What to do next

**If flags cleared:** upload via `/smartlead-campaign-upload-public` (always DRAFT).

**If flags fired:** back to `/cold-email-generator` for copy issues, or fix the list and
re-run.

**If the campaign is EU/EEA and not Irish:** run `/gdpr-compliance-check` instead. It
carries the national ePrivacy implementations, Spain's LSSI-CE, and the full LIA
machinery. Do not approximate a Spanish or German campaign from this file.

**If the campaign is Canadian, Australian, or New Zealand:** stop, and read
`references/regime-matrix.md` before promising anyone a timeline. Unblocking any of the
three is a per-contact provenance-record project, not a config change.

## Related skills

- `/gdpr-compliance-check` — the EU screen and the home of the LIA template. Required
  reading for a UK or IE send even though the market gate lives here.
- `/cold-email-generator` — produces the sequence this skill screens
- `/spam-word-checker` — deliverability guardrails, including closeout-line honesty
- `/smartlead-inbox-manager` — sets the physical address in signatures
- `/smartlead-campaign-upload-public` — the upload step this gate precedes
- `/reply-bot-onboarding` — sets `compliance.postal_address` and `auto_send_allowed`,
  both of which this skill reads
