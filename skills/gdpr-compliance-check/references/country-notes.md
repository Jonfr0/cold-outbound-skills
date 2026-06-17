# Country Notes — Cold Email Compliance Beyond Spain

Load this file only when a campaign targets one of these markets. Spain's deep
treatment lives in the main `SKILL.md`. None of this is legal advice — it's a starting
point for flagging risk level, not a final answer.

| Market | Governing framework | Practical stance | Wrinkle to watch |
|---|---|---|---|
| **Germany** | UWG §7 (Unfair Competition Act) + GDPR | Strictest in this table. Treat like Spain's strict default or stricter: cold email to a business contact without prior consent or an existing customer relationship is a real legal risk, not just a GDPR balancing-test question. Enforcement often comes via competition-law complaints from competitors, not just data-protection authorities. | Hyper-personalization is the norm here, not a nice-to-have — generic sequence-style copy is itself a risk signal. |
| **France** | CNIL guidance + GDPR | Most permissive of the group for B2B. CNIL has stated prior consent isn't required for B2B outreach when the content relates to the recipient's professional role. | The opt-out still has to be genuinely clear and functional — permissive on consent doesn't mean lax on mechanics. |
| **Netherlands** | AP + ACM (shared enforcement) + GDPR | Legitimate interest is available, but enforcement has specifically targeted purchased/rented lists where consent validity wasn't verified. | If a list was bought rather than built, document how its provenance was checked before using it here. |
| **Italy** | Garante + GDPR | Similar caution level to Spain. Historically aggressive on the right to object — once someone asks to be removed, continuing to contact them (even via a different sequence) is treated seriously. | Suppression has to be airtight and immediate, not just "within a few days." |
| **Ireland** | DPC + GDPR | Standard GDPR application, legitimate interest available for B2B. Worth noting DPC is lead supervisory authority for many US tech companies, so its enforcement infrastructure is mature even though the substantive rules aren't unusually strict. | Nothing unusual beyond standard GDPR diligence. |
| **Poland** | Electronic Services Act + GDPR | Opt-in required for marketing to individuals; B2B to corporate addresses is permissible under legitimate interest where professionally relevant — similar shape to the EDPB mainstream reading. | Standard diligence; nothing distinctly stricter than baseline GDPR. |
| **UK** (non-EU, but common adjacent market) | PECR + UK GDPR | PECR carves out an exemption for "corporate subscribers" — companies, LLPs, government bodies. Unsolicited B2B email to those entities doesn't require prior consent under PECR specifically. | Sole traders and certain partnerships are treated as individual subscribers, requiring consent like a consumer. Don't apply the corporate-subscriber exemption to a sole trader's email address. UK GDPR (the data-protection side) still applies regardless of the PECR consent point. |

## General pattern across the table

Two clusters emerge: a stricter cluster (Spain, Germany, Italy) where the safest move
is to assume something closer to a consent requirement even for B2B unless the LIA is
unusually strong, and a more permissive cluster (France, Ireland, Poland, and the UK's
corporate-subscriber carve-out) where a properly documented legitimate interest holds up
more easily. The Netherlands sits in between, with its main enforcement risk being
purchased-list provenance rather than the legitimate-interest basis itself.

When a campaign spans multiple markets, score against the strictest market in the list
and flag the others as "also covered" rather than running four separate LIAs — the
practical content of the LIA (purpose, necessity, balancing) doesn't usually change
per country; what changes is how much slack the local enforcement posture gives you if
the balancing test is borderline.
