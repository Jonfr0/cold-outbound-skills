#!/usr/bin/env tsx
/**
 * Generate lookalike .com sending-domain candidates for a brand keyword. No API calls.
 * .com only: on Dynadot .co renews at about 3x the .com price.
 *
 * Usage:
 *   npx tsx scripts/generate-candidates.ts --brand=revprocess --out=infra/candidates.txt
 *
 * Flags:
 *   --brand=word        brand keyword (required), letters and digits only
 *   --tiers=1,2         1 = prefix+brand, 2 = brand+suffix, 3 = prefix+brand+suffix (default 1,2)
 *   --exclude=a.com,b.com  domains never to emit (main brand domains, ones already owned)
 *   --out=path          write one domain per line (default: stdout)
 */

import { parseFlag, writeOut } from "./_lib";

const PREFIXES = [
  "go", "get", "try", "join", "find", "reach", "meet", "use", "hello", "hey",
  "my", "the", "team", "with", "via", "one", "all", "pro", "run", "grow",
];
const SUFFIXES = [
  "hq", "hub", "team", "teams", "group", "works", "flow", "desk", "base",
  "link", "now", "app", "pro", "labs", "direct", "partners", "systems", "online", "today",
];
// Substrings that read as spam or produce unintended words when glued together.
const BLOCKLIST = ["mega", "ultra", "grp", "free", "cash", "deal", "rapist", "sex", "ass", "cum", "nazi", "kill"];

function main() {
  const args = process.argv.slice(2);
  const brand = (parseFlag(args, "--brand") ?? "").toLowerCase();
  if (!/^[a-z0-9]{2,30}$/.test(brand)) {
    console.error("Usage: --brand=<letters/digits> [--tiers=1,2] [--exclude=...] [--out=path]");
    process.exit(1);
  }
  const tiers = new Set((parseFlag(args, "--tiers") ?? "1,2").split(",").map((t) => t.trim()));
  const exclude = new Set((parseFlag(args, "--exclude") ?? "").split(",").map((d) => d.trim().toLowerCase()).filter(Boolean));

  const slds: string[] = [];
  if (tiers.has("1")) for (const p of PREFIXES) slds.push(p + brand);
  if (tiers.has("2")) for (const s of SUFFIXES) slds.push(brand + s);
  if (tiers.has("3")) for (const p of PREFIXES.slice(0, 6)) for (const s of SUFFIXES.slice(0, 6)) slds.push(p + brand + s);

  const out: string[] = [];
  for (const sld of slds) {
    if (sld.length > 20) continue; // shorter reads as a real brand
    if (BLOCKLIST.some((b) => sld.includes(b) && !brand.includes(b))) continue;
    const d = `${sld}.com`;
    if (!exclude.has(d)) out.push(d);
  }
  const unique = [...new Set(out)];
  const text = unique.join("\n") + "\n";
  const path = parseFlag(args, "--out");
  if (path) {
    writeOut(path, text);
    console.error(`Wrote ${unique.length} candidates to ${path}`);
  } else process.stdout.write(text);
}

main();
