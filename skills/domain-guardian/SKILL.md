---
name: domain-guardian
description: |
  Check domain and IP reputation against blacklists (SURBL, URIBL, Spamhaus, Barracuda)
  and email authentication (SPF/DKIM/DMARC) using FREE, no-API-key DNS checks. Use before
  launching cold email campaigns, after warmup, when deliverability drops, or when a domain
  shows up on a blocklist and you need to know if it actually matters. Prevents domain
  burnout by enforcing send-limits and list-hygiene rules, and cuts through blocklist noise
  (e.g. UCEPROTECT-L3 ISP-range listings that look scary but aren't about you). Trigger with:
  "check domain reputation", "is my domain blacklisted", "audit email setup", "why am I on
  this blocklist", "SURBL", "prevent domain burn", or any deliverability/blacklist question.
disable-model-invocation: false
---

# Domain Guardian — Reputation & Blacklist Skill

Diagnose and prevent domain/IP reputation problems for cold email, using free tools first.
The paid services (MXToolbox Business, etc.) are optional — everything critical here runs
off plain DNS queries you already have.

**Where this fits vs. the sibling deliverability skills** (they hand off to each other, no overlap):
- **This skill** = the free, no-API-key **DNS/RBL + auth check** for any domain (sending *or*
  link/tracking domains), plus burn-prevention limits and blacklist-noise interpretation. Runs
  with zero dependencies — no Smartlead account needed. Use it pre-launch and as the concrete
  blacklist tool the others call.
- `/email-deliverability-audit` = holistic audit of a *running program* (inbox health, reply/bounce
  rates, spam placement) via the Smartlead API. It uses this skill for the blacklist layer.
- `/deliverability-incident-response` = the triage decision tree; its "domain blacklisted" branch
  runs this skill.

Shared numbers (bounce/reply/warmup thresholds) come from the README "Shared thresholds" table —
this skill never redefines them.

## 0. Mental model — read this before interpreting any result

Two mistakes waste the most time on blacklists. Avoid both:

**Blacklists come in two kinds, and they mean completely different things.**
- **Domain/URI lists** (SURBL, URIBL, Spamhaus DBL) flag a *registered domain* because it
  appeared as a **link inside spam** that hit spamtraps. This is what cold email is actually
  judged on — the domains in your body copy (privacy link, unsubscribe, tracking domain).
  These lists **only see the domain**, never the path: `yoursite.com/privacy` and
  `yoursite.com/anything` are the same token to them. So there is never a "bad URL" to fix —
  the lever is list hygiene and volume, not the URL string.
- **IP lists** (Spamhaus ZEN, Barracuda, SORBS, UCEPROTECT) flag a *sending IP*. When you
  send through Google/Smartlead, the sending IP is Google's, not your domain host's — so an
  IP listing on your website's Cloudflare/Hostinger IP usually has nothing to do with your
  actual mail. Check it, but weight it accordingly.

**Not all listings are real signal.** `UCEPROTECT-L2/L3` list entire ISP netblocks (all of
Cloudflare's range, e.g.) because *someone else* in that range spammed. They are pay-to-delist
and almost no inbox provider filters inbound on them. A hit there is **noise** — do not act on
it, do not pay to delist it. The bundled script labels these automatically.

## 1. Run the check (free, no API key)

The bundled script does all of the above at once — domain URI lists, IP lists (tiered by
signal), redirect coupling, and SPF/DMARC — and gives a verdict that already discounts noise:

```bash
scripts/check_domain.sh yourdomain.com [domain2.com ...]
```

Run it on your sending domains AND any domain that appears as a link in your email body
(privacy/unsub/tracking domains) — those are the ones URI lists judge.

### Manual one-offs (no signup)
```bash
# Domain on a URI blocklist? (returns 127.0.0.x = listed)
dig +short yourdomain.com.multi.surbl.org A
dig +short yourdomain.com.multi.uribl.com A
# IP on an IP blocklist? (reverse the octets first)
dig +short 4.3.2.1.zen.spamhaus.org      # for IP 1.2.3.4
# Auth records
dig +short TXT yourdomain.com | grep spf1
dig +short TXT _dmarc.yourdomain.com
```
Browser tools with no login: MultiRBL (`multirbl.valli.org`), EasyDMARC reputation checker,
IPVoid. These are for sanity-checking; the script is the source of truth.

### Optional free APIs (for wiring into automation)
Only reach for these if you're building a scheduled monitor and want structured JSON.
WhoisXML Domain Reputation (50 free calls, no card), Truelist, AbuseIPDB. If you use them,
fetch current request/response shapes via the **context7 MCP tool** rather than guessing —
their free-tier limits and fields change. The `dig`-based script needs none of this.

## 2. Pre-campaign safety checklist

Before sending from any new domain or subdomain:

- [ ] **Blacklist clean**: `check_domain.sh` shows no 🔴 high-signal listings. ⚪ noise is fine.
- [ ] **Authentication**: SPF present; DKIM signing; DMARC at `p=quarantine` or stronger.
      `p=none` is a warning flag, not a failure — it means no enforcement.
- [ ] **Warmup complete**: 2 weeks minimum before a new inbox sends cold volume (README
      canonical); longer is safer. Week 1 ≈ 5–10/inbox/day, ramp gradually, cap 40–50/day.
- [ ] **List verified**: run it through your email verifier (MillionVerifier) first. Keep the
      bounce rate under the README threshold (<2% healthy). This is the single biggest lever on
      whether a domain gets URI-listed — dirty lists hit spamtraps, spamtraps list your link domains.
- [ ] **Complaint rate** < 0.3%, working unsubscribe present.
- [ ] **No redirect coupling**: if a burned/parked domain 301s into your money domain, any
      email linking the burned domain taints the clean one. The script flags redirects.

## 3. Burn-prevention hard limits

| Rule | Limit | Why |
|---|---|---|
| Daily per inbox | 40–50 | ISP throttling triggers above this |
| Daily per domain | ~200–250 | spread across inboxes |
| Hard-bounce rate | < 2% | Gmail reviews at ~2%, Microsoft tighter |
| Spam complaint rate | < 0.3% | major-ESP threshold |
| Verify list | before every send | stale lists hit spamtraps → URI listing |
| Mix cold + transactional | NEVER on same domain | one burns the other |

## 4. Why a domain gets URI-listed (the actual mechanism)

Nothing has to be "wrong" or malformed. A perfectly clean, correct link gets listed if that
**domain appears in enough spam-trapped mail** to cross the list's threshold. The usual cause
in cold email: sending to an unverified list off a domain whose URL is in the body. The domain
that was in the dirty sends gets listed; a domain that only rode along in clean, verified sends
stays clean — even though both are "just a URL in an email." Fix the *exposure* (list hygiene,
volume), not the URL.

## 5. Recovery protocol — if listed on a high-signal list

1. **Confirm it's real signal.** Re-run `check_domain.sh`. If the only hit is ⚪ UCEPROTECT-L2/L3
   or another noise list, **stop — do nothing, don't pay.** It's an ISP-range artifact.
2. **Pause sends** from the affected domain.
3. **Fix root cause before requesting removal** (or you'll be relisted):
   - Dirty list → scrub and re-verify (MillionVerifier); re-run `/list-quality-scorecard`.
   - Redirect coupling → decouple the burned domain from the clean one.
   - Missing/weak auth → add SPF/DKIM, raise DMARC to `p=quarantine`.
   - Compromised account → rotate credentials.
4. **Request delisting** on the list operator's site (SURBL: `surbl.org/surbl-analysis`).
   State factually what happened, what you fixed, and when. Never pay-to-delist.
5. **Wait**: automated URI/IP lists clear in ~24–72h; manual review can take 1–2 weeks.
6. **Retire vs. reuse**: a domain with a spam-list history + burned reputation is usually not
   worth reusing — provision a fresh sending domain instead. Delist mainly to break redirect
   coupling and clean the record.
7. **Rotate to a backup domain** while recovering — don't sit idle.

## 6. Continuous monitoring

Cheapest reliable setup: schedule `check_domain.sh` (cron / Trigger.dev / a scheduled task)
across all sending + link domains, alert on any 🔴. Fold a quick run into the `/cold-email-weekly-rhythm`
cadence so a trap-driven listing surfaces on day one, not after deliverability craters. Free hosted options if you'd rather not
self-host: Google Postmaster Tools (Gmail reputation), Microsoft SNDS (Outlook), and one free
monitored-host slot each from EmailGuard / PowerDMARC / EasyDMARC. The script covers the RBL
layer for your whole portfolio at zero cost.
