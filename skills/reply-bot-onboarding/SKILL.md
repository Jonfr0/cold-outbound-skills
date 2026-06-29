---
name: reply-bot-onboarding
description: Interactive onboarding intake for standing up a personalized reply bot profile for a new client. Use this whenever the user says "onboard a new client", "set up a reply bot for Acme", "new client intake for the reply bot", "create a reply-bot profile", "configure approvals for replies", or asks for client-specific reply handling, even if they do not explicitly say "skill". This skill produces the profile consumed later by the shared reply-bot runtime.
---

# Reply Bot Onboarding

Run this once per client before launching a campaign, so replies have a clear owner, voice, booking path, and escalation policy before prospects start answering.

The output is:

```text
~/cold-email-ai-skills/profiles/<client-slug>/reply-bot/
```

This is a profile builder, not the reply bot runtime. Do not write follow-up cadence, objection copy, webhook wiring, or Smartlead automation here.

## First

Read `references/profile-schema.md`. It is the contract.

If `~/cold-email-ai-skills/profiles/<client-slug>/client-profile.yaml` exists from `/icp-onboarding`, read it and prefill offer/ICP details into `offer.md` and `icp.md`. Do not ask the user to repeat information that is already there. Confirm any reused details briefly.

If no profile exists, ask for the minimum offer and ICP details needed for reply handling.

## Workflow

### 1. Set up the folder

Ask for the client display name, `client-slug`, and who is doing the onboarding. Then scaffold:

```bash
python skills/reply-bot-onboarding/scripts/init-profile.py init \
  --display-name "Client Name" \
  --client-slug client-slug \
  --onboarded-by "Name or team"
```

If the folder already exists, stop and ask whether to update it. Never overwrite silently.

### 2. Capture only what the reply bot needs

Ask in short grouped passes:

- Offer: reuse `client-profile.yaml` where possible, then ask only for reply-specific gaps such as pricing posture, proof that may be cited, and top objections with how they answer them.
- ICP: reuse `client-profile.yaml` where possible, then ask only for reply-specific gaps such as who should be booked, segments that need different handling, and hard disqualifiers.
- Voice: 3 to 5 real sent replies or emails. If none exist, ask a short voice questionnaire and mark the voice as questionnaire-derived.
- Booking: Calendly or Cal.com link, meeting length, and availability rules.
- Escalation: approver channel, approver target, what may auto-send, and what always needs approval.

Write each section as you go.

### 3. Make voice concrete

The voice file is the most important file. It should include:

- A practical voice guide.
- Clear do/don't notes.
- Raw examples pasted verbatim.

Analyze rhythm, typical length, openers, closers, sign-off, punctuation, emoji/dash use, formality, and phrases the client repeats.

If there are no real samples, add the upgrade note from the schema and set `meta.json.voice_source` to `questionnaire`.

### 4. Keep bucket logic external

Do not redefine reply labels. `positive-reply-scoring` owns the 11-label schema. This skill only records client-specific actions such as:

- Auto-send high-confidence simple scheduling, if allowed.
- Escalate pricing, objections, custom questions, and anything below confidence.

Default to conservative approval rules when unsure.

### 5. Confirm and validate

Before marking ready, summarize:

- Offer and pricing posture.
- ICP and disqualifiers.
- Voice source and strongest voice cues.
- Booking link and meeting length.
- What may auto-send.
- What always escalates.

Ask: "Does this look right to use as the reply-bot profile for this client?"

Only after confirmation, set `meta.json.status` to `ready`, then validate:

```bash
python skills/reply-bot-onboarding/scripts/init-profile.py validate --profile-dir ~/cold-email-ai-skills/profiles/<client-slug>/reply-bot
```
