#!/usr/bin/env python3
"""
Grade a lead list across quality dimensions before sending.

Usage:
  python3 scripts/score_list.py --list=output/niches/b2b-saas-us-11-200/stage4_passed.csv
  python3 scripts/score_list.py --list=output/niches/b2b-saas-us-11-200/stage3_passed.csv
  python3 scripts/score_list.py --list=leads.csv --out=scorecard.md

Auto-detects stage3 vs stage4 from column presence:
  stage4 — mv_status + vendor_used present
  stage3 — is_icp + confidence present
  generic — fallback
"""

import csv
import re
import sys
import argparse
from pathlib import Path
from collections import Counter

# ── Bad title patterns (US B2B context) ──────────────────────────────────────

BAD_TITLE_PATTERNS = [
    # Interns / students / early career
    re.compile(r'\bintern(ship)?\b', re.I),
    re.compile(r'\btrainee\b', re.I),
    re.compile(r'\bstudent\b', re.I),
    re.compile(r'\bapprentice\b', re.I),
    re.compile(r'\bjunior\b', re.I),
    re.compile(r'\bentry[-\s]level\b', re.I),
    # Support / admin / coordination
    re.compile(r'\bcoordinator\b', re.I),
    re.compile(r'\bassistant\b', re.I),
    re.compile(r'\breceptionist\b', re.I),
    re.compile(r'\bsecretary\b', re.I),
    re.compile(r'\bclerk\b', re.I),
    re.compile(r'\badministrator\b', re.I),
    re.compile(r'\bsupport\s+(rep|agent|specialist)\b', re.I),
    # Individual contributor signals that rarely hold budget
    re.compile(r'\banalyst\b', re.I),
    re.compile(r'\bspecialist\b', re.I),
    re.compile(r'\btechnician\b', re.I),
    re.compile(r'\bassociate\b', re.I),
    re.compile(r'\brepresentative\b', re.I),
    # Retired / former / between roles — very common noise on US LinkedIn exports
    re.compile(r'\bex[-\s]', re.I),
    re.compile(r'\bformer\b', re.I),
    re.compile(r'\bretired\b', re.I),
    re.compile(r'\bopen\s+to\s+work\b', re.I),
    re.compile(r'\bseeking\b', re.I),
    re.compile(r'\blooking\s+for\s+(work|opportunities)\b', re.I),
    re.compile(r'\bin\s+transition\b', re.I),
    re.compile(r'\bself[-\s]employed\b', re.I),
    # Part-time
    re.compile(r'\bpart[-\s]time\b', re.I),
    re.compile(r'\bcontractor\b', re.I),
]

# Titles that signal decision-maker / senior IC (US B2B).
# NOTE: US titles inflate. "VP" at a 25-person company is often an IC, and "Director"
# can mean anything. Read these alongside company_size — a senior-title match on a
# tiny company is weaker evidence than the same match at 100+ employees.
SENIOR_TITLE_PATTERNS = [
    re.compile(r'\bowner\b', re.I),
    re.compile(r'\bco[-\s]?founder\b', re.I),
    re.compile(r'\bfounder\b', re.I),
    re.compile(r'\bpresident\b', re.I),
    re.compile(r'\bprincipal\b', re.I),
    re.compile(r'\bpartner\b', re.I),
    re.compile(r'\bproprietor\b', re.I),
    re.compile(r'\bdirector\b', re.I),
    re.compile(r'\bmanaging\s+director\b', re.I),
    re.compile(r'\bgeneral\s+manager\b', re.I),
    re.compile(r'\bmanager\b', re.I),
    re.compile(r'\bhead\s+of\b', re.I),
    re.compile(r'\b[se]vp\b', re.I),
    re.compile(r'\bvp\b', re.I),
    re.compile(r'\bvice.?president', re.I),
    re.compile(r'\bchief\b', re.I),
    re.compile(r'\bc[eotfimr]o\b', re.I),
    re.compile(r'\bciso\b', re.I),
]

