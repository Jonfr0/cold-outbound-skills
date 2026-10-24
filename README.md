# Cold Outbound Skills

A practical Agent Skills library for running B2B cold outbound with AI assistance.

These skills are operational playbooks for agents in Claude Code or Cursor. They cover the full pipeline: market viability → list building → ICP gating → copy → compliance → Smartlead launch → measurement. Built around a US-market cold outbound agency workflow; most skills are reusable by any B2B operator who wants a structured, quality-gated process.

They are not a magic send button. A human reviews strategy, copy, compliance, and Smartlead campaign drafts before anything goes live. Campaigns are always created as DRAFT.

## Stack

| Layer | Tool |
|---|---|
| List source | AI ARK (via MCP) |
| Scraping / fetching | Apify, WebFetch, engine fetch scripts |
| ICP gate scoring | OpenAI Batch (`gpt-5-nano`) |
| Email verification | MillionVerifier (primary) |
| Email-finder fallbacks | Findymail / FullEnrich / LeadMagic / Dropcontact — optional engine steps, skipped when the API key is absent |
| Copy & classification | Anthropic Claude |
| Sending | Smartlead (only) |
| Domains | Dynadot (registrar) + Cloudflare (DNS host) |
| Inboxes | Premium Inboxes, Google Workspace only |
| State / runtime | Supabase, Hermes (VPS agent runtime) |

