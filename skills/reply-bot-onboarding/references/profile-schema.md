# Reply Bot Profile Schema

This is the contract for client-specific reply-bot onboarding.

Canonical path:

```text
~/cold-email-ai-skills/profiles/<client-slug>/reply-bot/
```

## Files

```text
reply-bot/
  offer.md
  icp.md
  voice.md
  config.json
  meta.json
```

## `offer.md`

```markdown
# Offer

## What they sell

<one or two sentences>

## Pricing posture

<whether to state price, give ballpark, say depends, or escalate>

## Proof that can be cited

<public-safe names, numbers, results, or "No proof provided yet.">

## Common objections

- Objection: <objection>
  Answer: <how the client answers it>
```

## `icp.md`

```markdown
# ICP

## Best-fit prospects

<titles, company type, size, geography if relevant>

## Segments to handle differently

<segments or "None provided.">

## Hard disqualifiers

- <who should not be booked>
```

## `voice.md`

With samples:

~~~markdown
# Voice

## Source

Derived from real sent replies or emails supplied during onboarding.

## Voice guide

<plain prose guide>

## Do

- <specific behavior to copy>

## Don't

- <specific behavior to avoid>

## Verbatim examples

### Example 1

```text
<raw pasted example, unchanged>
```
~~~

Without samples:

```markdown
# Voice

## Source

Questionnaire-derived. No real sent samples were available during onboarding.

## Questionnaire-derived voice guide

<plain prose guide>

## Do

- <specific behavior to copy>

## Don't

- <specific behavior to avoid>

## Upgrade note

This voice guide was derived from a questionnaire, not real sent samples. Replace or supplement it with 3 to 5 real prospect replies as soon as possible.
```

Do not normalize spelling, punctuation, line breaks, greetings, sign-offs, or signature blocks in raw examples.

## `config.json`

```json
{
  "booking": {
    "provider": "calendly",
    "link": "https://...",
    "meeting_length_mins": 30,
    "availability_rules": "weekdays only, no Mondays, mornings EST"
  },
  "escalation": {
    "approver_channel": "slack",
    "approver_target": "#client-acme-replies",
    "auto_send_allowed": ["positive_interested_scheduling_only"],
    "always_escalate": ["pricing", "objections", "custom_questions", "anything_below_confidence"]
  },
  "classification": {
    "schema_source": "positive-reply-scoring skill (11-label schema)",
    "confidence_threshold": 0.7
  }
}
```

Allowed `booking.provider`: `calendly`, `cal.com`.

Allowed `escalation.approver_channel`: `slack`, `email`, `telegram`, `github_issue`.

For new clients, default `auto_send_allowed` to `[]` unless the client explicitly allows high-confidence simple scheduling.

Do not redefine reply labels. `classification.schema_source` must be `positive-reply-scoring skill (11-label schema)`.

## `meta.json`

```json
{
  "client_slug": "acme",
  "display_name": "Acme Co",
  "created_at": "2026-06-29T16:34:00Z",
  "onboarded_by": "agency",
  "status": "draft | ready",
  "voice_source": "samples | questionnaire"
}
```

`status` starts as `draft` and becomes `ready` only after the user confirms the final profile summary.

`voice_source` is `questionnaire` when the client could not provide real sent samples.

## Validation

- All five required files exist.
- `config.json` is valid JSON.
- `config.json` has only `booking`, `escalation`, and `classification` top-level keys.
- Booking provider and approver channel use allowed values.
- `classification.schema_source` is `positive-reply-scoring skill (11-label schema)`.
- `classification.confidence_threshold` is numeric.
- `voice.md` contains verbatim examples when `meta.json.voice_source` is `samples`.
- `voice.md` includes an upgrade note when `meta.json.voice_source` is `questionnaire`.
- `meta.json.status` is `ready` only after confirmation.
