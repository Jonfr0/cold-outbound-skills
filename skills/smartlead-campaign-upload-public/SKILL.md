---
name: smartlead-campaign-upload-public
description: Upload a stage4_passed.csv of leads + cold-email-generator markdown output to Smartlead as a DRAFT campaign. Handles copy parsing, column mapping, inbox selection, A/B variant assembly, and batch lead upload. ALWAYS creates in DRAFT — review in Smartlead UI and hit Start manually. Use after /cold-email-generator + /spam-word-checker, just before the campaign goes live.
---

# Smartlead Campaign Upload

Takes `/cold-email-generator` markdown output and a `output/niches/<slug>/stage4_passed.csv` and creates a DRAFT campaign in Smartlead. You review the result in the Smartlead UI and press Start manually.

**This skill does NOT generate email copy.** Copy comes from `/cold-email-generator`. This skill converts that output into the format Smartlead expects and uploads it via API.

## Why DRAFT only

Cold email launches should never happen from a script. You hit Start in the Smartlead UI after reviewing:
- Subject lines + body previews
- Inbox assignments (correct tag? correct count?)
- Lead count and a few random lead rows
- Schedule (timezone + hours + throttle)

The script sets all of this up in DRAFT so the review is trivial — verify and click Start.

## Inputs

### `/cold-email-generator` markdown output

The full markdown block produced by `/cold-email-generator`. It must include:
- 4 Email 1 variants (each with a `**Subject:**` line + fenced code block body)
- 2 Email 2 variants
- 2 Email 3 variants

Smartlead supports a maximum of **3 variants per step (A/B/C)**. When the generator produces 4 Email 1 variants, ask the user to pick 3 before proceeding. The dropped variant can be tested in a future iteration.

### `stage4_passed.csv`

Location: `output/niches/<slug>/stage4_passed.csv`

This file is the output of the Stage 4 email waterfall. Its columns are:

| stage4 column | Smartlead field | Notes |
|---|---|---|
| `first_name` | `first_name` | Required |
| `last_name` | `last_name` | Required |
| `email` | `email` | Required — verified by MV |
| `company_name` | `company_name` | Required |
| `domain` | `company_domain` | Rename on upload |
| `title_clean` | `title` | Rename on upload |
| `linkedin_url` | `linkedin_url` | Optional custom field |
| `website` | *(skip)* | Redundant with domain |
| `industry` | *(skip)* | Not in script ALLOWED_COLS — drop before upload |
| `company_size` | *(skip)* | Not in script ALLOWED_COLS — drop before upload |
| `niche` | *(skip)* | Internal only |
| `vendor_used` | *(skip)* | Internal only |
| `mv_status` | *(skip)* | Internal only |
| `lead_id` | *(skip)* | Internal only |

The upload script maps `domain → company_domain` and `title_clean → title` automatically. All `*(skip)*` columns are dropped before upload.

## Step-by-step workflow

### Step 1: Collect inputs

Ask the user to paste:
1. The full `/cold-email-generator` markdown output (or the path to a saved `.md` file)
2. The niche slug to confirm the CSV path (e.g., `b2b-saas-us-11-200`)

### Step 2: Parse the email sequence

Extract the following from the markdown:

**Step 1 variants** (pick 3 of 4 if all four are present):
- For each variant: label (A/B/C), subject line, body text

**Step 2 variants** (A and B):
- Subject: empty string (threads as reply) unless the variant has an explicit subject
- Body text

**Step 3 variants** (A and B → pick one for the upload, or both if running A/B):
- Subject and body

Clean the body text from the fenced code blocks — strip the triple backticks. Convert paragraph breaks to `<br><br>` (Smartlead runs in HTML mode; bare newlines are ignored). Single line breaks within a paragraph also become `<br>`.

### Step 3: Confirm campaign settings

Ask the user to confirm or override these defaults:

```
Campaign name:           [niche name] — [YYYY-MM-DD]
Timezone:                America/Chicago
Send days:               Mon–Fri
Send hours:              09:00–18:00
Min time between:        20 min
Max leads/day/inbox:     30
Inbox tag:               active
Inbox count:             10
AI ESP matching:         on
Follow-up percentage:    50%
Unsubscribe text:        unsubscribe
Company-level auto-pause: on
AI categorization:       Smartlead AI on (Interested, Do Not Contact, Information Request, Out Of Office, Wrong Person)
High bounce protection:  5%
```

### Timezone — why Central, and what it costs

Smartlead's `POST /campaigns/{id}/schedule` takes a **single scalar `timezone` per
campaign**. There is no per-recipient timezone resolution available at any price. The US
spans four zones, so one campaign-level timezone is always a compromise.

