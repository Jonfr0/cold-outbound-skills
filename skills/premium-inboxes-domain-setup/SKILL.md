---
name: premium-inboxes-domain-setup
description: Walks the operator through building cold email sending infrastructure - generate lookalike .com domains, check availability on Dynadot, guide the manual Dynadot checkout, move DNS to Cloudflare, guide the manual Premium Inboxes checkout for Google Workspace inboxes, and verify each purchase through the APIs. This skill never buys anything; the operator buys by hand and the skill verifies. Use when someone says "buy domains", "set up inboxes", "order inboxes from Premium Inboxes", "provision sending infrastructure", "new domains for a client", or "refill the insurance pool".
---

# Domain + Inbox Setup: Dynadot → Cloudflare → Premium Inboxes

Walks the operator through buying sending domains on Dynadot, hosting their DNS on Cloudflare, and buying Google Workspace inboxes from Premium Inboxes, then verifies each step through the APIs. Adapted from Growth Engine X's public domain-setup skill, rebuilt for this stack.

## Hard rule: never buy anything

**This skill never purchases domains or inboxes.** The operator buys domains in the Dynadot cart and inboxes in the Premium Inboxes checkout, by hand. The skill prepares the exact list, tells the operator what to check before paying, then verifies the result through the APIs.

- There is no buying script. Don't write one, and don't call a register, renew, transfer, purchase or order endpoint some other way (curl, a scratch script, a browser click on a pay button).
- `_lib.ts` refuses any non-GET call to those endpoints, and throws if one is attempted.
- If the operator asks the skill to buy, explain the rule and walk them through the manual checkout instead.

Other guardrails:
- **Credentials live in `~/.config/<client>/infra.env` (chmod 600) only.** Never paste a key, token or password into chat, a commit, or a file under the client root. The operator adds keys to the file themselves. Scripts mask credentials when they print.
- **Changes that cost nothing still need a yes.** `cloudflare-dns.ts --confirm` changes nameservers. Show the dry run first and test on one domain before the rest.

**Why Cloudflare sits in the middle.** Premium Inboxes sets up DNS by logging into the domain's DNS host. Its checkout lists Cloudflare, GoDaddy, Porkbun, Namecheap, Squarespace, Spaceship and Hostinger, but not Dynadot. So the domains stay registered on Dynadot, and their nameservers point at a separate Cloudflare account. Premium Inboxes gets that account's login, which controls DNS only and never the registrar.

**Google only. .com only.** No Microsoft or Azure inboxes. Every script refuses any other TLD: on Dynadot a `.com` is $10.88 to register and renew, while `.co` renews at $31.20.

---

## First-time setup

Load the keys into the shell before every command: `set -a; source ~/.config/<client>/infra.env; set +a`. Run scripts from this skill's folder (`npx tsx scripts/<name>.ts`). Working files go in `~/cold-email-ai-skills/profiles/<client-slug>/infra/`.

```bash
# Dynadot: Account → API → generate a v2 key and secret, allowlist your IP
DYNADOT_API_KEY=
DYNADOT_API_SECRET=

# Cloudflare: a SEPARATE account that holds only sending domains (see step 5)
CLOUDFLARE_API_TOKEN=
CLOUDFLARE_ACCOUNT_ID=

# Premium Inboxes: portal → Settings → API Token (a new token kills the old one). Only for verifying.
PREMIUM_INBOXES_API_TOKEN=
PREMIUM_INBOXES_WORKSPACE_ID=  # optional
```

---

## Workflow

```
1  generate-candidates.ts        lookalike names                       free
2  check-availability.ts         Dynadot bulk search + prices          free
3  operator picks the final list                                       human
4  OPERATOR buys in Dynadot cart → verify-domains.ts                   manual, then verify
5  cloudflare-dns.ts             zones + nameserver switch             dry run → 1 domain → rest → --check
6  OPERATOR buys inboxes in Premium Inboxes checkout                   manual
7  OPERATOR submits domains + Cloudflare login in onboarding           manual
8  pi-status.ts --in             every domain has its inboxes          verify
9  redirects, DNS audit, Smartlead hand-off                            see step 9
```

### 1. Generate candidates

```bash
npx tsx scripts/generate-candidates.ts --brand=revprocess \
  --exclude=revprocess.com,revprocesshq.com \
  --out=~/cold-email-ai-skills/profiles/<client-slug>/infra/candidates.txt
```

Tier 1 is prefix + brand (`getrevprocess.com`), tier 2 is brand + suffix (`revprocesshub.com`). Names over 20 characters and blocklisted substrings are dropped. Never emit the main brand domains.

### 2. Check availability

```bash
npx tsx scripts/check-availability.ts --in=.../infra/candidates.txt --max-price=15 --out=.../infra/available.csv
```

Rows marked `over-cap` are available but cost more than `--max-price` to register or renew. The script stays inside Dynadot's limits: batches of 5, shrinks the batch when Dynadot says the batch is too large, no `timeout` parameter (Dynadot refuses it with a 401), 1 second between requests.

### 3. Pick the final list

Choose from `available.csv` and write `infra/domains.txt`, one domain per line. Prefer the shortest names and mix tiers so the set doesn't read as one pattern. Show the list and the total (count × price) to the operator.

### 4. Operator buys the domains in Dynadot, then verify

Walk the operator through it:
1. Add every domain from `domains.txt` to the Dynadot cart. Check the site for a running `.com` sale code.
2. Before paying, compare the cart with `domains.txt`: the same count, every line `.com`, 1 year each, and no add-ons (email, hosting, site builder, SSL). The total should equal count × price.
3. Pay with the card meant for sending infrastructure.
4. After paying: auto-renew on, WHOIS privacy on, 2FA on for the Dynadot account. Leave transfer lock **on** and leave the nameservers alone (step 5 changes them).

