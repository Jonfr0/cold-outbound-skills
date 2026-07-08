---
name: smartlead-api
description: Smartlead API endpoint reference and patterns. Use for any Smartlead campaign, lead, email account, analytics, or inbox operation. Covers auth, rate limiting, and all commonly used endpoints.
user_invocable: false
---

# Smartlead API Reference

## Authentication

All requests use query parameter auth: `?api_key={SMARTLEAD_API_KEY}`

Environment variable: `$SMARTLEAD_API_KEY`

Base URL: `https://server.smartlead.ai/api/v1`

## Rate Limiting

- **Standard plan:** 2,000 req/min (33 req/sec)
- **Higher plans:** 3,000 req/min (50 req/sec)
- Retry on 429 and 5xx with exponential backoff
- For bulk operations, use `p-limit` or `PQueue` with 8-15 concurrency

## CLI Quick Reference

The `smartlead` CLI (`@smartlead/cli`) wraps all API endpoints. Invoke via `npx @smartlead/cli` or install globally. The top-level command group for email accounts is `mailboxes` (not `email-accounts`).

```bash
# Campaigns
npx @smartlead/cli campaigns list
npx @smartlead/cli campaigns get <id>

# Leads
npx @smartlead/cli leads list --campaign-id <id>

# Email accounts (group: mailboxes)
npx @smartlead/cli mailboxes list-all
npx @smartlead/cli mailboxes get --id <id>
npx @smartlead/cli mailboxes set-warmup --id <id> --enabled true
npx @smartlead/cli mailboxes update-tag --id <tag-id> --name "active" --color "#0d9488"
npx @smartlead/cli mailboxes add-tags --from-json tags.json   # {email_account_ids:[...], tag_ids:[...]}
npx @smartlead/cli mailboxes remove-tags --from-json tags.json

# Analytics
npx @smartlead/cli analytics campaign <id>

# Master inbox
npx @smartlead/cli inbox replies
```

**Tagging workflow** — tags require a numeric ID; create first, then apply:
1. `npx @smartlead/cli mailboxes update-tag --id <new-id> --name "active"` — create tag (Smartlead assigns an ID; find it via GET `/email-accounts/tag-manager`)
2. Write `{ "email_account_ids": [...], "tag_ids": [<id>] }` to a JSON file
3. `npx @smartlead/cli mailboxes add-tags --from-json <file>`

## API Endpoints

### Campaigns

```
GET  /campaigns/{id}                    — Fetch campaign by ID
POST /campaigns/create                  — Create new campaign
POST /campaigns/{id}/status             — Update status (START, PAUSED, STOP)
     Body: { "status": "START" }
```

### Campaign Email Accounts

```
GET    /campaigns/{id}/email-accounts   — List accounts assigned to campaign
POST   /campaigns/{id}/email-accounts   — Add accounts to campaign
       Body: { "email_account_ids": [1, 2, 3] }
DELETE /campaigns/{id}/email-accounts   — Remove accounts from campaign
```

### Campaign Sequences

```
GET  /campaigns/{id}/sequences          — Fetch sequences
POST /campaigns/{id}/sequences          — Save/update sequences
     Body: { "sequences": [{ "seq_number": 1, "seq_delay_details": { "delay_in_days": 0 }, "subject": "...", "email_body": "..." }] }
```

**A/B/C Variants** — use `seq_variants` array inside each sequence:
```json
{
  "sequences": [{
    "seq_number": 1,
    "seq_delay_details": { "delay_in_days": 0 },
    "seq_variants": [
      { "variant_label": "A", "subject": "Subject A", "email_body": "<div>Body A</div>" },
      { "variant_label": "B", "subject": "Subject B", "email_body": "<div>Body B</div>" },
      { "variant_label": "C", "subject": "Subject C", "email_body": "<div>Body C</div>" }
    ]
  }]
}
```
Note: Do NOT include `distribution` field — SmartLead splits evenly automatically.

**Email body order:** content → PS unsub line → `%signature%` (signature always last)

### Campaign Settings & Schedule

```
POST /campaigns/{id}/settings           — Update settings
     Body: {
       "track_settings": [...],
       "stop_lead_settings": "...",
       "auto_pause_domain_leads_on_reply": true,  // Company-Level Auto-Pause: pause other leads at same domain after a reply
       "ai_categorisation_options": [1, 4, 5, 6, 7], // Smartlead AI reply categorization category IDs
       "bounce_autopause_threshold": "5"          // High Bounce Rate Auto-Protection at 5%
     }

POST /campaigns/{id}/schedule           — Update schedule
     Body: { "timezone": "US/Eastern", "days_of_the_week": [1,2,3,4,5], "start_hour": "08:00", "end_hour": "17:00", "min_time_btw_emails": 8, "max_new_leads_per_day": 30 }
```

