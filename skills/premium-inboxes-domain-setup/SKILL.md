---
name: premium-inboxes-domain-setup
description: End-to-end sending infrastructure for cold email - generate lookalike .com domains, check and buy them on Dynadot, move their DNS to Cloudflare, then order Google Workspace inboxes from Premium Inboxes on those domains. Every step that spends money is a dry run until the operator passes --confirm. Use when someone says "buy domains", "set up inboxes", "order inboxes from Premium Inboxes", "provision sending infrastructure", "new domains for a client", or "refill the insurance pool".
---

# Domain + Inbox Setup: Dynadot → Cloudflare → Premium Inboxes

Buys sending domains on Dynadot, hosts their DNS on Cloudflare, and orders Google Workspace inboxes from Premium Inboxes on them. Adapted from Growth Engine X's public domain-setup skill, rebuilt for this stack.

**Why Cloudflare sits in the middle.** Premium Inboxes configures DNS by logging into the domain's DNS host. Its API documents Cloudflare, Namecheap, GoDaddy and Porkbun as hosts, and Dynadot is not on that list. So the domains are registered on Dynadot and their nameservers point at Cloudflare. If Premium Inboxes confirms it accepts Dynadot directly, steps 4–5 can be dropped.

**Google only.** Every order uses `emailProvider: "Google"`. Do not order Microsoft or Azure inboxes with this skill.

**.com only.** Every script refuses any other TLD. On Dynadot a `.com` costs $10.88 to register and to renew, while `.co` is $15.50 to register and $31.20 a year to renew.

---

## Guardrails

- **Money moves only on `--confirm`.** `register-domains.ts` and `pi-order.ts` print what they would do and stop. Show the operator that output and get a clear yes before re-running with `--confirm`.
- **Never retry a purchase.** Both buying scripts call the API once per item and never retry. If a call errors, check the Dynadot dashboard or the Premium Inboxes portal before running it again.
- **Credentials live in `.env` only.** Never paste a key or password into chat, a commit, or a file under the client root. Scripts mask credentials when they print a payload and never print inbox passwords.
- **Test order first.** The first Premium Inboxes order is one domain (`--limit=1`). It proves the payload format, the Cloudflare login and the redirect before the full order.

---

## First-time setup

Add these to the `.env` in the shell you run the scripts from:

```bash
# Dynadot: Account → API (generate a v2 key and secret; allow your IP if asked)
DYNADOT_API_KEY=
DYNADOT_API_SECRET=

# Cloudflare: use a SEPARATE Cloudflare account that holds only sending domains,
# because Premium Inboxes logs into it with the email + password below.
CLOUDFLARE_API_TOKEN=          # My Profile → API Tokens: Zone:Edit + Zone:Read, all zones in that account
CLOUDFLARE_ACCOUNT_ID=         # dashboard URL or Account Home
CLOUDFLARE_LOGIN_EMAIL=
CLOUDFLARE_LOGIN_PASSWORD=

# Premium Inboxes: portal.premiuminboxes.com → Settings → API Token (a new token kills the old one)
PREMIUM_INBOXES_API_TOKEN=
PREMIUM_INBOXES_WORKSPACE_ID=  # optional: target one workspace

# Sender persona (also used by /smartlead-inbox-manager signatures)
SENDER_FIRST_NAME=
SENDER_LAST_NAME=

# Only if Premium Inboxes should connect the inboxes to Smartlead for you
SMARTLEAD_LOGIN_EMAIL=
SMARTLEAD_LOGIN_PASSWORD=
```

Ask Premium Inboxes support two things before the first order: how they handle 2FA on the Cloudflare login, and whether `domains` is comma-separated. Do not turn off 2FA on any account that holds anything besides sending domains.

Run every command from this skill's folder (`npx tsx scripts/<name>.ts`). Working files go in the client root: `~/cold-email-ai-skills/profiles/<client-slug>/infra/`.

---

## Workflow

```
1  generate-candidates.ts    lookalike names                      instant, free
2  check-availability.ts     Dynadot bulk search + prices         ~1 min, free
3  operator picks the final list                                  human
4  register-domains.ts       buy on Dynadot                       dry run → --confirm
5  cloudflare-dns.ts         zones + nameserver switch            --confirm, then --check
     wait until every zone is "active" (15 min to a few hours)
6  pi-order.ts --limit=1     test order, one domain               dry run → --confirm
7  pi-status.ts              wait for the test inboxes, check them
8  pi-order.ts --skip=1      the rest                             dry run → --confirm
9  pi-status.ts --accounts   inbox list → inboxes.csv
10 /smartlead-inbox-manager  warmup, signatures, active/insurance tags
```

### 1. Generate candidates

```bash
npx tsx scripts/generate-candidates.ts --brand=revprocess \
  --exclude=revprocess.com,revprocesshq.com \
  --out=~/cold-email-ai-skills/profiles/<client-slug>/infra/candidates.txt
```

Tier 1 is prefix + brand (`getrevprocess.com`), tier 2 is brand + suffix (`revprocesshub.com`). Names over 20 characters and blocklisted substrings are dropped. Every candidate is `.com`. Never emit the main brand domains.

### 2. Check availability

```bash
npx tsx scripts/check-availability.ts --in=.../infra/candidates.txt --max-price=15 --out=.../infra/available.csv
```

Rows marked `over-cap` are available but their 1-year registration or renewal price is above `--max-price`. The CSV has both prices.