`America/Chicago` at 09:00–18:00 is the default because it lands the send window inside
business hours in all four:

| Zone | Local send window |
|---|---|
| ET | 10:00 – 19:00 |
| CT | 09:00 – 18:00 |
| MT | 08:00 – 17:00 |
| PT | 07:00 – 16:00 |

The cost is real: ET runs an hour late into the evening, and PT loses its whole late
afternoon. If a niche is heavily concentrated in one zone, override the timezone to match
that zone rather than accepting the compromise. If a list is genuinely national and the
send window matters, the only fix is **one campaign per zone cluster**, splitting the list
on state — more campaigns to manage, but each gets a true local window.

Any `variants.yaml` written before this default changed still carries the old timezone.
The schema default only applies to newly generated files — check existing ones.

When one person at a company replies, other leads from the same domain in that campaign are paused. Smartlead ignores public domains (gmail.com, outlook.com, etc.). This is enabled via `auto_pause_domain_leads_on_reply: true` in the upload script.

Smartlead AI reply categorization is enabled with `ai_categorisation_options: [1, 4, 5, 6, 7]`, matching the default categories: Interested, Do Not Contact, Information Request, Out Of Office, and Wrong Person.

High Bounce Rate Auto-Protection is enabled with `bounce_autopause_threshold: "5"`, so Smartlead pauses the campaign if bounces hit 5%. This setting must be applied before a campaign becomes ACTIVE/PAUSED.

### Step 4: Produce `variants.yaml`

Using the parsed emails and confirmed settings, write a `variants.yaml` file to:
```
output/niches/<slug>/campaigns/<campaign-slug>/variants.yaml
```

Follow this schema exactly:

```yaml
name: "<campaign name>"

schedule:
  timezone: America/Chicago
  days: [1, 2, 3, 4, 5]
  start_hour: "09:00"
  end_hour: "18:00"
  min_time_btw_emails: 10
  max_leads_per_day: 30

inbox_selection:
  tag: active
  count: 10

sequences:
  - step: 1
    delay_days: 0
    variants:
      - label: A
        subject: "subject text here"
        body: "Line one.<br><br>Line two.<br><br>Line three."
      - label: B
        subject: "subject text here"
        body: "Line one.<br><br>Line two."
      - label: C
        subject: "subject text here"
        body: "Line one.<br><br>Line two."

  - step: 2
    delay_days: 4
    variants:
      - label: A
        subject: ""
        body: "Line one.<br><br>Line two.<br><br>Line three."
      - label: B
        subject: ""
        body: "Line one.<br><br>Line two."

  - step: 3
    delay_days: 3
    variants:
      - label: A
        subject: ""
        body: "Line one.<br><br>Line two."
```

**CRITICAL — body format:** The upload script uses a minimal YAML parser that does **not** support `|` block scalars or `{}` flow mappings. All body values must be **single-line double-quoted strings**. Use `<br><br>` for paragraph breaks — Smartlead operates in HTML mode (`send_as_plain_text: false`), so bare `\n` newlines are collapsed as whitespace and will NOT create line breaks. Spintax `{option1|option2}` is safe inside a double-quoted string. Do not use multi-line `|` blocks.

**CRITICAL — variable names:** Smartlead's built-in personalization variables use **snake_case**, matching the lead field names. Always use `{{first_name}}` and `{{company_name}}` — never `{{firstName}}` or `{{companyName}}`. CamelCase variables are treated as custom fields and will not be auto-populated from standard lead data, causing the literal variable text to appear in sent emails.

**CRITICAL — liquid and spintax are pass-through:** Do not preprocess, escape, or resolve `{{#if}}...{{else}}...{{/if}}` blocks or `{option1|option2}` spintax before upload. Smartlead renders both per recipient at send time. This skill only preserves the syntax inside the `body` string.

Also copy `stage4_passed.csv` to the campaign folder, renaming columns during the copy:

```bash
python3 -c "
import csv, sys
renames = {'domain': 'company_domain', 'title_clean': 'title'}
skip = {'website','niche','vendor_used','mv_status','lead_id','industry','company_size'}
rows = list(csv.DictReader(open('output/niches/<slug>/stage4_passed.csv')))
fields = [renames.get(f,f) for f in rows[0].keys() if f not in skip]
w = csv.DictWriter(open('output/niches/<slug>/campaigns/<campaign-slug>/leads.csv','w'), fieldnames=fields)
w.writeheader()
for r in rows:
    w.writerow({renames.get(k,k):v for k,v in r.items() if k not in skip})
print(f'Written {len(rows)} leads')
"
```

### Step 5: Run the upload

