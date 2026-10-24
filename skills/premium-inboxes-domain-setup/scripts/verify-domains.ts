#!/usr/bin/env tsx
/**
 * Verify a manual Dynadot purchase. Read-only: this skill never buys domains.
 * Checks every domain on the list is in the account, active, on full privacy, auto-renew
 * and transfer lock, and shows where its nameservers point.
 *
 * Usage:
 *   export DYNADOT_API_KEY=... DYNADOT_API_SECRET=...
 *   npx tsx scripts/verify-domains.ts --in=infra/domains.txt
 *
 * Flags:
 *   --in=path     the domains you bought, one per line (required)
 *   --out=path    verified domains, one per line (default infra/registered.txt next to --in)
 *
 * Exits 1 if any domain is missing or needs a setting fixed in the Dynadot dashboard.
 */

import { dirname, join } from "path";
import { dynadot, parseFlag, readComDomains, writeOut } from "./_lib";

async function main() {
  const args = process.argv.slice(2);
  const inPath = parseFlag(args, "--in");
  if (!inPath) {
    console.error("Usage: --in=domains.txt [--out=registered.txt]");
    process.exit(1);
  }
  const outPath = parseFlag(args, "--out") ?? join(dirname(inPath), "registered.txt");
  const want = readComDomains(inPath);

  const res = await dynadot("GET", "/restful/v2/domains");
  const list: any[] = res?.data?.domain_info_list ?? [];
  const byName = new Map(list.map((d) => [String(d.domain_name).toLowerCase(), d]));

  const ok: string[] = [];
  const problems: string[] = [];
  for (const w of want) {
    const d = byName.get(w);
    if (!d) {
      console.log(`  MISSING  ${w}`);
      problems.push(`${w}: not in the account (check the cart was paid)`);
      continue;
    }
    const fix: string[] = [];
    if (d.status !== "active") fix.push(`status ${d.status}`);
    if (d.privacy !== "Full Privacy") fix.push("turn on full privacy");
    if (d.renew_option !== "auto-renew") fix.push("turn on auto-renew");
    if (d.locked !== "Yes") fix.push("turn the transfer lock back on");
    const ns = (d.glue_info?.nameserver_list ?? []).map((n: any) => n.server_name).join(", ") || d.glue_info?.glue_type || "?";
    const exp = new Date(d.expiration_date).toISOString().slice(0, 10);
    console.log(`  ${fix.length ? "FIX     " : "OK      "} ${w.padEnd(26)} exp ${exp} | ns ${ns}${fix.length ? ` | ${fix.join(", ")}` : ""}`);
    if (fix.length) problems.push(`${w}: ${fix.join(", ")}`);
    else ok.push(w);
  }

  const extra = list.map((d) => String(d.domain_name).toLowerCase()).filter((n) => !want.includes(n));
  writeOut(outPath, ok.join("\n") + "\n");
  console.log(`\n${ok.length}/${want.length} verified -> ${outPath}`);
  console.log(`Account holds ${list.length} domain(s). Not on the list: ${extra.join(", ") || "none"}`);
  if (problems.length) {
    console.log(`\nFix in the Dynadot dashboard, then re-run:\n  ${problems.join("\n  ")}`);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
