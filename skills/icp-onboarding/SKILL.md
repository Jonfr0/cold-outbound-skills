---
name: icp-onboarding
description: Conversational intake for cold email campaigns. Interviews the user about their business, ICP (Ideal Customer Profile), offer, lead magnets, and hard vs soft filters. Outputs a structured `client-profile.yaml` that downstream skills consume. Use at the very start of a new campaign or when onboarding a new client. Triggers on "onboard me", "set up my ICP", "new client", "new business intake", "help me define my ICP".
---

# ICP Onboarding

Conversational intake. The user arrives with a business; this skill produces a `client-profile.yaml` that downstream skills (list building, campaign strategy, copy) consume. Without it, downstream skills guess at targeting and write generic copy.

## Why this exists

Most cold email fails because the sender didn't define the ICP tightly enough. "B2B SaaS founders" is not an ICP. "Founders and CEOs at B2B SaaS companies with 11–200 employees" is — you can take that into any list-building tool and get a list.

This skill forces that precision up front. It also separates **hard filters** (must match) from **soft preferences** (nice-to-have), because the #1 mistake beginners make is treating every ICP criterion as required — ending up with a list of 200 leads instead of 5,000.

## Inputs

Either:
- **Website URL** of the business (skill will fetch + infer a lot)
- **Plain description** ("I sell X to Y") if no website

## Outputs

A single file:

```
~/cold-email-ai-skills/profiles/<client-slug>/client-profile.yaml
```

Use `client-slug` as the stable folder-safe identifier for the client account. Do not create a second slug for the same account.

## Steps

### 1. Ask for the website URL FIRST (required)

Before any interview questions, ask:

> "What's the website of the business you're running cold email for?"

If the user provides a URL, fetch it using the WebFetch tool and immediately produce a one-paragraph summary:

> "Based on your website, here's what I understand about your business:
>
> **<Company name>** sells <product/service in one sentence> to <who they sell to, based on case studies + homepage>. Their core value proposition appears to be <summary>. Notable social proof: <logos, metrics, awards>. Pricing signal: <free tier / self-serve / enterprise / unclear>.
>
> **Proposed ICP starting point:** <titles + industries + size inferred from case studies>.
>
> Does that sound right? Any corrections before I start the interview?"

This summary is NOT the final ICP — it's the anchor. The user's corrections here save 5+ minutes in the interview.

If the user has no website:
> "OK, no website. Give me a two-sentence description of what you sell and to whom. I'll use that as the anchor for the rest of the interview."

### 2. Interview the user (using scraped context)

Ask these questions in order. Do NOT batch them — wait for each answer before asking the next. Use the fetched content to PRE-FILL proposed answers where possible, and ask the user to confirm or correct.

