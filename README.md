# Cold Outbound Skills

A practical Agent Skills library for running B2B cold outbound with AI assistance.

These skills are operational playbooks for agents in Cursor or Claude. They help an operator move from market viability, to list building, to ICP gating, to copy, compliance, Smartlead launch, and post-launch measurement.

The repo is built around a Spain-focused cold outbound agency workflow, but most skills are reusable by any B2B outbound operator who wants a structured, quality-gated process instead of ad hoc prompting.

## What these skills are for

Use these skills when you want an AI agent to follow a repeatable outbound process:

- Decide whether a niche or client is worth cold outbound before spending money on data.
- Build and QA lead lists with clear qualification gates.
- Write concise permission-based cold email copy.
- Add personalization, spintax, and Smartlead conditional logic without breaking templates.
- Check deliverability, GDPR/LSSI-CE hygiene, and campaign readiness before sending.
- Prepare reply handling before launch, upload campaigns to Smartlead as drafts, then measure replies and iterate.

They are not a magic send button. They assume a human operator reviews strategy, copy, compliance, and Smartlead campaign drafts before anything goes live.

## Repository layout

```text
cold-outbound-skills/
|-- README.md
`-- skills/
    `-- <skill-name>/
        |-- SKILL.md
        |-- references/        # optional
        |-- scripts/           # optional
        `-- assets/            # optional
```

Each folder under `skills/` is a standalone skill. The required file is `SKILL.md`; some skills include helper scripts or reference files.

## Profile routes

Use `client-slug` for every client-level output. A `client-slug` is the stable folder-safe identifier for one client account, for example `acme-revops`.

Canonical client root:

```text
~/cold-email-ai-skills/profiles/<client-slug>/
```

Client-level skills should write under that root:

```text
~/cold-email-ai-skills/profiles/<client-slug>/client-profile.yaml
~/cold-email-ai-skills/profiles/<client-slug>/reply-bot/
~/cold-email-ai-skills/profiles/<client-slug>/scores/
~/cold-email-ai-skills/profiles/<client-slug>/experiments/
~/cold-email-ai-skills/profiles/<client-slug>/compliance/
```

Use `client-slug` only for client work. Do not create a second slug for the same account.

## Installation

Copy the skill folders you want into your local skills directory.

For Claude-style skills:

```bash
cp -R skills/<skill-name> ~/.claude/skills/
```

For Cursor Agent Skills:

```bash
cp -R skills/<skill-name> ~/.cursor/skills/
```

Then invoke a skill by name in chat, for example:

```text
/outbound-viability-check
/cold-email-generator
/smartlead-campaign-upload-public
```

## Pipeline

```mermaid
flowchart LR
  viability[outbound-viability-check]
  intake[icp-onboarding]
  listBuild[ai-ark-list-builder]
  waterfall[outbound-list-waterfall]
  gate[icp-prompt-builder]
  qa[list-quality-scorecard]
  strategy[campaign-strategy]
  copy[cold-email-generator]
  personalize[cold-email-personalization]
  spam[spam-word-checker]
  compliance[gdpr-compliance-check]
  replyBot[reply-bot-onboarding]
  send[smartlead-campaign-upload-public]
  measure[positive-reply-scoring]

  viability --> intake --> listBuild --> waterfall --> gate --> qa --> strategy --> copy --> personalize --> spam --> compliance --> replyBot --> send --> measure
