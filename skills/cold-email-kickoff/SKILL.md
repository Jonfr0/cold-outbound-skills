---
name: cold-email-kickoff
description: Single "start here" orchestrator for a new client, niche, or first campaign. Asks infrastructure-status questions first, then runs /outbound-viability-check → /icp-onboarding → /lead-magnet-brainstorm (if the offer lacks a hook) → /campaign-strategy in sequence, producing a consolidated campaign-plan.md. Ends with a next-step menu branched on whether Smartlead inboxes are ready. Use as the very first invocation for any new client or niche, or when someone asks "where do I start", "kick off a campaign", "new client from zero", "set up cold email for X".
---

# Cold Email Kickoff

One entry point instead of 25 skills to choose from. This skill does no strategy work itself — it sequences the four planning skills, carries context between them, and writes one consolidated plan.

**Scope:** planning only. It never builds lists, writes copy, or touches Smartlead. It ends by telling you exactly which skill to run next.

---

## Step 1: Infrastructure status (ask before anything else)

Ask these four questions up front — the answers change the closing menu, not the planning sequence:

1. **Sending infra:** Do you have Smartlead inboxes warmed and tagged `active`? (yes / warming / none)
2. **List source:** AI ARK access confirmed? (the pipeline assumes it)
3. **Subject:** Is this for a client or your own niche? → determines `client-slug` vs niche slug and where outputs go.
4. **Prior work:** Does `~/cold-email-ai-skills/profiles/<client-slug>/client-profile.yaml` or a viability verdict already exist? If yes, skip the corresponding step below instead of re-running it.

---

## Step 2: Run the planning sequence

Run each skill in order. Pass forward what the previous step produced. Do not re-ask questions a previous step already answered.

| # | Skill | Gate |
|---|---|---|
| 1 | `/outbound-viability-check` | Verdict must be `go` or `go_with_constraints`. On `no_outbound` or `pivot_offer`: stop here, report why, do not continue. |
| 2 | `/icp-onboarding` | Produces `client-profile.yaml`. |
| 3 | `/lead-magnet-brainstorm` | Only if step 2 flagged a missing lead magnet / vague CTA. Otherwise skip. |
| 4 | `/campaign-strategy` | Produces the recommended campaign angle. |

---

## Step 3: Write the consolidated plan

Merge the four outputs into one file:

```
~/cold-email-ai-skills/profiles/<client-slug>/campaign-plan.md   # client work
~/Desktop/project/profiles/niches/<slug>/campaign-plan.md        # own niche (engine workspace)
```

Structure:

```markdown
# Campaign Plan — <client or niche>  (<date>)

## Viability verdict
<verdict + the one binding constraint, if any>

## ICP summary
<3-5 lines from client-profile.yaml: who, titles, size, geo, hard filters>

## Offer & lead magnet
<the confirmed CTA/hook, or the chosen lead-magnet idea>

## Recommended campaign
<the single recommended angle from /campaign-strategy + why>

## Next actions
<the branched menu from Step 4, with the chosen branch marked>
```

---

## Step 4: Closing menu (branched on infra)

**If inboxes are warm and tagged `active`:**

1. `/ai-ark-list-builder` — build the search recipe for this ICP
2. `/outbound-list-waterfall` — run the niche through the pipeline (engine root: `~/Desktop/project/`)
3. `/cold-email-generator` — once `stage4_passed.csv` exists

**If inboxes are still warming or don't exist:**

1. Provision domains + inboxes with your registrar and inbox provider (~2 weeks to sendable)
2. `/smartlead-inbox-manager` — warmup ramp, signatures, `active`/`insurance` tags
3. Start list building in parallel: `/ai-ark-list-builder` — the list will be ready when the inboxes are

Either way, the send path stays: copy → `/spam-word-checker` → `/gdpr-compliance-check` → `/reply-bot-onboarding` → `/smartlead-campaign-upload-public` (DRAFT) → `/positive-reply-scoring` after launch.

---

## What to do next

Whatever the closing menu chose — this skill's job ends when `campaign-plan.md` is written and the next skill is named.

## Related skills

- `/outbound-viability-check`, `/icp-onboarding`, `/lead-magnet-brainstorm`, `/campaign-strategy` — the four skills this orchestrates
- `/outbound-list-waterfall` — the list-building pipeline the plan hands off to
- `/cold-email-weekly-rhythm` — the operating cadence once the first campaign is live