Then verify:

```bash
npx tsx scripts/verify-domains.ts --in=.../infra/domains.txt
```

It checks every domain is in the account, active, on full privacy, auto-renew and transfer lock, prints its nameservers, and writes `infra/registered.txt`. Anything marked `FIX` or `MISSING` gets fixed in the Dynadot dashboard before step 5.

### 5. Move DNS to Cloudflare

Operator setup, once per client:
1. Create a **separate** Cloudflare account with an email used for nothing else, and turn on 2FA (My Profile → Authentication). Save the backup codes. The account must hold no other domain, because Premium Inboxes gets its login.
2. My Profile → API Tokens → Create Custom Token: permissions **Zone → Zone → Edit** and **Zone → DNS → Edit**, zone resources **Include → All zones from an account → that account**, expiration 1 year, no IP filter. Copy it once.
3. The account ID is the 32-character string in the dashboard URL (`dash.cloudflare.com/<id>/home`).
4. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` to `infra.env` by hand (`open -e ~/.config/<client>/infra.env`).

Then:

```bash
npx tsx scripts/cloudflare-dns.ts --in=.../infra/registered.txt                    # dry run
npx tsx scripts/cloudflare-dns.ts --in=<file with 1 domain> --confirm              # test one
npx tsx scripts/cloudflare-dns.ts --in=.../infra/registered.txt --confirm          # the rest (skips existing zones)
npx tsx scripts/cloudflare-dns.ts --in=.../infra/registered.txt --check            # repeat until all active
```

After the one-domain test, confirm the change took with `dig +norec NS <domain> @a.gtld-servers.net`. The registry can take a few minutes to show Cloudflare's nameservers. Zones go `active` within 15 minutes to a few hours. The new zones have no DNS records; leave them empty for Premium Inboxes.

### 6. Operator buys the inboxes in Premium Inboxes

Only once every zone is `active`. Walk the operator through the checkout:
1. Google Workspace, quantity = domains × inboxes per domain.
2. Check the per-inbox price and the billing period (the Agency Launch Programme bills every **4 weeks**, not monthly). Open "Future charges" to see when the promo price ends, and update the client's cost plan to match.
3. Pay with the sending-infrastructure card. The bank may ask for 3D Secure approval.

### 7. Operator submits the setup details

Use the onboarding form or email Premium Inboxes sends after checkout. **Never place a second order** from the portal's order or purchase page to submit domains: it can charge again on top of the subscription. If it's unclear where the details go, ask support first.
- Domain / hosting platform: **Cloudflare**, with that separate account's login. Ask support how they handle its 2FA, and whether they accept a member invite instead of the password.
- The domains from `registered.txt`, inboxes per domain, sender first and last name (a real person), mailbox usernames, profile photo, and the redirect target.

### 8. Verify the inboxes

```bash
npx tsx scripts/pi-status.ts                                        # orders + issues
npx tsx scripts/pi-status.ts --in=.../infra/registered.txt          # every domain has its inboxes?
npx tsx scripts/pi-status.ts --accounts --out=.../infra/inboxes.csv
```

Premium Inboxes quotes delivery in under 6 hours. An order with `issues`, or a domain marked `SHORT`, goes to support before anything else.

### 9. Hand off

- 301 redirect from every sending domain to the main site (Cloudflare redirect rule), unless Premium Inboxes already set it.
- Check SPF, DKIM, DMARC and the redirect on every domain with `/domain-guardian` (or `/email-deliverability-audit`).
- Run `/smartlead-inbox-manager` for warmup, signatures and the `active` / `insurance` tags. Pass the warmup values from the client's plan if they differ from that skill's defaults.
- Then 14 days of warmup with no campaign sends.

---

## RevProcess defaults

| Setting | Value |
|---|---|
| Domains | 26 `.com` lookalikes at $10.88 each; never revprocess.com or revprocesshq.com |
| Inboxes | 52 Google Workspace, 2 per domain, under a real person's name; $2.25 each every 4 weeks on the Agency Launch Programme |
| Pools | 21 domains (42 inboxes) active, 5 domains (10 inboxes) insurance; tag after delivery |
| Redirect | `https://www.revprocess.com/` |
| Refill | when an insurance domain is promoted, run steps 1–8 for 1 domain the same week |

---

## Gotchas

1. **A new Dynadot API IP takes 15–20 minutes to activate.** Until then every call answers 401 "API key is invalid". After a 401, check `curl -s https://api.ipify.org` against the key's allowlist.
2. **The Dynadot signature covers the exact query string.** `check-availability.ts` keeps the commas in `domain_name_list` literal.
3. **Dynadot can return HTTP 200 with a failure inside.** `_lib.ts` treats any body `code` other than 200 as an error.
4. **Transfer lock doesn't block a nameserver change.** It only stops a move to another registrar. Keep it on. New domains also can't change registrar for 60 days.
5. **Ignore Cloudflare's "Transfer domains" page.** It moves the registration to Cloudflare Registrar, which would put the registrar in the login Premium Inboxes holds.
6. **Cloudflare zones start `pending`.** They go `active` once the registry serves the new nameservers. Inbox setup fails before then.
7. **One Premium Inboxes token per agency.** A new token invalidates the old one, so update `infra.env` at the same time. Rate limit: 100 requests a minute.

## Related skills

- `/smartlead-inbox-manager`: warmup, signatures, tags on the new inboxes
- `/domain-guardian`: DNS, auth and blacklist checks before launch
- `/email-deliverability-audit`: weekly health checks once sending
- `/cold-email-kickoff`: the orchestrator that leads into infrastructure
