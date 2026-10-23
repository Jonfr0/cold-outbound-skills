#!/usr/bin/env tsx
/**
 * Check .com candidates on Dynadot (bulk search with prices). Read-only, costs nothing.
 *
 * Usage:
 *   export DYNADOT_API_KEY=... DYNADOT_API_SECRET=...
 *   npx tsx scripts/check-availability.ts --in=infra/candidates.txt --max-price=15 --out=infra/available.csv
 *
 * Flags:
 *   --in=path          one .com domain per line (required)
 *   --max-price=15     drop anything whose 1-year registration or renewal is above this, in USD (default 15)
 *   --batch=5          domains per request (default 5, the cap at Dynadot's base price level)
 *   --out=path         CSV: domain,available,price,renewal (1-year USD; default: stdout)
 *
 * Dynadot limits, learned from live runs:
 *   - Domains per request depend on the account's price level (5 at the base level). If a request
 *     is refused for being too large, the script reads the allowed maximum from the error,
 *     shrinks the batch and retries that chunk.
 *   - The `timeout` query parameter is refused (401) outside Dynadot's canary test, so it is never sent.
 *   - Prices sit in price_list[], one row per term; the "(price/1 year)" row is used.
 *   - 1 second between requests.
 */

import { dynadot, parseFlag, readComDomains, sleep, writeOut } from "./_lib";

function oneYear(r: any): { reg: number | null; renew: number | null } {
  const list: any[] = r.price_list ?? [];
  const row = list.find((p) => /\b1 year\b/.test(p.unit ?? "")) ?? list[0];
  const num = (v: any) => (v == null || v === "" ? null : parseFloat(String(v).replace(/[^0-9.]/g, "")));
  return { reg: num(row?.registration_price), renew: num(row?.renewal_price) };
}

/** "…permits a maximum of 5 domains per request." -> 5 */
function allowedMax(message: string): number | null {
  const m = message.match(/maximum of (\d+) domains/i);
  return m ? Number(m[1]) : null;
}

async function main() {
  const args = process.argv.slice(2);
  const inPath = parseFlag(args, "--in");
  if (!inPath) {
    console.error("Usage: --in=candidates.txt [--max-price=15] [--batch=5] [--out=available.csv]");
    process.exit(1);
  }
  const maxPrice = Number(parseFlag(args, "--max-price") ?? 15);
  let batch = Math.max(1, Number(parseFlag(args, "--batch") ?? 5));
  const domains = readComDomains(inPath);

  const rows: string[] = ["domain,available,price,renewal"];
  let available = 0;
  let i = 0;
  while (i < domains.length) {
    const chunk = domains.slice(i, i + batch);
    // Commas must stay literal: the signature covers the exact query string.
    const q = `domain_name_list=${chunk.join(",")}&show_price=true&currency=usd`;
    let res: any;
    try {
      res = await dynadot("GET", `/restful/v2/domains/bulk_search?${q}`);
    } catch (e: any) {
      const max = allowedMax(e.message);
      if (max && max < chunk.length) {
        console.error(`  Dynadot allows ${max} domains per request; shrinking the batch from ${batch} to ${max}.`);
        batch = max;
        await sleep(1000);
        continue; // retry the same chunk, smaller
      }
      throw e;
    }

    const list: any[] = res?.data?.domain_result_list ?? [];
    for (const r of list) {
      const isAvail = String(r.available).toLowerCase() === "yes";
      const { reg, renew } = oneYear(r);
      const withinCap = (reg == null || reg <= maxPrice) && (renew == null || renew <= maxPrice);
      const ok = isAvail && withinCap;
      if (ok) available++;
      rows.push(`${r.domain_name},${ok ? "yes" : isAvail ? "over-cap" : "no"},${reg ?? ""},${renew ?? ""}`);
    }
    i += chunk.length;
    console.error(`  checked ${i}/${domains.length}`);
    await sleep(1000);
  }

  const text = rows.join("\n") + "\n";
  const out = parseFlag(args, "--out");
  if (out) writeOut(out, text);
  else process.stdout.write(text);
  console.error(`${available} of ${domains.length} available with registration and renewal at or under $${maxPrice}${out ? ` -> ${out}` : ""}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
