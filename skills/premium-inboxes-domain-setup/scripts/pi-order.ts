#!/usr/bin/env tsx
/**
 * Place a Premium Inboxes order for Google Workspace inboxes on domains hosted on Cloudflare.
 * SPENDS MONEY. Dry run (prints the payload with credentials masked) unless --confirm is passed.
 *
 * Usage:
 *   export PREMIUM_INBOXES_API_TOKEN=... CLOUDFLARE_LOGIN_EMAIL=... CLOUDFLARE_LOGIN_PASSWORD=...
 *   npx tsx scripts/pi-order.ts --in=infra/registered.txt --limit=1                 # dry run, 1-domain test
 *   npx tsx scripts/pi-order.ts --in=infra/registered.txt --limit=1 --confirm       # test order
 *   npx tsx scripts/pi-order.ts --in=infra/registered.txt --skip=1 --confirm        # the rest
 *
 * Flags:
 *   --in=path                  domains, one per line (required; every zone must be active)
 *   --inboxes-per-domain=2     default 2
 *   --first-name / --last-name sender persona (default SENDER_FIRST_NAME / SENDER_LAST_NAME)
 *   --prefixes=jon,jon.f       mailbox usernames per domain, one per inbox (required)
 *   --forward-to=www.x.com     where the sending domains redirect (forwardedDomain)
 *   --profile-picture=URL      public image URL for the inbox avatar
 *   --sequencer=smartlead|none connect inboxes to Smartlead (needs SMARTLEAD_LOGIN_EMAIL/PASSWORD) or not (default none)
 *   --limit=N / --skip=N       slice the domain list (test with --limit=1 first)
 *   --coupon=CODE              Premium Inboxes coupon
 *   --insured                  set the order's insured flag (ask Premium Inboxes what it covers first)
 *   --confirm                  send the order
 */

import { dirname, join } from "path";
import { hasFlag, mask, parseFlag, pi, readComDomains, requireEnv, writeOut } from "./_lib";

async function main() {
  const args = process.argv.slice(2);
  const inPath = parseFlag(args, "--in");
  const prefixes = (parseFlag(args, "--prefixes") ?? "").split(",").map((p) => p.trim()).filter(Boolean);
  const perDomain = Number(parseFlag(args, "--inboxes-per-domain") ?? 2);
  if (!inPath || prefixes.length < perDomain) {
    console.error("Usage: --in=registered.txt --prefixes=a,b (one per inbox on each domain) [--forward-to=...] [--limit=1] [--confirm]");
    process.exit(1);
  }
  const firstName = parseFlag(args, "--first-name") ?? process.env.SENDER_FIRST_NAME;
  const lastName = parseFlag(args, "--last-name") ?? process.env.SENDER_LAST_NAME;
  if (!firstName || !lastName) {
    console.error("Set --first-name/--last-name or SENDER_FIRST_NAME/SENDER_LAST_NAME (a real person's name).");
    process.exit(1);
  }
  const { CLOUDFLARE_LOGIN_EMAIL, CLOUDFLARE_LOGIN_PASSWORD } = requireEnv("CLOUDFLARE_LOGIN_EMAIL", "CLOUDFLARE_LOGIN_PASSWORD");

  const skip = Number(parseFlag(args, "--skip") ?? 0);
  const limit = parseFlag(args, "--limit");
  let domains = readComDomains(inPath).slice(skip);
  if (limit) domains = domains.slice(0, Number(limit));
  if (!domains.length) {
    console.error("No domains left after --skip/--limit.");
    process.exit(1);
  }

  const payload: Record<string, any> = {
    emailProvider: "Google",
    hosting: { platform: "Cloudflare", username: CLOUDFLARE_LOGIN_EMAIL, password: CLOUDFLARE_LOGIN_PASSWORD },
    // The API types this as one string. Comma-separated is an assumption: the 1-domain test order confirms it.
    domains: domains.join(","),
    numberOfInboxes: domains.length * perDomain,
    inboxesPerDomain: perDomain,
    prefixVariants: prefixes.slice(0, perDomain),
    emailFirstName: firstName,
    emailLastName: lastName,
  };
  const forwardTo = parseFlag(args, "--forward-to");
  if (forwardTo) payload.forwardedDomain = forwardTo;
  const picture = parseFlag(args, "--profile-picture");
  if (picture) payload.profilePictureLink = picture;
  const coupon = parseFlag(args, "--coupon");
  if (coupon) payload.coupon = coupon;
  if (hasFlag(args, "--insured")) payload.insured = true;

  if ((parseFlag(args, "--sequencer") ?? "none") === "smartlead") {
    const { SMARTLEAD_LOGIN_EMAIL, SMARTLEAD_LOGIN_PASSWORD } = requireEnv("SMARTLEAD_LOGIN_EMAIL", "SMARTLEAD_LOGIN_PASSWORD");
    // Warmup stays off here: /smartlead-inbox-manager applies the plan's own warmup settings afterwards.
    payload.sequencer = { platform: "Smartlead", username: SMARTLEAD_LOGIN_EMAIL, password: SMARTLEAD_LOGIN_PASSWORD, enableWarmup: false };
  }

  const shown = JSON.parse(JSON.stringify(payload));
  shown.hosting.password = mask(shown.hosting.password);
  if (shown.sequencer) shown.sequencer.password = mask(shown.sequencer.password);
  console.log(`Order: ${payload.numberOfInboxes} Google inbox(es) on ${domains.length} domain(s)`);
  console.log(JSON.stringify(shown, null, 2));

  if (!hasFlag(args, "--confirm")) {
    console.log("\nDry run. Review the payload, then re-run with --confirm. Start with --limit=1.");
    return;
  }

  // Long-running (30-45s) and never retried: a retried purchase can double-charge.
  const res = await pi("POST", "/client/purchase", payload, false, 180_000);
  const outPath = join(dirname(inPath), `pi-order-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeOut(outPath, JSON.stringify({ domains, response: res }, null, 2));
  console.log(`\nOrder placed. Response saved to ${outPath}`);
  console.log("Track it with: npx tsx scripts/pi-status.ts");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