1. **What do you sell in one sentence?** *Pre-fill:* "Based on your site, you sell `<X>`. Confirm or correct?"
2. **Who is your single best customer — name them.** (Helps anchor everything else. If they hesitate, ask for the last 3 customers by revenue or fit. If case studies on the website name customers, propose those.)
3. **What job title buys this?** (Push back if they say "CEO" for anything >50 employees — probably not true. Expect titles like: Founder, CEO, CTO, VP Sales, Head of Marketing, Director of Operations, CFO.)
4. **Headcount range — hard minimum and hard maximum?** (E.g., 11–200. Not "SMB" — actual numbers.)
5. **Industries — in or out?** (Use common B2B categories. Mark IN or OUT — no fuzzy.)
6. **Geography — which countries or regions?** Be specific. "Europe" and "North America" are not answers — name the countries. This decides which compliance regime applies, so it is not a soft preference: US → CAN-SPAM via `/outbound-compliance-check`; EU/EEA → GDPR via `/gdpr-compliance-check`; Canada, UK, and Australia are currently **not sendable** by this pipeline (see `skills/outbound-compliance-check/references/regime-matrix.md`). If the answer is anything other than US-only, flag it now rather than at upload time.
7. **Any triggers that matter?** (Recent fundraise, new hires in a role, tech on website, recent product launch.)
8. **Any disqualifiers?** (Competitors, existing customers, partners — domains to exclude.)
9. **Your offer / hook — what are you asking them to do?** (E.g., "book a 15-min call", "try our free audit", "reply with a Y and I'll send details".)
10. **Lead magnet — what can you legally give away for free?** (If they don't have one, invoke `/lead-magnet-brainstorm` skill.)
11. **Tone — casual or formal? Peer-to-peer or vendor-to-buyer?**
12. **Banned words / legal constraints** (Any industries that restrict language, e.g., healthcare, finance, crypto.)

### 3. Split hard vs soft

For each criterion, explicitly ask: **"If you find someone who matches everything except this, do you reach out anyway — yes or no?"**
- YES → soft preference (log it for personalization, don't filter on it)
- NO → hard filter (must match)

Common answers:
- Job title: usually HARD
- Industry: usually HARD (if targeting a vertical)
- Headcount: usually SOFT on the edges (one person above the cap is often fine)
- Trigger (funded, hired, etc.): ALMOST ALWAYS SOFT — it's a personalization signal, not a filter

### 4. Write `client-profile.yaml`

Use this schema. It is intentionally tool-agnostic — no list-building tool syntax, no platform-specific enums. Downstream skills (list builder, campaign strategy) translate this into their own filter formats.

```yaml
business:
  name: <business name>
  website: <url>
  one_liner: <what they sell>
  tone: <casual|formal|peer-to-peer>

offer:
  primary_cta: <what you ask the lead to do>
  lead_magnet: <free thing you can give>
  value_prop: <why they should care, one sentence>

icp_hard_filters:
  job_titles:
    - <plain title — include synonyms and language variants>
    - <synonym>
  seniority_levels:
    - <plain description: e.g., "founder", "c-suite", "director-level", "VP-level">
  departments:
    - <plain department name: e.g., sales, marketing, operations, finance>
  industries_in:
    - <industry name in plain language>
  industries_out:
    - <industry name in plain language>
  headcount_min: <int>
  headcount_max: <int>
  countries:
    - <country name>
  excluded_domains:
    - <competitor.com>
    - <existing-customer.com>

icp_soft_preferences:
  triggers:
    - <e.g., recent_fundraise, new_hire_in_role, tech_installed: <tech>>
  personas_to_prioritize:
    - <e.g., "founder over VP at companies under 50 headcount">

legal:
  banned_words: []
  regulated_industry: false

created_at: <YYYY-MM-DD>
```

### 5. Save + confirm

Save to:

```
~/cold-email-ai-skills/profiles/<client-slug>/client-profile.yaml
```

Print the yaml back to the user and ask "look right?" before ending the conversation.

## Common gotchas

- **Don't accept "SMBs" as an answer.** Ask for headcount numbers.
- **"Our ICP is anyone who needs X"** = they don't have an ICP. Push for a named-customer example.
- **Titles: always include synonyms and language variants.** One title string will miss a large portion of matches. If the market is multilingual, include both languages.
- **Triggers are NEVER hard filters.** If you make "must have raised in last 6 months" a hard filter, the list shrinks dramatically. Flag triggers as soft preferences for personalization, not list gating.
- **Don't assume geography.** Ask explicitly. Don't fill in a default country based on the project context — let the user confirm.
- **Seniority levels: write in plain language**, not in any tool's enum format. The downstream list-building skill handles the translation. "VP-level and above" is a valid entry; a tool-specific API value is not.

## What to do next

With `client-profile.yaml` confirmed, run `/ai-ark-list-builder` — it reads the ICP hard filters and builds the search recipe in AI ARK. From there the list flows into `input/` and through the pipeline.

Before launching the campaign, run `/reply-bot-onboarding` for the same `client-slug`. It reuses this `client-profile.yaml` for offer and ICP context, then captures the reply-specific pieces this skill does not cover: voice samples, booking link, approval route, and escalation rules.

## Related skills

- `/outbound-viability-check` — should be run before this skill (Step 0 gate)
- `/ai-ark-list-builder` — reads `client-profile.yaml` and builds the AI ARK search recipe
- `/campaign-strategy` — also reads `client-profile.yaml` for targeting and offer context
- `/lead-magnet-brainstorm` — invoke if the user can't name a lead magnet in question 10
- `/reply-bot-onboarding` — run before launch to configure reply handling for the same `client-slug`
