#!/usr/bin/env bash
# Consistency lint for the cold-outbound-skills repo.
# Run from the repo root: bash scripts/verify-repo.sh
# Exit 0 = all checks pass.

set -uo pipefail
cd "$(dirname "$0")/.."
FAIL=0

note() { printf '%s\n' "$*"; }
fail() { FAIL=1; printf 'FAIL: %s\n' "$*"; }

# ---------------------------------------------------------------
# 1. Stale tools that must appear NOWHERE
#    (mentor-stack tools confirmed not in use)
# ---------------------------------------------------------------
STALE_NOWHERE='zapmail|dynadot|maildoso|mailforge|prospeo|blitz|[^i]wiza[^r]|bounceban|neverbounce|instantly\.ai|lemlist|disco-?like'
hits=$(grep -rniE "$STALE_NOWHERE" skills/ README.md 2>/dev/null | grep -vE '\binstantly\b' || true)
if [ -n "$hits" ]; then fail "stale tool references found:"; printf '%s\n' "$hits"; else note "OK: no forbidden stale tool references"; fi

# "Instantly" the sequencer (capitalized, tool context) vs the adverb: flag only tool-ish usage
hits=$(grep -rnE 'Smartlead[,/ ]+Instantly|Instantly[,/ ]+Smartlead|Instantly[,/ ]+Apollo|for Instantly|to Instantly' skills/ 2>/dev/null || true)
if [ -n "$hits" ]; then fail "Instantly-as-a-tool references found:"; printf '%s\n' "$hits"; else note "OK: no Instantly-as-sequencer references"; fi

# ---------------------------------------------------------------
# 2. Finder-vendor names allowed ONLY where grounded in the engine
#    (stage4_waterfall.py really implements these as optional steps)
# ---------------------------------------------------------------
VENDOR='findymail|fullenrich|leadmagic|dropcontact'
ALLOW='skills/outbound-list-waterfall/SKILL.md|skills/list-quality-scorecard/SKILL.md|README.md'
hits=$(grep -rniE "$VENDOR" skills/ README.md 2>/dev/null | grep -vE "^($ALLOW):" || true)
if [ -n "$hits" ]; then fail "finder-vendor names outside engine-grounded files:"; printf '%s\n' "$hits"; else note "OK: finder vendors confined to engine-grounded files"; fi

# ---------------------------------------------------------------
# 3. Cross-links: every /skill-name mentioned must exist in skills/
# ---------------------------------------------------------------
missing=""
for ref in $(grep -rhoE '`/[a-z][a-z0-9-]+`' skills/ README.md | tr -d '`/' | sort -u); do
  case "$ref" in
    campaigns|analytics|leads|api|tmp|email-accounts) continue ;; # URL/path fragments, not skills
  esac
  [ -d "skills/$ref" ] || missing="$missing $ref"
done
if [ -n "$missing" ]; then fail "cross-links to non-existent skills:$missing"; else note "OK: all /skill cross-links resolve"; fi