The script stays inside Dynadot's limits on its own:
- **Batch size.** Dynadot caps domains per search by the account's price level (5 at the base level). The default batch is 5. If Dynadot refuses a batch as too large, the script reads the allowed maximum from the error, shrinks the batch and retries.
- **No `timeout` parameter.** Dynadot refuses it (401) on accounts outside its canary test.
- **Pacing.** 1 second between requests, so 80 candidates take about 20 seconds.

### 3. Pick the final list

Choose from `available.csv` and write `infra/domains.txt`, one domain per line. Prefer the shortest names and mix tiers so the set doesn't read as one pattern. Show the list to the operator before buying.

### 4. Register on Dynadot

```bash
npx tsx scripts/register-domains.ts --in=.../infra/domains.txt              # balance + plan
npx tsx scripts/register-domains.ts --in=.../infra/domains.txt --confirm    # buys
```

Before running, top up the Dynadot account balance (API registrations draw from the balance, not a saved card) and check the Dynadot site for a running `.com` sale and pass its code with `--coupon`. Each domain registers for 1 year with privacy on full, using the account's default contact unless you pass `--contact-id`. Successes go to `infra/registered.txt`.

### 5. Move DNS to Cloudflare

```bash
npx tsx scripts/cloudflare-dns.ts --in=.../infra/registered.txt --confirm
npx tsx scripts/cloudflare-dns.ts --in=.../infra/registered.txt --check    # repeat until all active
```

This creates one zone per domain and sets each domain's Dynadot nameservers to that zone's pair. Don't order inboxes until `--check` shows every zone `active`.

### 6–8. Order Google inboxes

```bash
npx tsx scripts/pi-order.ts --in=.../infra/registered.txt --prefixes=jon,jon.froemming \
  --forward-to=www.revprocess.com --limit=1               # read the masked payload
# ...same command with --confirm, wait for the test inboxes, then:
npx tsx scripts/pi-order.ts --in=.../infra/registered.txt --prefixes=jon,jon.froemming \
  --forward-to=www.revprocess.com --skip=1 --confirm
```

- `--prefixes` sets one mailbox username per inbox on each domain (2 per domain by default).
- `--forward-to` is the redirect target for the sending domains.
- Leave `--sequencer` at `none` unless you want Premium Inboxes to connect the inboxes to Smartlead. Either way warmup stays off here, so step 10 can apply the plan's own warmup settings.
- The purchase call takes 30–45 seconds. Let it finish, and never re-run it while one is in flight.

### 9. Track and export

```bash
npx tsx scripts/pi-status.ts                                       # order status + issues
npx tsx scripts/pi-status.ts --accounts --out=.../infra/inboxes.csv
```

Premium Inboxes quotes delivery in under 6 hours. An order with `issues` needs a fix in the portal or with support before anything else.

### 10. Hand off

- Check SPF, DKIM, DMARC and the 301 redirect on every domain with `/domain-guardian` (or `/email-deliverability-audit`).
- Run `/smartlead-inbox-manager` to apply warmup, signatures and the `active` / `insurance` tags. Pass the warmup values from the client's own plan instead of that skill's defaults if they differ.
- Then the inboxes warm for 14 days, with no campaign sends.

---

## RevProcess defaults

| Setting | Value |
|---|---|
| Domains | 26 `.com` lookalikes at $10.88 each; never revprocess.com or revprocesshq.com |
| Inboxes | 52 Google Workspace, 2 per domain, under a real person's name |
| Pools | 21 domains (42 inboxes) active, 5 domains (10 inboxes) insurance; tag after delivery |
| Redirect | `www.revprocess.com` |
| Refill | when an insurance domain is promoted, run steps 1–9 for 1 domain the same week |

---

## Not yet confirmed

These come from reading the API docs, not from a live run. The 1-domain test order settles the last three.

| Item | Where it shows up |
|---|---|
| Dynadot balance field in account info | step 4 prints whatever comes back |
| Premium Inboxes accepting Dynadot as a host (would remove Cloudflare) | ask support |
| `domains` separator in the purchase body | test order |
| `forwardedDomain` format (with or without `www.`) | test order |
| Cloudflare 2FA handling on the hosting login | ask support |

---

## Gotchas

1. **A new Dynadot API IP takes 15–20 minutes to activate.** Until then every call answers 401 "API key is invalid". Home IPs change, so after a 401 check `curl -s https://api.ipify.org` against the key's allowlist.
2. **The Dynadot signature covers the exact query string.** `check-availability.ts` keeps the commas in `domain_name_list` literal. Encoding them changes the string and the signature fails.
3. **Dynadot can return HTTP 200 with a failure inside.** `_lib.ts` treats any body `code` other than 200 as an error.
4. **Cloudflare zones start `pending`.** They turn `active` only after the registry serves the new nameservers. Ordering inboxes before then fails Premium Inboxes' DNS setup.
5. **One token per agency.** A new Premium Inboxes token invalidates the old one, so rotate it in `.env` at the same time.
6. **Rate limit.** Premium Inboxes allows 100 requests a minute per token. The scripts back off on 429 using `Retry-After`.

## Related skills

- `/smartlead-inbox-manager`: warmup, signatures, tags on the new inboxes
- `/domain-guardian`: DNS, auth and blacklist checks before launch
- `/email-deliverability-audit`: weekly health checks once sending
- `/cold-email-kickoff`: the orchestrator that leads into infrastructure