### Leads

```
GET  /leads/?api_key={key}&email={email}
     — Lookup lead by email address

GET  /leads/fetch-categories
     — Fetch available lead category IDs for `ai_categorisation_options`
     Default Smartlead category IDs commonly used here:
     1 Interested, 4 Do Not Contact, 5 Information Request, 6 Out Of Office, 7 Wrong Person

POST /campaigns/{id}/leads
     — Add leads to campaign (batch up to 100)
     Body: { "lead_list": [{ "email": "...", "first_name": "...", "last_name": "...", "company_name": "...", "custom_fields": { "field1": "value1" } }] }
```

### Analytics

```
GET /analytics/day-wise-overall-stats
    ?api_key={key}&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
    — Day-by-day metrics (sent, opened, clicked, replied, bounced)

GET /analytics/day-wise-positive-reply-stats
    ?api_key={key}&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
    — Day-by-day positive reply counts

GET /analytics/overall-stats-v2
    ?api_key={key}&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
    — Overall campaign metrics for date range

GET /analytics/campaign/list
    ?api_key={key}
    — List all campaigns with summary stats

GET /campaigns/{id}/analytics
    ?api_key={key}
    — Analytics for specific campaign

GET /campaigns/{id}/analytics-by-date
    ?api_key={key}&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
    — Campaign analytics for specific date range (sent_count, reply_count)

GET /campaigns/{id}/sequence-analytics-by-email-account
    ?api_key={key}
    — Per-inbox sequence stats (sent, replies, bounces by email account; used by /deliverability-test-public)

GET /campaigns/{id}/leads/{lead_id}/message-history
    ?api_key={key}
    — Full message thread for one lead, including reply bodies (used by /positive-reply-scoring)
```

### Email Accounts (Global)

```
GET  /email-accounts
     ?api_key={key}&offset=0&limit=100
     — List all email accounts (paginated)

GET  /email-accounts/{id}
     ?api_key={key}
     — Get specific email account

POST /email-accounts/save
     — Create/update email account (SMTP details, warmup, etc.)
     ⚠ Requires full account object including from_name, from_email, user_name, password.
       Does NOT work for Gmail OAuth accounts (password field rejected).
       Use the Smartlead UI to update signatures on Gmail OAuth inboxes.
```

### Master Inbox

```
POST /master-inbox/inbox-replies
     Body: { "api_key": "...", "offset": 0, "limit": 50, "message_type": "RECEIVED" }
     — Fetch inbox replies with filtering and pagination
```

## Sub-Client / Custom API Key Pattern

- **Normal sub-clients:** Pass `?api_key={MAIN_KEY}&client_id={CLIENT_ID}` on all requests
- **Custom API key clients:** Use the client's own API key directly, no `client_id` param

## Smartlead UI URLs

```
Campaign detail:  https://app.smartlead.ai/app/email-campaigns-v2/{campaign_id}
```

## TypeScript Pattern

```typescript
const SMARTLEAD_API = "https://server.smartlead.ai/api/v1";
const API_KEY = process.env.SMARTLEAD_API_KEY;

// GET example
const res = await fetch(`${SMARTLEAD_API}/campaigns/${campaignId}?api_key=${API_KEY}`);
const campaign = await res.json();

// POST example (add leads)
const res = await fetch(`${SMARTLEAD_API}/campaigns/${campaignId}/leads?api_key=${API_KEY}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ lead_list: leads.slice(0, 100) }),
});
```

## Performance tip: cache the email-accounts list

If you hit `/email-accounts` more than a few times per script, paginate once at the start and keep the result in memory. Smartlead's pagination returns 100 per page — for accounts with thousands of inboxes, a full walk takes 30+ seconds.

For persistent caching across scripts, write the list to a local JSON file and refresh on a timer (e.g. every hour). The `/smartlead-inbox-manager` skill has scripts that implement this pattern.

---

## What to do next

This is a reference skill — no direct next step. Used by all skills that interact with Smartlead (`/smartlead-inbox-manager`, `/smartlead-campaign-upload-public`, `/email-deliverability-audit`, `/positive-reply-scoring`, `/deliverability-incident-response`, etc.).

Return to the skill that sent you here.

## Related skills

- Every skill that touches Smartlead uses this reference.
