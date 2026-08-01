---
name: smartlead-liquid-syntax
description: Apply Smartlead Liquid Syntax — conditional logic and fallbacks — to cold email copy. Use this skill whenever the user asks about liquid syntax, conditional logic in Smartlead emails, fallback variables, if/else in email templates, role-based personalization, rating-triggered copy, numeric condition triggers, or missing-data fallbacks. Also trigger when a user asks "how do I personalize based on field X?", "what if the field is empty?", "how do I show different copy for founders vs managers?", "how do I handle missing first_name?", or pastes email copy that references conditional logic or branching. Trigger proactively after /cold-email-generator when copy needs field-based branches, after /cold-email-personalization when generated fields may be blank for some leads, and before /smartlead-spintax so variation is added inside finalized liquid branches.
---

# Smartlead Liquid Syntax

Apply conditional logic inside Smartlead email templates to personalize copy based on available lead data — and protect against blank variables when data is missing.

## Pipeline Position

Liquid syntax is a template-logic layer. Keep it separate from copywriting, enrichment, and spintax:

```
/cold-email-generator          # writes the base message
  → /cold-email-personalization # fills CSV fields when needed
  → [HERE] /smartlead-liquid-syntax
  → /smartlead-spintax          # adds variation inside finalized branches
  → /spam-word-checker
  → /smartlead-campaign-upload-public
```

Use this skill when the message needs conditional rendering at send time. Do **not** use it to invent personalization data; that belongs in `/cold-email-personalization`. Do **not** use it to vary wording randomly; that belongs in `/smartlead-spintax`.

## What It Is

Liquid Syntax lets you write `{{#if}}...{{/if}}` blocks directly in your email body. Smartlead evaluates each condition per recipient at send time and renders only the matching branch. If a variable is missing or empty, the `{{else}}` branch fires instead of leaving a blank.

Think of it as: *if the data exists, use it; if not, fall back gracefully.*

---

## Core Syntax

### Existence check (fallback)

```
{{#if first_name}} Hey {{first_name}}, {{else}} Hey there, {{/if}}
```

- If `first_name` is populated → `Hey Sarah,`
- If `first_name` is empty → `Hey there,`

### Comparison

```
{{#if position '==' "founder"}} As the founder of {{company_name}}... {{/if}}
```

- Uses the field value, not just existence
- String values go in double quotes; operators go in **single quotes**

### Else branch

```
{{#if google_review 'gte' 4}}
Congrats on building a strong review base.
{{else}}
We'd love to help you increase your reviews.
{{/if}}
```

---

## Supported Operators

| Operator | Meaning | Example |
|---|---|---|
| `'=='` | Equal to | `position '==' "founder"` |
| `'!='` | Not equal to | `industry '!=' "retail"` |
| `'>'` | Greater than | `employee_count '>' 50` |
| `'<'` | Less than | `number_of_reviews '<' 15` |
| `'gte'` | Greater than or equal to | `google_review 'gte' 4` |
| `'lte'` | Less than or equal to | `team_size 'lte' 10` |

**Always wrap operators in single quotes.** `==` without quotes breaks the template silently.

---

## Use Cases

### 1. Greeting fallback (most common)

```
{{#if first_name}}Hey {{first_name}},{{else}}Hey there,{{/if}}
```

Use this on every sequence. Never leave `{{first_name}}` bare without a fallback — missing names send blank greetings.

### 2. Role-based personalization

```
{{#if position '==' "founder"}}
As the founder, you're probably the one deciding where budget goes — so I'll be direct.
{{else}}
Whoever owns growth decisions at {{company_name}} would want to see this.
{{/if}}
```

Tailor the angle based on seniority or title.

### 3. Rating / review triggers

```
{{#if google_review 'gte' 4}}
{{company_name}} already has a strong reputation — we can help you turn that into inbound leads.
{{else}}
We help businesses like {{company_name}} build their review base from scratch — 40+ organic 4.5-star reviews in 60 days.
{{/if}}
```

### 4. Numeric threshold triggers

```
{{#if number_of_reviews '<' 15}}
Noticed {{company_name}} has fewer than 15 reviews. We've helped similar businesses hit 40+ in 60 days — want me to send the breakdown?
{{/if}}
```

No `{{else}}` needed when you only want to add copy for one condition.

### 5. Company size branching

```
{{#if employee_count 'lte' 10}}
Since you're running a lean team, every hire matters — we help small ops find senior talent without the recruiter markup.
{{else}}
At your scale, a mis-hire at the senior level is expensive. We specialize in exactly that risk.
{{/if}}
```

---

## Rules and Common Errors

### Must-do
- Always close every `{{#if}}` with `{{/if}}`
- Wrap operators in single quotes: `'=='`, `'>'`, `'gte'`, etc.
- Match variable names exactly to your Smartlead custom fields
- Test with a lead that has missing data to confirm fallbacks fire

### Common errors that break templates

| Error | Wrong | Right |
|---|---|---|
| Unquoted operator | `position == "founder"` | `position '==' "founder"` |
| Unclosed block | `{{#if first_name}} Hey {{first_name}}` | `{{#if first_name}} Hey {{first_name}} {{/if}}` |
| Wrong variable name | `{{#if firstname}}` | `{{#if first_name}}` |
| Double equals without quotes | `position == "founder"` | `position '==' "founder"` |

---

## Combining with Spintax

Liquid Syntax and spintax (`{option1|option2}`) work independently and can be nested. Put liquid conditions on the outside (they control which branch shows), then apply spintax inside each branch for variation:

```
{{#if first_name}}
{Hey|Hi} {{first_name}}, {wanted to reach out|reaching out} about something relevant to {{company_name}}.
{{else}}
{Hey|Hi} there, {wanted to reach out|reaching out} about something that might be useful.
{{/if}}
```

Run `/smartlead-spintax` after finalizing your liquid logic — not before — so spintax wraps the rendered text rather than interfering with condition evaluation.

---

## Output Format

When writing or reviewing copy that uses liquid syntax, present it in a code block so the user can copy-paste straight into Smartlead:

```
{{#if first_name}}Hey {{first_name}},{{else}}Hey there,{{/if}}

Noticed {{company_name}} {{#if employee_count '<' 20}}is still in growth mode{{else}}has been scaling quickly{{/if}} — wanted to share something relevant.
```

After each block, confirm: "All `{{if}}` blocks closed. Variables match standard Smartlead fields."

---

## What to do next

- Run `/smartlead-spintax` to add variation inside finalized branches
- Run `/spam-word-checker` on the final copy once liquid and spintax are finalized
- Upload via `/smartlead-campaign-upload-public` — liquid syntax renders per-recipient at send time, no pre-processing needed

## Related skills

- `/cold-email-generator` — writes the base copy; hand off here when fields may be blank or when role, rating, or size data should branch the message
- `/cold-email-personalization` — creates the CSV fields this skill can branch on; use Liquid fallbacks when coverage is incomplete
- `/smartlead-spintax` — adds send-time variation inside liquid branches
- `/smartlead-campaign-upload-public` — uploads templates as-is; Smartlead renders liquid per recipient at send time
- `/spam-word-checker` — QA copy after liquid logic is in place
