#!/usr/bin/env tsx
/**
 * Register domains on Dynadot. SPENDS MONEY. Dry run unless --confirm is passed.
 *
 * Usage:
 *   export DYNADOT_API_KEY=... DYNADOT_API_SECRET=...
 *   npx tsx scripts/register-domains.ts --in=infra/domains.txt                 # dry run: balance + plan
 *   npx tsx scripts/register-domains.ts --in=infra/domains.txt --confirm       # buys them
 *
 * Flags:
 *   --in=path            the final pick, one domain per line (required)
 *   --years=1            registration length (default 1)
 *   --contact-id=123     Dynadot contact id for all four roles (default: account default contact)
 *   --coupon=CODE        Dynadot coupon / sale code
 *   --out=path           registered domains, one per line (default infra/registered.txt next to --in)
 *   --confirm            actually register
 *
 * Registers one domain per call, 0.5s apart, privacy "full". Never retried on error:
 * a failed call is logged and skipped so nothing is bought twice. Re-run with the
 * failures only after checking the Dynadot dashboard.
 */

import { dirname, join } from "path";
import { dynadot, hasFlag, parseFlag, readComDomains, sleep, writeOut } from "./_lib";

async function main() {
  const args = process.argv.slice(2);
  const inPath = parseFlag(args, "--in");
  if (!inPath) {
    console.error("Usage: --in=domains.txt [--years=1] [--contact-id=N] [--coupon=CODE] [--confirm]");
    process.exit(1);
  }
  const years = Number(parseFlag(args, "--years") ?? 1);
  const contactId = parseFlag(args, "--contact-id");
  const coupon = parseFlag(args, "--coupon");
  const outPath = parseFlag(args, "--out") ?? join(dirname(inPath), "registered.txt");
  const domains = readComDomains(inPath);

  const info = await dynadot("GET", "/restful/v2/accounts/info");
  console.log(`Dynadot account balance: ${JSON.stringify(info?.data?.account_info?.balance_list ?? info?.data ?? info)}`);
  console.log(`About to register ${domains.length} domain(s) for ${years} year(s), privacy full:`);
  for (const d of domains) console.log(`  ${d}`);

  if (!hasFlag(args, "--confirm")) {
    console.log("\nDry run. Check the balance covers the total, then re-run with --confirm.");
    return;
  }

  const done: string[] = [];
  const failed: string[] = [];
  for (const d of domains) {
    const domain: Record<string, unknown> = { duration: years, privacy: "full" };
    if (contactId) {
      for (const role of ["registrant", "admin", "tech", "billing"]) domain[`${role}_contact_id`] = Number(contactId);
    }
    const body: Record<string, unknown> = { domain, currency: "usd" };
    if (coupon) body.coupon_code = coupon;
    try {
      const res = await dynadot("POST", `/restful/v2/domains/${d}/register`, body, false);
      console.log(`  registered ${d} (expires ${res?.data?.expiration_date ?? "?"})`);
      done.push(d);
    } catch (e: any) {
      console.error(`  FAILED ${d}: ${e.message}`);
      failed.push(d);
    }
    await sleep(500);
  }

  writeOut(outPath, done.join("\n") + "\n");
  console.log(`\n${done.length} registered -> ${outPath}`);
  if (failed.length) console.log(`${failed.length} failed (check the dashboard before retrying): ${failed.join(", ")}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