FAKE_NAME_VALUES = {"admin", "info", "contact", "test", "user", "n/a", "na", "unknown", ""}


# ── Helpers ───────────────────────────────────────────────────────────────────

def load_csv(path: str) -> tuple[list[str], list[dict]]:
    with open(path, newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        rows = list(reader)
        headers = [h.strip().lower() for h in (reader.fieldnames or [])]
    # Normalise header keys to lowercase stripped
    rows = [{k.strip().lower(): v for k, v in r.items()} for r in rows]
    return headers, rows


def detect_mode(headers: list[str]) -> str:
    if "mv_status" in headers and "vendor_used" in headers:
        return "stage4"
    if "is_icp" in headers:
        return "stage3"
    return "generic"


def get_field(row: dict, candidates: list[str]) -> str:
    for c in candidates:
        if row.get(c, "").strip():
            return row[c].strip()
    return ""


def is_bad_title(title: str) -> bool:
    for p in BAD_TITLE_PATTERNS:
        if not p.search(title):
            continue
        # "Director Administrativo [Financiero]" — administrativo is an adjective, not the role
        if 'administrativ' in p.pattern and re.search(r'\bdirector[a]?\b|\bgerente\b|\bcfo\b', title, re.I):
            continue
        # "Coordinador General" is a GM-equivalent senior role, not a low-level coordinator
        if 'coordinador' in p.pattern and re.search(r'\bcoordinador[a]?\s+general\b', title, re.I):
            continue
        return True
    return False


def is_senior_title(title: str) -> bool:
    return any(p.search(title) for p in SENIOR_TITLE_PATTERNS)


def is_micro_ceo(title: str, size_str: str) -> bool:
    """Flag CEO/Founder at company with fewer than 3 employees."""
    ceo_pattern = re.compile(r'\b(ceo|founder|fundador[a]?|cofound(er|ador[a]?))\b', re.I)
    if not ceo_pattern.search(title):
        return False
    try:
        size = int(re.sub(r'[^\d]', '', size_str.split("-")[0] or "0"))
        return 0 < size < 3
    except (ValueError, AttributeError):
        return False


def is_fake_name(first: str, last: str) -> bool:
    if not first.strip() or not last.strip():
        return True
    if first.upper() == first and len(first) > 2:
        return True
    if re.search(r'\d', first) or re.search(r'\d', last):
        return True
    if first.strip().lower() in FAKE_NAME_VALUES or last.strip().lower() in FAKE_NAME_VALUES:
        return True
    return False


def letter_grade(score: int) -> str:
    if score >= 93:
        return "A+"
    if score >= 90:
        return "A"
    if score >= 80:
        return "B"
    if score >= 70:
        return "C"
    if score >= 60:
        return "D"
    return "F"


# ── Dimension scorers ─────────────────────────────────────────────────────────

def dim_verification_stage4(rows: list[dict]) -> tuple[int, str]:
    ok = sum(1 for r in rows if r.get("mv_status", "").lower() == "ok")
    catch_all = sum(1 for r in rows if r.get("mv_status", "").lower() == "catch_all")
    total = len(rows)
    ok_pct = ok / total * 100
    catch_pct = catch_all / total * 100
    score = 100 if ok_pct >= 90 else max(0, round((ok_pct / 90) * 100))
    detail = f"{ok_pct:.1f}% ok, {catch_pct:.1f}% catch_all"
    return score, detail


def dim_duplicate_emails(rows: list[dict]) -> tuple[int, str, int]:
    seen = set()
    dupes = 0
    for r in rows:
        e = r.get("email", "").lower().strip()
        if not e:
            continue
        if e in seen:
            dupes += 1
        seen.add(e)
    pct = dupes / len(rows) * 100
    score = max(0, round(100 - pct * 20))
    return score, f"{dupes} duplicates ({pct:.1f}%)", dupes


def dim_duplicate_domains(rows: list[dict]) -> tuple[int, str, int]:
    domain_counts: Counter = Counter()
    for r in rows:
        domain = r.get("domain", r.get("company_domain", ""))
        if not domain:
            email = r.get("email", "")
            domain = email.split("@")[1] if "@" in email else ""
        if domain:
            domain_counts[domain.lower()] += 1
    total_domains = len(domain_counts)
    avg = len(rows) / total_domains if total_domains else 0
    over_concentrated = sum(1 for n in domain_counts.values() if n > 5)
    score = 100 if avg < 2 else (60 if avg < 5 else 30)
    detail = f"avg {avg:.1f}/domain; {over_concentrated} domains with >5 leads"
    return score, detail, over_concentrated


def dim_title_relevance(rows: list[dict]) -> tuple[int, str]:
    total = len(rows)
    senior = sum(
        1 for r in rows
        if is_senior_title(get_field(r, ["title_clean", "job_title", "title"]))
    )
    pct = senior / total * 100
    score = 100 if pct >= 80 else (50 if pct >= 40 else 0)
    return score, f"{pct:.1f}% match senior patterns"


def dim_bad_titles(rows: list[dict]) -> tuple[int, str, list[str]]:
    total = len(rows)
    bad = []
    micro_ceos = []
    for r in rows:
        title = get_field(r, ["title_clean", "job_title", "title"])
        size = r.get("company_size", r.get("company_headcount", ""))
        if is_bad_title(title):
            bad.append(title)
        elif is_micro_ceo(title, str(size)):
            micro_ceos.append(title)
    pct = len(bad) / total * 100
    score = max(0, round(100 - pct * 10))
    detail = f"{len(bad)} bad titles ({pct:.1f}%)"
    if micro_ceos:
        detail += f"; {len(micro_ceos)} CEO/Founder at micro-company (flagged, not penalized)"
    return score, detail, bad


def dim_catchall_stage4(rows: list[dict]) -> tuple[int, str]:
    total = len(rows)
    n = sum(1 for r in rows if r.get("mv_status", "").lower() == "catch_all")
    pct = n / total * 100
    if pct < 10:
        score = 100
    elif pct < 20:
        score = 60
    else:
        score = 20
    return score, f"{n} catch_all ({pct:.1f}%)"


def dim_catchall_heuristic(rows: list[dict]) -> tuple[int, str]:
    """Fallback catch-all detection when mv_status is absent (stage3/generic)."""
    local_bad = {
        "info", "contact", "hello", "hi", "sales", "team",
        "support", "admin", "noreply", "no-reply", "office", "marketing",
    }
    total = len(rows)
    n = 0
    for r in rows:
        email = r.get("email", "")
        local = email.split("@")[0].lower() if "@" in email else ""
        if local in local_bad:
            n += 1
    pct = n / total * 100
    score = 100 if pct < 5 else (50 if pct < 15 else 0)
    return score, f"{n} likely catch-all ({pct:.1f}%) — heuristic only"


def dim_waterfall_qa(rows: list[dict]) -> tuple[int, str, str]:
    total = len(rows)
    missing_email = sum(1 for r in rows if not r.get("email", "").strip())
    email_score = 100 if missing_email == 0 else 0

    vendor_counts: Counter = Counter()
    for r in rows:
        v = r.get("vendor_used", "unknown").strip() or "unknown"
        vendor_counts[v] += 1

    vendor_table_lines = ["  Vendor mix (informational):"]
    for vendor, count in vendor_counts.most_common():
        pct = count / total * 100
        vendor_table_lines.append(f"    {vendor:<22} {pct:5.1f}%  ({count} leads)")

    top_vendor, top_count = vendor_counts.most_common(1)[0] if vendor_counts else ("", 0)
    top_pct = top_count / total * 100 if total else 0
    detail = f"email completeness: {total - missing_email}/{total}"
    if missing_email:
        detail += f" — WARNING: {missing_email} rows missing email"
    if top_pct > 30 and top_vendor not in ("original/mv", "permutation", "original"):
        detail += f"; cost concentration: {top_pct:.0f}% from {top_vendor}"

    return email_score, detail, "\n".join(vendor_table_lines)


def dim_stage2_gate(rows: list[dict]) -> tuple[int, str]:
    total = len(rows)
    not_icp = sum(
        1 for r in rows
        if str(r.get("is_icp", "true")).lower() not in ("true", "1", "yes")
    )
    conf_counts: Counter = Counter()
    for r in rows:
        conf = r.get("confidence", "").strip().lower() or "unknown"
        conf_counts[conf] += 1

    prompt_versions = set(r.get("prompt_version", "").strip() for r in rows if r.get("prompt_version", "").strip())

    low_pct = conf_counts.get("low", 0) / total * 100
    score = 100
    issues = []

    if not_icp > 0:
        score -= 30
        issues.append(f"{not_icp} rows where is_icp != True (pipeline error)")
    if low_pct > 15:
        score = min(score, 70)
        issues.append(f"{low_pct:.1f}% low-confidence passes (>{15}% threshold) — spot-check before enrichment")
    if len(prompt_versions) > 1:
        score = min(score, 80)
        issues.append(f"mixed prompt_version detected: {prompt_versions}")

    conf_dist = ", ".join(f"{k}={v}" for k, v in conf_counts.most_common())
    detail = f"is_icp ok; confidence: {conf_dist}"
    if issues:
        detail = "; ".join(issues)
    return max(0, score), detail


def dim_name_quality(rows: list[dict]) -> tuple[int, str, int]:
    total = len(rows)
    fake = sum(
        1 for r in rows
        if is_fake_name(r.get("first_name", ""), r.get("last_name", ""))
    )
    score = round((total - fake) / total * 100)
    return score, f"{fake} rows with missing/generic names", fake


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(description="Grade a lead list before sending.")
    parser.add_argument("--list", required=True, help="Path to CSV file")
    parser.add_argument("--out", help="Write scorecard to this file (also prints to stdout)")
    args = parser.parse_args()

    csv_path = args.list
    if not Path(csv_path).exists():
        print(f"ERROR: file not found: {csv_path}", file=sys.stderr)
        sys.exit(1)

    headers, rows = load_csv(csv_path)
    total = len(rows)
    if total == 0:
        print("ERROR: empty list.", file=sys.stderr)
        sys.exit(1)

    mode = detect_mode(headers)

    lines: list[str] = []

    def h(text: str):
        lines.append(text)

    mode_label = {"stage4": "Stage 4", "stage3": "Stage 3", "generic": "Generic"}.get(mode, "")
    h(f"=== List Quality Scorecard — {mode_label} ===\n")
    h(f"File:  {csv_path}")
    h(f"Rows:  {total}")
    h(f"Mode:  {mode}\n")

    dims: list[tuple[str, int, float, str]] = []  # (name, score, weight, detail)
    issues: list[str] = []
    extra_blocks: list[str] = []

    # -- Verification / gate integrity (weight 2×) ----------------------------
    if mode == "stage4":
        s, d = dim_verification_stage4(rows)
        dims.append(("Email verification", s, 2.0, d))
        if s < 90:
            issues.append(f"Verification below 90% ok — check mv_status distribution")
    elif mode == "stage3":
        s, d = dim_stage2_gate(rows)
        dims.append(("Stage 2 gate integrity", s, 2.0, d))
        if s < 100:
            issues.append(d)
    else:
        dims.append(("Email verification", 0, 2.0, "No mv_status column — run stage4 waterfall first"))
        issues.append("No email verification data — run stage4 before sending")

    # -- Duplicate emails (weight 1×) -----------------------------------------
    s, d, dupe_count = dim_duplicate_emails(rows)
    dims.append(("Duplicate emails", s, 1.0, d))
    if dupe_count > 0:
        issues.append(f"{dupe_count} duplicate emails — deduplicate before upload")

    # -- Duplicate domains (weight 1×) ----------------------------------------
    s, d, over_conc = dim_duplicate_domains(rows)
    dims.append(("Duplicate domains", s, 1.0, d))
    if over_conc > 0:
        issues.append(f"{over_conc} domains with >5 leads — cap at 2–3 per domain")

    # -- Title relevance (weight 1.5×) ----------------------------------------
    s, d = dim_title_relevance(rows)
    dims.append(("Title relevance", s, 1.5, d))
    if s < 60:
        issues.append(f"Low title relevance ({d}) — check the seniority filter at export")

    # -- Bad-title detection (weight 1×) --------------------------------------
    s, d, bad_list = dim_bad_titles(rows)
    dims.append(("Bad-title detection", s, 1.0, d))
    if bad_list:
        top_bad = Counter(bad_list).most_common(3)
        sample = ", ".join(f'"{t}"' for t, _ in top_bad)
        issues.append(f"{len(bad_list)} bad titles — {sample}")

    # -- Catch-all (weight 1×) ------------------------------------------------
    if mode == "stage4":
        s, d = dim_catchall_stage4(rows)
    else:
        s, d = dim_catchall_heuristic(rows)
    dims.append(("Catch-all rate", s, 1.0, d))
    if s < 80:
        issues.append(f"High catch-all rate — {d}")

    # -- Waterfall QA / ICP fit (weight 1×) -----------------------------------
    if mode == "stage4":
        s, d, vendor_block = dim_waterfall_qa(rows)
        dims.append(("Waterfall QA", s, 1.0, d))
        extra_blocks.append(vendor_block)
        if s < 100:
            issues.append(d)
    elif mode == "stage3":
        dims.append(("ICP fit", -1, 1.0, "n/a — stage 2 gate integrity used instead"))
    else:
        dims.append(("ICP fit", -1, 1.0, "n/a — no ICP data"))

    # -- Name quality (weight 1×) ---------------------------------------------
    s, d, fake_count = dim_name_quality(rows)
    dims.append(("Name quality", s, 1.0, d))
    if fake_count > total * 0.05:
        issues.append(f"{fake_count} rows with missing/generic names — review manually")

    # -- Weighted average ------------------------------------------------------
    applicable = [(s, w) for _, s, w, _ in dims if s >= 0]
    total_weight = sum(w for _, w in applicable)
    weighted_sum = sum(s * w for s, w in applicable)
    overall = round(weighted_sum / total_weight) if total_weight else 0
    grade = letter_grade(overall)

    h(f"Grade: {grade} ({overall}/100)\n")
    h("Dimensions:\n")
    for i, (name, score, weight, detail) in enumerate(dims, 1):
        score_str = f"{score}/100" if score >= 0 else "n/a"
        h(f"  {i}. {name:<24} {score_str:<8}  {detail}")

    for block in extra_blocks:
        h(f"\n{block}")

    h(f"\nTop {min(len(issues), 5)} issues to fix:\n")
    for i, issue in enumerate(issues[:5], 1):
        h(f"  {i}. {issue}")
    if not issues:
        h("  None — list looks clean.")

    h("\nPre-send checklist:\n")
    h("  [ ] Deduplicate by email")
    if mode == "stage4":
        h("  [ ] Review catch_all emails — drop if density >10%")
    h("  [ ] Filter bad titles (interns, coordinators, admin)")
    h("  [ ] Cap per-domain concentration at 2–3 leads")
    if mode == "stage3":
        h("  [ ] Spot-check low-confidence stage2 passes before paying for enrichment")
    if mode == "stage4":
        h("  [ ] Upload to Smartlead as DRAFT — review before activating")
    h("  [ ] Re-run this scorecard after any filtering")
    h("  [ ] If final grade < C, rebuild list instead of sending\n")

    report = "\n".join(lines)
    print(report)

    if args.out:
        Path(args.out).write_text(report, encoding="utf-8")
        print(f"\nSaved to: {args.out}", file=sys.stderr)


if __name__ == "__main__":
    main()
