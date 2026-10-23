#!/usr/bin/env tsx
/**
 * Report Premium Inboxes orders and email accounts. Read-only.
 *
 * Usage:
 *   export PREMIUM_INBOXES_API_TOKEN=...
 *   npx tsx scripts/pi-status.ts                              # orders: status, issues, inbox counts
 *   npx tsx scripts/pi-status.ts --accounts --out=infra/inboxes.csv   # every inbox: email,domain,status
 *
 * Order responses include inbox passwords. This script never prints or writes them.
 */

import { hasFlag, parseFlag, pi, writeOut } from "./_lib";

async function main() {
  const args = process.argv.slice(2);

  if (hasFlag(args, "--accounts")) {
    const res = await pi("GET", "/client/email-account");
    const accounts: any[] = res?.emailAccounts ?? [];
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