Domains are bought by hand on Dynadot with DNS on Cloudflare, and inboxes are bought by hand from Premium Inboxes (Google only). `/premium-inboxes-domain-setup` walks through each purchase and verifies it, and never buys anything itself. Other skills keep provider-neutral wording (check your provider's DKIM selector, SPF include, etc.).

## Two roots (read this first)

Skills reference exactly two filesystem roots:

1. **Client root** — `~/cold-email-ai-skills/profiles/<client-slug>/` — all client-level artifacts (`client-profile.yaml`, `campaign-plan.md`, `reply-bot/`, `scores/`, `experiments/`, `compliance/`, `retrospectives/`). Created on first use. One slug per client, never two.
2. **Engine root** — `$PIPELINE_ROOT` (defaults to `~/Desktop/project/` on the operator Mac; set the env var on any VPS/worker checkout) — the pipeline workspace holding the stage scripts (`stage1_merge.py` … `stage4_waterfall.py`, `enrich_personalization.py`), `input/`, `output/niches/<slug>/`, `prompts/`, and niche-level outputs under `profiles/niches/<slug>/`. Skills that invoke scripts declare this root in an "Engine root" note and run commands from that directory.

If a path in a skill starts with `output/`, `prompts/`, `input/`, or `profiles/niches/`, it is relative to the engine root.

## API keys

Set in the engine root `.env` (Python stages) or exported in the shell (TypeScript scripts):

| Env var | Service | Used by |
|---|---|---|
| `SMARTLEAD_API_KEY` | Smartlead | all smartlead-* skills, deliverability skills, positive-reply-scoring |
| `OPENAI_API_KEY` | OpenAI Batch | icp-prompt-builder, stage2 gate |
| `ANTHROPIC_API_KEY` | Claude | cold-email-personalization (batch mode) |
| `MILLIONVERIFIER_API_KEY` | MillionVerifier | outbound-list-waterfall stage 4 |
| `FINDYMAIL_API_KEY`, `FULLENRICH_API_KEY`, `LEADMAGIC_API_KEY`, `DROPCONTACT_API_KEY` | optional finder fallbacks | stage4_waterfall.py (steps auto-skip if unset) |
| `SENDER_FIRST_NAME/LAST_NAME/TITLE/COMPANY_NAME/PHYSICAL_ADDRESS` | signatures | smartlead-inbox-manager set-signatures.ts |
| `DYNADOT_API_KEY`, `DYNADOT_API_SECRET` | Dynadot | premium-inboxes-domain-setup |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | Cloudflare | premium-inboxes-domain-setup |
| `PREMIUM_INBOXES_API_TOKEN`, `PREMIUM_INBOXES_WORKSPACE_ID` | Premium Inboxes | premium-inboxes-domain-setup |
| `PIPELINE_ROOT` | engine workspace location | all script-invoking skills (default `~/Desktop/project`) |

AI ARK is accessed through its MCP server, not an env var.

## Pipeline (14 stages)

```mermaid
flowchart LR
  viability[1 outbound-viability-check]
  intake[2 icp-onboarding]
  listBuild[3 ai-ark-list-builder]
  waterfall[4 outbound-list-waterfall]
  gate[5 icp-prompt-builder]
  qa[6 list-quality-scorecard]
  strategy[7 campaign-strategy]
  copy[8 cold-email-generator]
  personalize[9 cold-email-personalization]
  spam[10 spam-word-checker]
  compliance[11 outbound-compliance-check]
  replyBot[12 reply-bot-onboarding]
  send[13 smartlead-campaign-upload-public]
  measure[14 positive-reply-scoring]

  viability --> intake --> listBuild --> waterfall --> gate --> qa --> strategy --> copy --> personalize --> spam --> compliance --> replyBot --> send --> measure
```

Each stage is owned by exactly one skill. Helpers attach to a stage; ops skills run on a cadence.

## Which skill do I use when?

- **New client or niche, starting from zero** → `/cold-email-kickoff` (runs stages 1, 2, 7 + lead magnets, writes `campaign-plan.md`)
- **"Is this niche/client worth it?"** → `/outbound-viability-check`
- **"Build me a list"** → `/ai-ark-list-builder`, then `/outbound-list-waterfall` for the full pipeline
- **"Is this list good enough to send?"** → `/list-quality-scorecard`
- **"Write the emails"** → `/cold-email-generator` (spam + compliance checks run after, automatically per their triggers)
- **"Upload the campaign"** → `/smartlead-campaign-upload-public` (always DRAFT)
- **"Is the campaign working?"** → `/positive-reply-scoring`
- **"Something broke / spam / bounces"** → `/deliverability-incident-response`; scheduled health checks → `/email-deliverability-audit`
- **"Buy domains / set up inboxes / refill the insurance pool"** → `/premium-inboxes-domain-setup` (Dynadot → Cloudflare → Premium Inboxes; you buy by hand, the skill verifies)
- **"Is my domain blacklisted / why am I on SURBL / check domain reputation"** → `/domain-guardian` (free DNS/RBL + auth check, pre-launch and incident)
- **"What should I do this week?"** → `/cold-email-weekly-rhythm`

## Skill catalog

| Stage | Skill | Purpose |
|---|---|---|
| 0 | `/cold-email-kickoff` | Entry-point orchestrator: viability → intake → lead magnets → strategy → consolidated campaign-plan.md. |
| 1 | `/outbound-viability-check` | Go/no-go verdict on a market, client, or niche before any list work. |
| 2 | `/icp-onboarding` | Client, ICP, offer, and filter intake → `client-profile.yaml`. |
| 3 | `/ai-ark-list-builder` | AI ARK search/filter recipes for the company and people list. |
| 4 | `/outbound-list-waterfall` | Pipeline orchestrator: list build → website/MX filter → ICP gate → person qualification → email waterfall → QA (engine root scripts). |
| 5 | `/icp-prompt-builder` | Tune the Stage 2 ICP gate prompt against website evidence; OpenAI Batch scoring. |
| 6 | `/list-quality-scorecard` | Letter-grade a lead list pre-enrichment and pre-send. |
| 7 | `/campaign-strategy` | Interview-first campaign angle selection, executable-data rule enforced. |
| 7h | `/lead-magnet-brainstorm` | Helper: permission-based hooks and lead magnets when the offer lacks a CTA. |
| 8 | `/cold-email-generator` | Concise, permission-based sequences from proven frameworks. |
| 9 | `/cold-email-personalization` | Per-lead fields (observations, situation lines) via Claude batch or sub-agents. |
| 10 | `/spam-word-checker` | Always-on banned-word and deliverability guardrails for all copy. |
| 10h | `/smartlead-spintax` | Helper: deliverability spintax after copy is approved. |
| 10h | `/smartlead-liquid-syntax` | Helper: conditional logic and fallbacks for missing fields. |
| 11 | `/outbound-compliance-check` | **Default gate.** US/CAN-SPAM screen: market gate, list provenance, postal address, opt-out mechanics. Blocks CA/UK/AU. |
| 11-EU | `/gdpr-compliance-check` | Optional EU branch: GDPR legitimate interest, LSSI-CE, AI Act disclosure, LIA on file. Only for EU/EEA campaigns. |
| 12 | `/reply-bot-onboarding` | Client reply profile, booking link, voice, escalation rules before launch. |
| 13 | `/smartlead-campaign-upload-public` | Copy + verified CSV → Smartlead DRAFT campaign (auto-pause, reply AI, bounce protection preconfigured). |
| 14 | `/positive-reply-scoring` | Classify replies, compute positive reply rate (the north-star metric). |
| Ops | `/smartlead-api` | Endpoint reference (not user-invocable). |
| Ops | `/premium-inboxes-domain-setup` | Walk through buying domains on Dynadot and Google inboxes from Premium Inboxes by hand, move DNS to Cloudflare, verify each step. Never buys anything. |
| Ops | `/smartlead-inbox-manager` | Warmup, signatures, active/insurance tags, inbox health. |
| Ops | `/email-deliverability-audit` | Auth + inbox health + performance audit; weekly/monthly. |
| Ops | `/deliverability-incident-response` | Triage decision trees when deliverability breaks. |
| Ops | `/deliverability-test-public` | Reply/bounce comparison by inbox type. |
| Ops | `/domain-guardian` | Free DNS/RBL blacklist + SPF/DKIM/DMARC check for sending and link domains; burn-prevention limits; cuts through blacklist noise (UCEPROTECT ISP-range). Pre-launch and blacklist incidents. |
| Ops | `/experiment-design` | Single-variable tests once baseline data exists. |
| Ops | `/cold-email-weekly-rhythm` | The Monday/Wednesday/Friday operating cadence. |
| Writing | `/deslop` | Remove AI writing patterns from long-form prose (not for the 50-word emails themselves). |

## Shared thresholds (single source of truth)

- **Reply rate:** ≥1% after 200 sends (the 1% rule).
- **Bounce rate:** <2% healthy · 2–5% investigate · >5% stop/pause (Smartlead auto-pause fires at 5%).
- **Spam placement:** ≥90% green · 80–90% acceptable, monitor · 70–80% investigate · <70% red, stop.
- **Warmup:** 2 weeks minimum before a new inbox sends cold volume.

If a skill states a different number, the skill is wrong — fix it against this table.

## Repository layout

```text
cold-outbound-skills/
|-- README.md
|-- scripts/verify-repo.sh     # consistency lint (run after editing skills)
`-- skills/
    `-- <skill-name>/
        |-- SKILL.md
        |-- references/        # optional
        |-- scripts/           # optional
        `-- assets/            # optional
```

## Installation

```bash
cp -R skills/<skill-name> ~/.claude/skills/    # Claude Code
cp -R skills/<skill-name> ~/.cursor/skills/    # Cursor
```

Then invoke by name in chat: `/outbound-viability-check`, `/cold-email-generator`, …

## Compliance and safety

These skills are operational guidance, not legal advice. Neither compliance skill guarantees legal compliance; both are structured pre-send screens and documentation aids. Campaigns upload as DRAFT and a human presses Start. Always review data sources, unsubscribe mechanics, and local requirements before sending.

**Market scope.** This pipeline targets the **United States** and screens against **CAN-SPAM** via `/outbound-compliance-check`. Canada (CASL), the UK (PECR + UK GDPR), and Australia (Spam Act 2003) all require consent *before* the first message and are **not sendable** by this pipeline — do not assume a shared English language means a shared legal regime. EU/EEA campaigns route to `/gdpr-compliance-check` instead. See `skills/outbound-compliance-check/references/regime-matrix.md`.

## Contributing

A good skill is narrow, explicit, and usable by an agent without hidden context: one workflow per skill, explicit trigger phrases in the frontmatter description, concrete inputs/outputs, paths anchored to one of the two roots, and tool references that match the stack table above. Run `scripts/verify-repo.sh` before committing.
