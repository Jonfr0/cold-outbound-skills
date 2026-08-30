# Country Notes — Cold Email Compliance Beyond Spain

Load this file only when a campaign targets one of these markets. Spain's deep
treatment lives in the main `SKILL.md`. None of this is legal advice — it's a starting
point for flagging risk level, not a final answer.

> **Superseded for Ireland and the UK (2026-08-30).** Both are now screened by
> `/outbound-compliance-check` — see its `references/regime-matrix.md`. The rows below are
> kept for continuity but are thinner than what that gate requires: neither states the
> Art. 14 source-disclosure and Art. 21 objection obligations the gate treats as hard
> failures, and the Ireland row omits S.I. 336/2011 reg. 13 entirely. Use the regime
> matrix for either market.
>
> **Also note:** the "score against the strictest market" advice further down applies
> within the EU cluster only. The Anglosphere gate takes the opposite line — one campaign,
> one country — because the US, UK and Irish regimes disagree on enough that a single
> sequence cannot satisfy all three. Do not carry that advice across.

| Market | Governing framework | Practical stance | Wrinkle to watch |
|---|---|---|---|
| **Germany** | UWG §7 (Unfair Competition Act) + GDPR | Strictest in this table. Treat as opt-in/high-risk for unsolicited commercial email to named individuals unless counsel clears a narrow exception. Even with a valid GDPR legitimate-interest argument, cold email without prior consent can create competition-law risk. | Hyper-personalization is the norm here, not a nice-to-have — generic sequence-style copy is itself a risk signal. |
| **France** | CNIL guidance + GDPR | Most permissive of the group for B2B. CNIL has stated prior consent isn't required for B2B outreach when the content relates to the recipient's professional role. | The opt-out still has to be genuinely clear and functional — permissive on consent doesn't mean lax on mechanics. |
| **Belgium** | Act of 13 June 2005 + GDPR | Strict ePrivacy implementation. Treat B2B cold email to named individuals as requiring a stronger consent/soft-opt-in basis than a generic LinkedIn or website scrape provides. | If Belgium is included, score against strict-market assumptions and consider separate legal review for high-volume sends. |
| **Austria** | TKG + GDPR | Strict ePrivacy implementation. Unsolicited commercial email is high risk without consent or a narrow applicable exception. | Do not blend Austria into a broad EU send without country-specific approval and stronger evidence of lawful basis. |
| **Netherlands** | AP + ACM (shared enforcement) + GDPR | Legitimate interest is available, but enforcement has specifically targeted purchased/rented lists where consent validity wasn't verified. | If a list was bought rather than built, document how its provenance was checked before using it here. |
| **Italy** | Garante + GDPR | Similar caution level to Spain. Historically aggressive on the right to object — once someone asks to be removed, continuing to contact them (even via a different sequence) is treated seriously. | Suppression has to be airtight and immediate, not just "within a few days." |
| **Ireland** ⚠️ *superseded — see regime-matrix.md* | DPC + GDPR **+ S.I. 336/2011 reg. 13** | Standard GDPR application, legitimate interest available for B2B. Reg. 13 permits marketing email to business contacts on an opt-out basis. Worth noting DPC is lead supervisory authority for many US tech companies, so its enforcement infrastructure is mature even though the substantive rules aren't unusually strict. | An objection recorded once carries forward to later campaigns — suppression must be global, not campaign-local. |
| **Poland** | Electronic Services Act + GDPR | Opt-in required for marketing to individuals; B2B to corporate addresses is permissible under legitimate interest where professionally relevant — similar shape to the EDPB mainstream reading. | Standard diligence; nothing distinctly stricter than baseline GDPR. |
| **UK** ⚠️ *superseded — see regime-matrix.md* | PECR + UK GDPR | Unsolicited B2B email doesn't require prior consent under PECR specifically. | PECR reg. 23 still requires that the sender's identity not be concealed — a `RE:` subject on first contact is a breach here, not just a deliverability choice. UK GDPR (the data-protection side) applies in full regardless of the PECR consent point. |

## General pattern across the table

Three clusters emerge: a strict ePrivacy cluster (Germany, Belgium, Austria) where
prior consent or a narrow exception is the safer assumption; a caution cluster (Spain,
Italy, Netherlands) where legitimate interest may work for tightly relevant B2B outreach
but weak provenance, generic targeting, or poor opt-out mechanics can sink the campaign;
and a more permissive cluster (France, Ireland, Poland, and the UK) where a properly
documented legitimate interest holds up more easily.

When a campaign spans multiple markets, score against the strictest market in the list
and flag the others as "also covered" rather than running four separate LIAs — the
practical content of the LIA (purpose, necessity, balancing) doesn't usually change
per country; what changes is how much slack the local enforcement posture gives you if
the balancing test is borderline.
