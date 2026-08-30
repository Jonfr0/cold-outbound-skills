# Regime Matrix — English-Language Markets

Load this when someone asks why a market is blocked, what a sendable one costs beyond
the copy, or proposes expanding beyond the three that are open.

**The premise this file exists to kill:** "it's all English, so it's all the same rules."
It is not. Six English-language markets, six regimes. Three are sendable and three are
not, and the line between them is not language, size, or how good the copy is — it is
whether you can produce, per contact, the evidence the regime demands. Getting this wrong
is not a deliverability problem that shows up in a dashboard. It is a regulatory one that
shows up in a letter.

Figures below are orientation, not advice. Penalty ceilings and statutory references move;
confirm current numbers before relying on them.

---

## The six markets

| Market | Statute | Consent needed before first send? | Status here |
|---|---|---|---|
| **United States** | CAN-SPAM Act (15 U.S.C. § 7701 et seq.) | **No** — opt-out regime | ✅ Sendable |
| **United Kingdom** | PECR reg. 22–23 + UK GDPR | **No** — opt-out regime | ✅ Sendable, with UK GDPR paperwork |
| **Ireland** | S.I. 336/2011 reg. 13 + GDPR | **No** — opt-out regime | ✅ Sendable, with GDPR paperwork |
| **Canada** | CASL (S.C. 2010, c. 23) | **Yes** — express or implied | ⛔ Blocked |
| **Australia** | Spam Act 2003 (Cth) | **Yes** — express or inferred | ⛔ Blocked |
| **New Zealand** | Unsolicited Electronic Messages Act 2007 | **Yes** — express, inferred, or deemed | ⛔ Blocked |

**The organising distinction.** In the US, UK and Ireland, a business recipient can be
emailed without prior consent. In Canada, Australia and New Zealand, no
recipient can be emailed without consent of some kind, and **the burden of proving it
sits on the sender, per contact.** The three blocked markets are blocked for that single
shared reason, not for three different ones.

---

## United States — CAN-SPAM ✅

The most permissive of the six by a wide margin. No prior consent, no legitimate-interest
test, no national do-not-email registry for B2B. Requirements are mechanical: accurate headers and From information, non-deceptive subject line, valid
physical postal address in every commercial email, a working opt-out that costs the
recipient nothing, opt-outs honored within 10 business days, and no harvested or
dictionary-generated addresses.

A `gmail.com` address for a US small-business owner is perfectly sendable. Deliverability
may suffer; the law does not care.

Enforcement: FTC, state attorneys general, and ISPs. No private right of action for
individual recipients. Civil penalties run north of $50,000 per individual email, adjusted
annually, each email counting separately.

---

## United Kingdom — PECR + UK GDPR ✅

**Why it is open:** PECR reg. 22 — the marketing-consent rule — does not stand in the way
of unsolicited business-to-business email. What it does require is that the sender be
identifiable and that a valid address for opt-out requests appear on every message.

**Reg. 23 is the one that catches cold email.** It requires that the sender's identity not
be concealed or disguised. A `RE:` subject on a first-contact email is an identity and
deception problem here, not merely a US subject-line problem, and it is the most common
way an otherwise clean UK sequence goes wrong.

**And separately, UK GDPR applies in full.** `firstname.lastname@company.co.uk` is
personal data whether or not PECR requires consent for the send. You need a lawful basis —
Art. 6(1)(f) legitimate interests, with the balancing test documented in an LIA — and you
owe Art. 14 transparency at first contact, including **disclosing the source of the data**.
PECR settles the consent question and none of the data protection one.
`/gdpr-compliance-check` holds the LIA machinery; it transfers to UK GDPR essentially
unchanged.

That is what actually separates a UK send from a US one. The copy can be identical; the
record behind it cannot. An LIA on file, a source disclosure in the body of Email 1, and a
stated right to object are three things a US send does not need and a UK send fails
without.

Regulator: the ICO. PECR was historically capped at £500,000; the Data (Use and Access)
Act 2025 raised it toward UK GDPR levels — verify the current ceiling. UK GDPR breaches
run to £17.5m or 4% of global turnover.
---

## Ireland — S.I. 336/2011 + GDPR ✅

Structurally the same shape as the UK, different vocabulary and a different regulator, plus
the EU AI Act on top.

**Reg. 13 of S.I. No. 336/2011** permits unsolicited marketing email to business contacts
on an **opt-out** basis: you may send unless the recipient has already recorded an
objection with you, and you must give them a free and easy way to record one. An objection
recorded once binds you on future campaigns too, not just the one it arrived on — which
makes global, cross-campaign suppression a legal requirement in Ireland rather than merely
good hygiene.

**GDPR applies in full** — Ireland is an EU member state, so this is GDPR proper rather
than UK GDPR, but the obligations that bite here are the same: Art. 6(1)(f) with a
documented LIA, Art. 14 source disclosure at first contact, Art. 21 right to object stated
explicitly.

**Do not cite a telephone preference register for email.** Ireland's National Directory
Database opt-out is a telephone regime. There is no Irish email equivalent to check.