```bash
export SMARTLEAD_API_KEY=<from .env>
# run from the skills repo root; lead/variant paths are relative to the engine root ($PIPELINE_ROOT, default ~/Desktop/project)
npx tsx skills/smartlead-campaign-upload-public/scripts/upload.ts \
  --leads=output/niches/<slug>/campaigns/<campaign-slug>/leads.csv \
  --variants=output/niches/<slug>/campaigns/<campaign-slug>/variants.yaml
```

Expected output:
```
✓ Campaign created: #12345678
✓ Sequence saved (3 steps, 3 variants on step 1)
✓ 10 inboxes attached (tag=active, LRU by daily_sent_count)
✓ 768 leads uploaded (8 batches)
✓ Schedule set (M-F 09:00-18:00 America/Chicago, 30/day/inbox)

Campaign is in DRAFT. Review + Start:
→ https://app.smartlead.ai/app/email-campaigns-v2/12345678
```

## Gotchas

- **Inbox tag fallback.** If no inboxes carry the `inbox_selection.tag`, the script falls back to all healthy inboxes (SMTP success, not warmup-blocked) sorted LRU. This means tagging is recommended but not required to unblock the upload.
- **`SMARTLEAD_API_KEY` must be in `.env`.** Add it before running.
- **Smartlead caps at 3 variants per step.** If the generator produced 4 Email 1 variants, ask the user to drop one before building the YAML.
- **Body text must be single-line double-quoted strings with `<br><br>` for paragraph breaks.** The script's YAML parser does not support `|` block scalars. Smartlead runs in HTML mode — `\n` is invisible whitespace, not a line break. See CRITICAL notes above.
- **Variable names must be snake_case.** Use `{{first_name}}` and `{{company_name}}`, not `{{firstName}}` / `{{companyName}}`. CamelCase variables won't be substituted and will appear literally in sent emails.
- **Liquid blocks must already be final.** If the copy has missing-field fallbacks or role/company-size branches, run `/smartlead-liquid-syntax` before building the YAML. This upload skill will not validate branch logic beyond preserving the text.
- **Spintax must already be final.** Run `/smartlead-spintax` before this step. The upload script passes `{option1|option2}` through to Smartlead unchanged.
- **Drop `industry` and `company_size` from leads.csv.** These columns are not in the script's ALLOWED_COLS and will cause an error if present.
- **Company-level auto-pause is on by default.** The upload script sets `auto_pause_domain_leads_on_reply: true`. When one person at a company replies, other leads from the same domain are paused. Public domains (gmail.com, outlook.com, etc.) are ignored by Smartlead.
- **AI categorization is on by default.** The upload script sets `ai_categorisation_options: [1, 4, 5, 6, 7]`. Confirm the categories in Smartlead UI if the account's category IDs ever change.
- **High bounce protection is 5% by default.** The upload script sets `bounce_autopause_threshold: "5"`. Smartlead does not allow this setting to be changed once a campaign is ACTIVE/PAUSED.
- **Email duplicates.** Smartlead deduplicates per campaign server-side. The stage4 waterfall also deduped — double protection.
- **Signatures must be set manually for Gmail OAuth inboxes.** The `/email-accounts/save` API endpoint requires full SMTP credentials and cannot update Gmail OAuth accounts. Set signatures in the Smartlead UI: Settings → Email Accounts → each inbox.

## What to do next

**Open the Smartlead URL printed at the end. Review the campaign. Hit Start when satisfied.**

After Start:
- Wait 21 days, then run `/positive-reply-scoring` on the campaign to measure.
- Every Monday: run `/email-deliverability-audit` (see `/cold-email-weekly-rhythm`).

## Related skills

- `/cold-email-generator` — produces the email copy this skill uploads
- `/cold-email-personalization` — produces custom CSV columns referenced by `{{custom_field}}` variables
- `/smartlead-liquid-syntax` — finalize Smartlead fallbacks and conditional branches before upload
- `/spam-word-checker` — run before this skill; copy must pass QA first
- `/smartlead-spintax` — optional post-QA step for deliverability variation; run before upload
- `/smartlead-inbox-manager` — required prep: inboxes must be tagged `active` before upload
- `/list-quality-scorecard` — run on `stage3_passed.csv` before Stage 4; QA should already be done
- `/positive-reply-scoring` — run 21 days post-launch to measure
- `/cold-email-weekly-rhythm` — operational cadence after launch

## Files

- `scripts/upload.ts` — the upload script (unchanged from public version)
- `references/variants-schema.yaml` — blank schema reference
- `references/leads-csv-schema.md` — original column spec (superseded by stage4 column table above for this project)