```

## Skill catalog

| Step | Skill | Purpose |
|---|---|---|
| 0 | `/outbound-viability-check` | Decide whether a market, client, or niche is viable for cold outbound before list work begins. |
| 1 | `/icp-onboarding` | Collect the client, ICP, offer, and filter details needed before sourcing leads. |
| 2 | `/ai-ark-list-builder` | Build AI ARK search and filter recipes for exporting the right company and people list. |
| 3 | `/outbound-list-waterfall` | Operate the full list pipeline from viability through website checks, ICP gating, enrichment, and QA. |
| 4 | `/icp-prompt-builder` | Tune Stage 2 ICP prompts against website evidence and OpenAI Batch scoring. |
| 5 | `/list-quality-scorecard` | Grade lead lists before enrichment and before sending. |
| 6 | `/campaign-strategy` | Choose a practical outbound angle and campaign offer from the qualified list. |
| 7 | `/lead-magnet-brainstorm` | Create useful permission-based hooks and reply-worthy lead magnets. |
| 8 | `/cold-email-generator` | Write concise B2B cold email sequences from the campaign strategy and lead list. |
| 9 | `/cold-email-personalization` | Generate per-lead personalization fields such as website observations and situation lines. |
| 10 | `/spam-word-checker` | Review copy for spam triggers, risky claims, and deliverability problems. |
| 11 | `/gdpr-compliance-check` | Screen Spain/EU campaigns for GDPR legitimate interest and LSSI-CE hygiene. |
| 12 | `/smartlead-spintax` | Add Smartlead spintax variation while preserving meaning and grammar. |
| 13 | `/smartlead-liquid-syntax` | Add Smartlead conditional logic and fallbacks with Liquid-style if/else blocks. |
| 14 | `/reply-bot-onboarding` | Capture the client-specific reply profile, booking link, voice, and escalation rules before launch. |
| 15 | `/smartlead-campaign-upload-public` | Create a Smartlead DRAFT campaign from approved copy and a verified lead CSV. |
| 16 | `/smartlead-api` | Reference Smartlead API endpoints, payloads, and rate-limit patterns. |
| 17 | `/smartlead-inbox-manager` | Manage Smartlead inbox warmup, tags, signatures, and health checks. |
| 18 | `/positive-reply-scoring` | Classify replies and calculate positive reply rate after campaigns go live. |
| 19 | `/experiment-design` | Design single-variable cold email tests once baseline campaign data exists. |
| 20 | `/cold-email-weekly-rhythm` | Run the ongoing weekly operating cadence for cold email programs. |
| Ops | `/email-deliverability-audit` | Audit authentication, inbox health, and performance risks. |
| Ops | `/deliverability-incident-response` | Triage spam placement, bounce spikes, blacklists, and warmup failures. |
| Ops | `/deliverability-test-public` | Compare deliverability by inbox type using Smartlead campaign data. |
| Writing | `/humanizer` | Make generated prose sound more natural and human-written. |
| Writing | `/deslop` | Remove predictable AI writing patterns from marketing copy and docs. |

## Stack assumptions

The core workflow assumes:

- List building starts in AI ARK.
- Qualified list files move through local CSV and Python-script stages.
- Website evidence is used for ICP gating.
- Smartlead is the sending platform.
- OpenAI Batch may be used for large-scale ICP scoring.
- Reply handling is configured before launch so positive replies are not improvised after the campaign is live.
- Humans review campaign drafts before launch.

Some skills are Smartlead-specific. Others, such as viability checks, copy generation, list QA, lead magnets, and experiment design, can be adapted to other sending tools.

## Included skills

This repo currently includes the selected cold outbound skills from the local operator library:

- `/outbound-viability-check`
- `/outbound-list-waterfall`
- `/icp-onboarding`
- `/ai-ark-list-builder`
- `/icp-prompt-builder`
- `/list-quality-scorecard`
- `/campaign-strategy`
- `/lead-magnet-brainstorm`
- `/cold-email-generator`
- `/cold-email-personalization`
- `/spam-word-checker`
- `/gdpr-compliance-check`
- `/smartlead-spintax`
- `/smartlead-liquid-syntax`
- `/reply-bot-onboarding`
- `/smartlead-campaign-upload-public`
- `/smartlead-api`
- `/smartlead-inbox-manager`
- `/positive-reply-scoring`
- `/experiment-design`
- `/cold-email-weekly-rhythm`
- `/email-deliverability-audit`
- `/deliverability-incident-response`
- `/deliverability-test-public`
- `/humanizer`
- `/deslop`

## Compliance and safety

These skills are operational guidance, not legal advice. The GDPR/LSSI-CE skill is a structured pre-send screen and documentation aid; it does not guarantee legal compliance. Always review campaigns, data sources, unsubscribe mechanics, and local requirements before sending.

## Contributing

A good skill should be narrow, explicit, and usable by an agent without relying on hidden context. Prefer one workflow per skill, clear trigger conditions, concrete inputs/outputs, and examples that match real operator usage.