**The EU AI Act is the piece the UK does not have.** Art. 50 transparency turns on whether
an AI system interacts directly with a natural person — which makes it a question about
the *reply-bot's send configuration*, not about how the copy was drafted. An
escalation-gated bot whose drafts a human approves is a different analysis from one with a
non-empty `auto_send_allowed`. Re-check whenever that config changes.

Regulator: the Data Protection Commission. Reg. 13 offences carry fines up to €5,000
summarily and up to €250,000 on indictment for a body corporate, **per message**, on top
of GDPR exposure to €20m or 4% of global turnover.

**Why Ireland is screened in `outbound-compliance-check` rather than
`/gdpr-compliance-check`:** operator decision. Ireland is an English-language market that
shares the UK's list-building shape, and splitting a UK+IE campaign across
two skills was more error-prone than carrying the GDPR layer in the Anglosphere gate. The
GDPR skill stays authoritative for the LIA template and for every other member state.

---

## Canada — CASL ⛔

**Why it's blocked:** CASL requires consent *before* a commercial electronic message is
sent. Not an opt-out. Not a balancing test. Consent, in advance, that you can produce on
request — the burden of proof is on the sender, not the regulator.

Consent can be **express** (they actively agreed) or **implied**. The implied-consent route
most relevant to B2B is conspicuous publication: if a business email address is published
conspicuously, isn't accompanied by a statement refusing unsolicited messages, and your
message is relevant to that person's business role, you may have implied consent. That
carve-out is real, but it is narrower than it sounds and it puts you in the position of
having to prove, per contact, where the address was published and that no refusal statement
accompanied it. A provider CSV does not establish that. Nor does a permutation-inferred
address, which by definition was never published anywhere.

Penalties reach **$10M CAD** for organizations. Message content requirements (sender
identification, contact information, working unsubscribe honored within 10 business days)
sit on top of the consent requirement, not instead of it.

**What unblocking would cost:** a per-contact provenance record proving conspicuous
publication with no refusal statement, retained and producible; or a genuine express-consent
capture flow. Neither exists in this pipeline. Building it is a real project, not a config
change, and nothing the UK or Irish screen produces gets you there — those turn on
paperwork about the sender, not on where the recipient's address was published.

---

## Australia — Spam Act 2003 ⛔

**Why it's blocked:** like Canada, consent is required before sending. Express or
**inferred**. Inferred consent can arise where a work address is conspicuously published in
a business capacity, the message is directly relevant to that person's role, and the
publication carries no statement refusing unsolicited commercial messages — structurally
similar to CASL's implied-consent route, and it puts the same per-contact evidentiary
burden on you.

Every message must also identify the sender with accurate contact details and carry a
functional unsubscribe honored promptly.

Enforcement is by ACMA, which is active. Penalties for repeat corporate offenders reach
roughly **$2.22M AUD per day**.

**What unblocking would cost:** the same per-contact publication-provenance record CASL
needs.

---

## New Zealand — Unsolicited Electronic Messages Act 2007 ⛔

**Why it's blocked:** the same reason again. Consent is required before a commercial
electronic message is sent, and it comes in three flavours — express, inferred, and
**deemed**. Deemed consent is the B2B-relevant one: it can arise where a work address is
conspicuously published in a business capacity, without a statement refusing unsolicited
messages, and the message is relevant to that person's role. Same evidentiary shape as
CASL and the Spam Act, same burden on the sender.

Messages must also accurately identify the sender and carry a functional unsubscribe.

Enforcement is by the Department of Internal Affairs. Civil penalties reach roughly
**NZ$200,000** for an organisation.

NZ is called out separately here because it used to sit under "anywhere else — unknown,"
which was a gap rather than a decision: the reply-bot now carries NZ timezone labels and
the market appears in the pivot's target list, so the gate needed an explicit answer for
it. The answer is no.

**What unblocking would cost:** the same per-contact publication-provenance record CASL
and the Spam Act need. **Build it once and all three open together** — CA, AU and NZ share
the requirement almost exactly. That is the strongest argument for building it, and the
reason not to build it piecemeal for one market.

---

## Practical rule

**One campaign, one country.** Not one campaign, one language.

If a list spans markets, split it — do not average the risk and do not "score against the
strictest." This holds even between two *sendable* markets: a US and a UK campaign disagree
on whether the postal address is mandatory and on whether you owe a source disclosure. One sequence cannot satisfy both without being
scored against both.

And a mixed US/Canada list is not a US campaign with some extra caution; it is a CASL
campaign for the Canadian portion, in full, with the consent requirement you cannot satisfy.
790 Canadian addresses in a 5,200-lead list do not dilute into the 4,410 US ones. They pull
the whole send under a regime you are not equipped for.

Split by country, gate each split, send what clears.

---

## If a non-Irish European campaign appears

Stop and use `/gdpr-compliance-check`. It is a heavier screen — GDPR Art. 6(1)(f)
legitimate interest with a documented LIA per campaign, Art. 13/14 source disclosure at
first contact, national ePrivacy implementations that vary by member state, Spain's
LSSI-CE, and EU AI Act transparency obligations. None of that compresses into the
Anglosphere gate and none of it should be approximated from it.
