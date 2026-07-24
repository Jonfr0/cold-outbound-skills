#!/usr/bin/env bash
# check_domain.sh — free, no-API-key domain/IP reputation check via DNS.
#
# Usage: ./check_domain.sh domain1.com [domain2.com ...]
#
# What it does, and why it's built this way:
#  - DOMAIN-based blocklists (SURBL, URIBL, SPAMHAUS DBL) are queried with the
#    *registered domain* — these are the lists that matter for cold email, because
#    they flag domains that appear as LINKS inside spam. The URL path is irrelevant
#    to them; they only see the domain, so we only send the domain.
#  - IP-based blocklists are queried with the reversed A record. These are far less
#    relevant when you send through Google/Smartlead (your sending IP is Google's,
#    not your domain's host), so we label them clearly and de-emphasize the noisy ones.
#  - UCEPROTECT-L2/L3 list entire ISP netblocks (e.g. all of Cloudflare), not you.
#    They are pay-to-delist and near-nobody filters inbound on them. We flag them as
#    NOISE so a listing there never triggers a false alarm.
#  - We also resolve HTTP redirects, because a burned domain that 301s into your
#    money domain drags the clean domain's URL into every email that references it.

set -uo pipefail

# Domain-based URI blocklists — THE ones that matter for cold email link reputation.
DOMAIN_BLS=(
  "multi.surbl.org|SURBL|high"
  "multi.uribl.com|URIBL|high"
  "dbl.spamhaus.org|SPAMHAUS-DBL|high"
)

# IP-based blocklists. Signal tier tells you whether to care.
#   high  = real inbox providers filter on it
#   noise = ISP-range / low-adoption; a hit here is usually not about you
IP_BLS=(
  "zen.spamhaus.org|SPAMHAUS-ZEN|high"
  "b.barracudacentral.org|BARRACUDA|high"
  "bl.spamcop.net|SPAMCOP|medium"
  "dnsbl.sorbs.net|SORBS|medium"
  "dnsbl-1.uceprotect.net|UCEPROTECT-L1|medium"
  "dnsbl-2.uceprotect.net|UCEPROTECT-L2|noise"
  "dnsbl-3.uceprotect.net|UCEPROTECT-L3|noise"
)

reverse_ip() { echo "$1" | awk -F. '{print $4"."$3"."$2"."$1}'; }

check_domain() {
  local d="$1"
  echo "════════════════════════════════════════════════════════"
  echo "  $d"
  echo "════════════════════════════════════════════════════════"

  # --- Resolve + redirect coupling ---------------------------------------
  local a; a=$(dig +short "$d" A | grep -E '^[0-9]' | head -1)
  echo "A record        : ${a:-<none>}"
  local redir; redir=$(curl -s -m 8 -o /dev/null -w "%{http_code} %{redirect_url}" "http://$d" 2>/dev/null)
  echo "HTTP root       : ${redir:-<no response>}"
  case "$redir" in
    3*" http"*) echo "  ⚠  redirects out — if a LISTED domain redirects into a clean one,"
                echo "     every email linking the listed domain taints the target. Decouple it." ;;
  esac
  echo

  # --- Domain-based URI blocklists (the important ones) ------------------
  echo "── Domain/URI blocklists (link reputation — what cold email is judged on)"
  local dirty_high=0
  for entry in "${DOMAIN_BLS[@]}"; do
    IFS='|' read -r zone name tier <<< "$entry"
    local r; r=$(dig +short "$d.$zone" A 2>/dev/null | grep -E '^127' | tr '\n' ' ')
    if [ -n "$r" ]; then
      echo "  🔴 LISTED  $name  → $r"
      [ "$tier" = high ] && dirty_high=$((dirty_high+1))
    else
      echo "  ✅ clean   $name"
    fi
  done
  echo

  # --- IP-based blocklists ----------------------------------------------
  if [ -n "$a" ]; then
    local rip; rip=$(reverse_ip "$a")
    echo "── IP blocklists for $a  (less relevant when sending via Google/Smartlead)"
    for entry in "${IP_BLS[@]}"; do
      IFS='|' read -r zone name tier <<< "$entry"
      local r; r=$(dig +short "$rip.$zone" A 2>/dev/null | grep -E '^127' | tr '\n' ' ')
      if [ -n "$r" ]; then
        if [ "$tier" = noise ]; then
          echo "  ⚪ listed  $name  → $r   (NOISE: ISP-range/low-adoption — usually not you, ignore)"
        else
          echo "  🔴 LISTED  $name  → $r   [$tier signal]"
          [ "$tier" = high ] && dirty_high=$((dirty_high+1))
        fi
      else
        echo "  ✅ clean   $name"
      fi
    done
  fi
  echo

  # --- Auth records ------------------------------------------------------
  echo "── Email authentication"
  local spf dmarc
  spf=$(dig +short TXT "$d" | grep -i 'v=spf1' | head -1)
  dmarc=$(dig +short TXT "_dmarc.$d" | grep -i 'v=DMARC1' | head -1)
  echo "  SPF   : ${spf:-❌ MISSING}"
  echo "  DMARC : ${dmarc:-❌ MISSING}"
  if [ -n "$dmarc" ]; then
    # Parse the top-level p= tag specifically. A naive *p=none* substring match
    # is wrong: it also matches sp=none (the subdomain policy), falsely flagging
    # an enforcing record. The char before a real p= is a space/semicolon/quote,
    # never a letter, so this excludes sp=.
    local pol; pol=$(echo "$dmarc" | grep -oE '[;[:space:]"]p=[a-z]+' | head -1 | cut -d= -f2)
    case "$pol" in
      none)              echo "          ⚠  p=none — monitoring only, no enforcement" ;;
      quarantine|reject) echo "          ✅ p=$pol — enforcing" ;;
      *)                 echo "          ⚠  no top-level p= policy found" ;;
    esac
  fi
  echo

  # --- Verdict -----------------------------------------------------------
  if [ "$dirty_high" -gt 0 ]; then
    echo "VERDICT: 🔴 $dirty_high high-signal listing(s) — see recovery protocol in SKILL.md §5."
  else
    echo "VERDICT: ✅ no high-signal listings. (⚪ noise listings, if any, are safe to ignore.)"
  fi
  echo
}

[ $# -eq 0 ] && { echo "Usage: $0 domain1.com [domain2.com ...]"; exit 1; }
for d in "$@"; do check_domain "$d"; done
