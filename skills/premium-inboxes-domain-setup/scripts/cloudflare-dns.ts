#!/usr/bin/env tsx
/**
 * Move registered domains onto Cloudflare DNS so Premium Inboxes can configure them.
 * Creates one Cloudflare zone per domain, then points the domain's Dynadot nameservers at it.
 *
 * Usage:
 *   export DYNADOT_API_KEY=... DYNADOT_API_SECRET=... CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=...
 *   npx tsx scripts/cloudflare-dns.ts --in=infra/registered.txt --confirm    # create zones + switch NS
 *   npx tsx scripts/cloudflare-dns.ts --in=infra/registered.txt --check      # zone status, read-only
 *
 * Flags:
 *   --in=path     one domain per line (required)
 *   --confirm     create zones and change nameservers (without it: dry run)
 *   --check       only report each zone's status (pending / active)
 *
 * Zones go "active" once Cloudflare sees its nameservers, usually 15 minutes to a few hours.
 * Do not place the Premium Inboxes order until every zone is active.
 */

import { cloudflare, dynadot, hasFlag, parseFlag, readComDomains, requireEnv, sleep } from "./_lib";

async function findZone(name: string): Promise<any | null> {
  const res = await cloudflare("GET", `/zones?name=${encodeURIComponent(name)}`);
  return Array.isArray(res) && res.length ? res[0] : null;
}

async function main() {
  const args = process.argv.slice(2);
  const inPath = parseFlag(args, "--in");
  if (!inPath) {
    console.error("Usage: --in=registered.txt [--confirm | --check]");
    process.exit(1);
  }
  const domains = readComDomains(inPath);

  if (hasFlag(args, "--check")) {
    let active = 0;
    for (const d of domains) {
      const z = await findZone(d);
      const status = z ? z.status : "no zone";
      if (status === "active") active++;
      console.log(`  ${d.padEnd(32)} ${status}`);
    }
    console.log(`\n${active}/${domains.length} active`);
    return;
  }

  const { CLOUDFLARE_ACCOUNT_ID } = requireEnv("CLOUDFLARE_ACCOUNT_ID");
  if (!hasFlag(args, "--confirm")) {
    console.log(`Dry run. Would create ${domains.length} Cloudflare zone(s) and switch their Dynadot nameservers:`);
    for (const d of domains) console.log(`  ${d}`);
    console.log("\nRe-run with --confirm.");
    return;
  }

  for (const d of domains) {
    try {
      let zone = await findZone(d);
      if (!zone) zone = await cloudflare("POST", "/zones", { name: d, account: { id: CLOUDFLARE_ACCOUNT_ID }, type: "full" });
      const ns: string[] = zone.name_servers ?? [];
      if (ns.length < 2) throw new Error(`zone has no nameservers yet: ${JSON.stringify(zone).slice(0, 200)}`);
      await dynadot("PUT", `/restful/v2/domains/${d}/nameservers`, { nameserver_list: ns });
      console.log(`  ${d} -> ${ns.join(", ")} (zone ${zone.status})`);
    } catch (e: any) {
      console.error(`  FAILED ${d}: ${e.message}`);
    }
    await sleep(500);
  }
  console.log("\nWait at least 15 minutes, then run with --check until every zone is active.");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
