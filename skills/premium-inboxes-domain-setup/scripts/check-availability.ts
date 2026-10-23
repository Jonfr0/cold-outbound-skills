#!/usr/bin/env tsx
/**
 * Check candidate domains on Dynadot (bulk search with prices). Read-only, costs nothing.
 *
 * Usage:
 *   export DYNADOT_API_KEY=... DYNADOT_API_SECRET=...
 *   npx tsx scripts/check-availability.ts --in=infra/candidates.txt --max-price=15 --out=infra/available.csv
 *
 * Flags:
 *   --in=path          one domain per line (required)
 *   --max-price=15     drop anything priced above this, in USD (default 15)
 *   --batch=50         domains per request (default 50)
 *   --out=path         CSV: domain,available,price (default: stdout)
 */

import { dynadot, parseFlag, readDomains, sleep, writeOut } from "./_lib";

function pickPrice(r: any): number | null {
  // Field name for the registration price isn't pinned in the docs; take the first numeric price-like field.
  for (const k of ["price", "registration_price", "register_price", "Price"]) {
    const v = r[k];
    if (v != null && !Number.isNaN(parseFloat(String(v).replace(/[^0-9.]/g, "")))) return parseFloat(String(v).replace(/[^0-9.]/g, ""));
  }
  return null;
}

async function main() {
  const args = process.argv.slice(2);
  const inPath = parseFlag(args, "--in");
  if (!inPath) {
    console.error("Usage: --in=candidates.txt [--max-price=15] [--batch=50] [--out=available.csv]");
    process.exit(1);
  }
  const maxPrice = Number(parseFlag(args, "--max-price") ?? 15);
  const batch = Number(parseFlag(args, "--batch") ?? 50);
  const domains = readDomains(inPath);

  const rows: string[] = ["domain,available,price"];
  let available = 0;
  let printedShape = false;
  for (let i = 0; i < domains.length; i += batch) {
    const chunk = domains.slice(i, i + batch);
    // Commas must stay literal: the signature covers the exact query string.
    const q = `domain_name_list=${chunk.join(",")}&show_price=true&currency=usd&timeout=30`;
    const res = await dynadot("GET", `/restful/v2/domains/bulk_search?${q}`);
    const list: any[] = res?.data?.domain_result_list ?? [];
    if (!printedShape && list[0]) {
      console.error(`  first result shape: ${JSON.stringify(list[0])}`);
      printedShape = true;
    }
    for (const r of list) {
      const isAvail = String(r.available).toLowerCase() === "yes";
      const price = pickPrice(r);
      const ok = isAvail && (price == null || price <= maxPrice);
      if (ok) available++;
      rows.push(`${r.domain_name},${ok ? "yes" : isAvail ? "over-cap" : "no"},${price ?? ""}`);
    }
    console.error(`  checked ${Math.min(i + batch, domains.length)}/${domains.length}`);
    await sleep(1000);
  }

  const text = rows.join("\n") + "\n";
  const out = parseFlag(args, "--out");
  if (out) writeOut(out, text);
  else process.stdout.write(text);
  console.error(`${available} of ${domains.length} available at or under $${maxPrice}${out ? ` -> ${out}` : ""}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
