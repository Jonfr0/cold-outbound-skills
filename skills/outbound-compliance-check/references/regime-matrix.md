# Regime Matrix — English-Language Markets

Load this when someone asks why a market is blocked, or proposes expanding beyond the US.

**The premise this file exists to kill:** "it's all English, so it's all the same rules."
It is not. Four English-language markets, four regimes, and three of the four require
consent *before* the first message — which is the opposite of how the US works. Getting
this wrong is not a deliverability problem that shows up in a dashboard. It is a
regulatory one that shows up in a letter.

---

## The four markets

| Market | Statute | Consent needed before first send? | Status here |
|---|---|---|---|
| **United States** | CAN-SPAM Act (15 U.S.C. § 7701 et seq.) | **No** — opt-out regime | ✅ Sendable |
| **Canada** | CASL (S.C. 2010, c. 23) | **Yes** — express or implied | ⛔ Blocked |
| **United Kingdom** | PECR reg. 22 + UK GDPR | Depends on subscriber type | ⛔ Blocked |
| **Australia** | Spam Act 2003 (Cth) | **Yes** — express or inferred | ⛔ Blocked |

---

## United States — CAN-SPAM ✅

The most permissive of the four by a wide margin. No prior consent, no legitimate-interest
test, no national do-not-email registry for B2B. Requirements are mechanical: accurate
headers and From information, non-deceptive subject line, valid physical postal address in
every commercial email, a working opt-out that costs the recipient nothing, opt-outs honored
within 10 business days, and no harvested or dictionary-generated addresses.

Enforcement: FTC, state attorneys general, and ISPs. No private right of action for
individual recipients. Civil penalties run north of $50,000 per individual email, adjusted
annually, and each email counts separately.

**This is the only market this pipeline is currently built for.**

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
having to prove, per contact, where the address was published and that no refusal
statement accompanied it. A provider CSV does not establish that.

Penalties reach **$10M CAD** for organizations. Message content requirements (sender
identification, contact information, working unsubscribe honored within 10 business days)
sit on top of the consent requirement, not instead of it.

**What unblocking would cost:** a per-contact provenance record proving conspicuous
publication with no refusal statement, retained and producible; or a genuine express-consent
capture flow. Neither exists in this pipeline. Building it is a real project, not a config
change.

---

## United Kingdom — PECR + UK GDPR ⛔

**Why it's blocked:** the UK looks like the easiest expansion and is the easiest to get
subtly wrong, because two separate laws apply at once and only one of them has the
convenient exemption.

**PECR reg. 22** — the marketing-consent rule — applies to "individual subscribers." It
does **not** apply to **corporate subscribers**: limited companies, LLPs, Scottish
partnerships, and government bodies. Unsolicited B2B email to a corporate subscriber does
not require prior consent under PECR.

**The trap:** sole traders and ordinary (non-LLP) partnerships are treated as *individual*
subscribers. They need consent like a consumer. Nothing in a standard lead export tells
you which of your UK contacts is a sole trader — and the UK has a lot of them.

**And separately:** UK GDPR still applies in full. `firstname.lastname@company.co.uk` is
personal data whether or not PECR exempts the send. You still need a lawful basis
(legitimate interest, with the balancing test documented) and you still owe Article 13/14
transparency, including disclosing the source of the data at first contact. The PECR
corporate-subscriber exemption resolves the *consent* question and none of the *data
protection* one.

**What unblocking would cost:** a reliable way to identify and exclude sole traders and
non-LLP partnerships, plus the full UK GDPR documentation stack. The `/gdpr-compliance-check`
skill already covers most of the data-protection half — its LIA machinery transfers to UK
GDPR nearly unchanged. The entity-type filter is the part that doesn't exist.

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
needs. If you ever build it for Canada, Australia becomes cheap. Until then, neither is
sendable.

---

## Practical rule

**One campaign, one country.** Not one campaign, one language.

If a list spans markets, split it — do not average the risk and do not "score against the
strictest." A mixed US/Canada list is not a US campaign with some extra caution; it is a
CASL campaign for the Canadian portion, in full, with the consent requirement you cannot
satisfy. The 790 Canadian addresses in a 5,200-lead list do not dilute into the 4,410 US
ones. They pull the whole send under a regime you are not equipped for.

Filter to US, send the US, hold the rest.

---

## If a European campaign appears

Stop and use `/gdpr-compliance-check`. It is a substantially heavier screen — GDPR Art.
6(1)(f) legitimate interest with a documented LIA per campaign, Art. 13/14 source
disclosure at first contact, national ePrivacy implementations that vary by member state,
Spain's LSSI-CE, and EU AI Act transparency obligations. None of that compresses into this
skill and none of it should be approximated from it.