# ---------------------------------------------------------------
# 4. Skill-local scripts/references cited in a SKILL.md must ship
# ---------------------------------------------------------------
missing=""
for d in skills/*/; do
  s="$d/SKILL.md"
  [ -f "$s" ] || continue
  for f in $(grep -ohE '(skills/[a-z0-9-]+/)?(scripts|references|assets)/[A-Za-z0-9._-]+' "$s" | sort -u); do
    case "$f" in
      skills/*) [ -e "$f" ] || missing="$missing $s->$f" ;;      # repo-root qualified (cross-skill)
      *)        [ -e "$d/$f" ] || missing="$missing $d$f" ;;     # skill-local
    esac
  done
done
if [ -n "$missing" ]; then fail "cited files that don't ship:$missing"; else note "OK: every cited scripts/references/assets file exists"; fi

# ---------------------------------------------------------------
# 4b. Market guard: this library targets the US.
#     Spain/Spanish/EU-locale markers are permitted ONLY inside the
#     optional EU branch (gdpr-compliance-check) and where the US
#     compliance skill deliberately names the EU regime it routes to.
# ---------------------------------------------------------------
MARKET_MARKERS='spain|españa|espanol|español|spanish|castellano|madrid|barcelona|latam|hispano|es-ES|es_ES|Europe/Madrid|€|\bEUR\b|darme de baja|lista robinson'
ALLOW_MARKET='skills/gdpr-compliance-check/|skills/outbound-compliance-check/'
hits=$(grep -rniE "$MARKET_MARKERS" skills/ README.md 2>/dev/null | grep -vE "^($ALLOW_MARKET)" || true)
if [ -n "$hits" ]; then
  fail "Spain/EU market markers outside the EU-branch skills (this library is US-default):"
  printf '%s\n' "$hits"
else
  note "OK: no Spain/EU market markers outside the EU-branch skills"
fi

# Default sending timezone must be US Central everywhere it is stated
hits=$(grep -rn 'Europe/' skills/ README.md 2>/dev/null || true)
if [ -n "$hits" ]; then fail "non-US default timezone found:"; printf '%s\n' "$hits"; else note "OK: no non-US default timezones"; fi

# The default compliance gate is the US one; the EU skill must not be wired
# into the main pipeline path.
# The two compliance skills are the router itself and may reference each other freely.
hits=$(grep -rn 'gdpr-compliance-check' skills/ README.md 2>/dev/null \
       | grep -vE '^skills/(gdpr|outbound)-compliance-check/' \
       | grep -viE 'optional|EU |europe|instead|branch|route' || true)
if [ -n "$hits" ]; then
  fail "gdpr-compliance-check referenced without marking it the optional EU branch:"
  printf '%s\n' "$hits"
else
  note "OK: gdpr-compliance-check referenced only as the optional EU branch"
fi

# ---------------------------------------------------------------
# 5. Engine scripts referenced -> skill must declare the engine root
# ---------------------------------------------------------------
missing=""
for d in skills/*/; do
  s="$d/SKILL.md"
  [ -f "$s" ] || continue
  if grep -qE 'stage[0-9]_[a-z_]+\.py|enrich_personalization\.py' "$s"; then
    grep -q 'Engine root' "$s" || grep -q 'Desktop/project' "$s" || missing="$missing $d"
  fi
done
if [ -n "$missing" ]; then fail "engine scripts used without declaring engine root:$missing"; else note "OK: engine root declared wherever engine scripts are invoked"; fi

# ---------------------------------------------------------------
# 6. Path tokens: profiles/ paths must be anchored to one of the two roots
# ---------------------------------------------------------------
hits=$(grep -rnE '(^|[^/~a-zA-Z.])profiles/(niches|<client-slug>)' skills/*/SKILL.md 2>/dev/null | grep -vE 'cold-email-ai-skills|Desktop/project|output/|engine root' || true)
if [ -n "$hits" ]; then fail "unanchored profiles/ paths (must use client root or engine root):"; printf '%s\n' "$hits"; else note "OK: profile paths anchored to a declared root"; fi

# ---------------------------------------------------------------
# 7. Threshold consistency (canonical: bounce >5% stop, placement <70% red)
# ---------------------------------------------------------------
hits=$(grep -rnE 'pause.*bounce.*>? ?2%|bounce.*>? ?2%.*pause' skills/*/SKILL.md | grep -viE 'investigate|auto-pause|5%' || true)
if [ -n "$hits" ]; then fail "bounce threshold contradicts canonical table:"; printf '%s\n' "$hits"; else note "OK: bounce thresholds consistent"; fi
hits=$(grep -rnE '<80%.*red|red.*<80%' skills/*/SKILL.md || true)
if [ -n "$hits" ]; then fail "spam-placement bands contradict canonical table:"; printf '%s\n' "$hits"; else note "OK: spam-placement bands consistent"; fi

# ---------------------------------------------------------------
# 8. README catalog matches skill folders
# ---------------------------------------------------------------
for d in skills/*/; do
  name=$(basename "$d")
  grep -q "/$name\`" README.md || fail "README catalog missing skill: $name"
done
for ref in $(grep -oE '`/[a-z][a-z0-9-]+`' README.md | tr -d '`/' | sort -u); do
  [ -d "skills/$ref" ] || fail "README lists non-existent skill: $ref"
done
note "OK: README catalog checked against skills/"

# ---------------------------------------------------------------
# 9. Frontmatter: every SKILL.md needs name + description
# ---------------------------------------------------------------
for d in skills/*/; do
  s="$d/SKILL.md"
  [ -f "$s" ] || { fail "missing SKILL.md in $d"; continue; }
  head -30 "$s" | grep -q '^name:' || fail "no name: in $s frontmatter"
  head -30 "$s" | grep -q '^description:' || fail "no description: in $s frontmatter"
done
note "OK: frontmatter checked"

echo
if [ "$FAIL" -eq 0 ]; then echo "ALL CHECKS PASSED"; else echo "CHECKS FAILED — see FAIL lines above"; fi
exit "$FAIL"
