#!/usr/bin/env tsx
/**
 * Verify a manual Premium Inboxes purchase. Read-only: this skill never orders inboxes.
 *
 * Usage:
 *   export PREMIUM_INBOXES_API_TOKEN=...
 *   npx tsx scripts/pi-status.ts                                       # orders: status, issues, inbox counts
 *   npx tsx scripts/pi-status.ts --in=infra/registered.txt             # every domain has its inboxes?
 *   npx tsx scripts/pi-status.ts --accounts --out=infra/inboxes.csv    # every inbox: email,domain,status
 *
 * Flags:
 *   --in=path                  domains that should have inboxes; reports missing or short domains
 *   --inboxes-per-domain=2     expected inboxes per domain with --in (default 2)
 *   --accounts / --out=path    export the inbox list
 *
 * Order responses include inbox passwords. This script never prints or writes them.
 */

import { hasFlag, parseFlag, pi, readComDomains, writeOut } from "./_lib";

async function main() {
  const args = process.argv.slice(2);
  const inPath = parseFlag(args, "--in");

  if (hasFlag(args, "--accounts") || inPath) {
    const res = await pi("GET", "/client/email-account");
    const accounts: any[] = res?.emailAccounts ?? [];

    if (inPath) {
      const perDomain = Number(parseFlag(args, "--inboxes-per-domain") ?? 2);
      const want = readComDomains(inPath);
      let ok = 0;
      for (const d of want) {
        const mine = accounts.filter((a) => String(a.domain).toLowerCase() === d);
        const statuses = [...new Set(mine.map((a) => a.status))].join("/") || "-";
        const good = mine.length >= perDomain;
        if (good) ok++;
        console.log(`  ${good ? "OK      " : "SHORT   "} ${d.padEnd(26)} ${mine.length}/${perDomain} inboxes  ${statuses}`);
      }
      console.log(`\n${ok}/${want.length} domains have ${perDomain} inboxes. ${accounts.length} inbox(es) in the account.`);
      if (!hasFlag(args, "--accounts")) return;
    }

    const rows = ["email,domain,status,orderId,createdAt"];
    for (const a of accounts) rows.push([a.email, a.domain, a.status, a.orderId, a.createdAt].join(","));
    const out = parseFlag(args, "--out");
    if (out) writeOut(out, rows.join("\n") + "\n");
    else console.log(rows.join("\n"));
    const byStatus: Record<string, number> = {};
    for (const a of accounts) byStatus[a.status] = (byStatus[a.status] ?? 0) + 1;
    console.error(`${accounts.length} inbox(es): ${JSON.stringify(byStatus)}${out ? ` -> ${out}` : ""}`);
    return;
  }

  const res = await pi("GET", "/client/order");
  const orders: any[] = res?.data ?? [];
  if (!orders.length) console.log("No orders yet.");
  for (const o of orders) {
    console.log(`${o._id}  ${o.status}  ${o.emailProvider}  inboxes=${o.inboxes?.total ?? "?"} (${o.inboxes?.perDomain ?? "?"}/domain)  domains=${(o.domains ?? []).length}  created=${o.createdAt}`);
    for (const issue of o.issues ?? []) console.log(`    issue: ${issue.reason}`);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
