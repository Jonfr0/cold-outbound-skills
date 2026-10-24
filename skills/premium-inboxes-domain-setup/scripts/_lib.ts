/**
 * Shared utilities for premium-inboxes-domain-setup scripts.
 * Three APIs: Dynadot (registrar), Cloudflare (DNS host), Premium Inboxes (Google inboxes).
 */

import { createHmac, randomUUID } from "crypto";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { dirname } from "path";

export const DYNADOT_BASE = "https://api.dynadot.com";
export const CLOUDFLARE_BASE = "https://api.cloudflare.com/client/v4";
export const PI_BASE = "https://api.premiuminboxes.com/api";

export function requireEnv(...names: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  const missing = names.filter((n) => !process.env[n]);
  if (missing.length) {
    console.error(`Missing env var(s): ${missing.join(", ")}`);
    process.exit(1);
  }
  for (const n of names) out[n] = process.env[n]!;
  return out;
}

export function parseFlag(args: string[], flag: string, defaultValue?: string): string | undefined {
  const arg = args.find((a) => a.startsWith(`${flag}=`));
  return arg ? arg.split("=").slice(1).join("=") : defaultValue;
}

export function hasFlag(args: string[], flag: string): boolean {
  return args.includes(flag);
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** One domain per line; blank lines and # comments ignored; lowercased and de-duplicated. */
export function readDomains(path: string): string[] {
  const lines = readFileSync(path, "utf8").split("\n");
  const seen = new Set<string>();
  for (const raw of lines) {
    const d = raw.split("#")[0].split(",")[0].trim().toLowerCase();
    if (d) seen.add(d);
  }
  return [...seen];
}

/** .com only: .co costs ~3x to renew on Dynadot and other TLDs hurt deliverability. Exits on anything else. */
export function readComDomains(path: string): string[] {
  const domains = readDomains(path);
  const bad = domains.filter((d) => !/^[a-z0-9-]+\.com$/.test(d));
  if (bad.length) {
    console.error(`Only .com domains are allowed. Remove these from ${path}: ${bad.join(", ")}`);
    process.exit(1);
  }
  return domains;
}

export function writeOut(path: string, text: string) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

/** Show the first and last 2 characters only. Never print a credential in full. */
export function mask(value: string | undefined): string {
  if (!value) return "(unset)";
  return value.length <= 6 ? "******" : `${value.slice(0, 2)}******${value.slice(-2)}`;
}

/**
 * Hard rule: this skill never buys anything. Domains and inboxes are bought by hand
 * (Dynadot cart, Premium Inboxes checkout) and only verified here.
 */
const PURCHASE_PATHS = [/\/register\b/, /\/renew\b/, /\/transfer\b/, /\/client\/purchase\b/, /\/client\/order\b/];

function refusePurchase(method: string, pathAndQuery: string) {
  const path = pathAndQuery.split("?")[0];
  if (method !== "GET" && PURCHASE_PATHS.some((p) => p.test(path))) {
    throw new Error(`Refused ${method} ${path}: this skill never buys domains or inboxes. Buy by hand, then verify.`);
  }
}

/** fetch + JSON with backoff on 429/5xx. */
export async function fetchJson(url: string, options: RequestInit = {}, retry = true, timeoutMs = 60_000): Promise<any> {
  for (let attempt = 0; attempt < (retry ? 5 : 1); attempt++) {
    const resp = await fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });
    if (retry && (resp.status === 429 || resp.status >= 500)) {
      const after = Number(resp.headers.get("Retry-After"));
      const wait = after > 0 ? after * 1000 : 1000 * 2 ** attempt;
      console.error(`  [${resp.status}] retry ${attempt + 1}/5 in ${wait}ms`);
      await sleep(wait);
      continue;
    }
    const text = await resp.text();
    if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${text.slice(0, 300)}`);
    return text ? JSON.parse(text) : null;
  }
  throw new Error("Exhausted retries");
}

// ---------------------------------------------------------------- Dynadot (RESTful v2)

/**
 * Dynadot v2 auth: Bearer API key, plus X-Signature = base64(HMAC-SHA256(secret,
 * apiKey \n fullPathAndQuery \n requestId \n body)). Sent on every call; required on transactional ones.
 */
export async function dynadot(method: string, pathAndQuery: string, body?: object, retry = true): Promise<any> {
  refusePurchase(method, pathAndQuery);
  const { DYNADOT_API_KEY, DYNADOT_API_SECRET } = requireEnv("DYNADOT_API_KEY", "DYNADOT_API_SECRET");
  const requestId = randomUUID();
  const bodyText = body ? JSON.stringify(body) : "";
  const toSign = `${DYNADOT_API_KEY}\n${pathAndQuery}\n${requestId}\n${bodyText}`;
  const signature = createHmac("sha256", DYNADOT_API_SECRET).update(toSign).digest("base64");
  const json = await fetchJson(
    `${DYNADOT_BASE}${pathAndQuery}`,
    {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${DYNADOT_API_KEY}`,
        "X-Request-ID": requestId,
        "X-Signature": signature,
      },
      body: bodyText || undefined,
    },
    retry
  );
  // Dynadot can answer HTTP 200 with a failure code in the body.
  if (json && typeof json.code === "number" && json.code !== 200) {
    throw new Error(`Dynadot ${json.code}: ${json.message ?? JSON.stringify(json).slice(0, 300)}`);
  }
  return json;
}

// ---------------------------------------------------------------- Cloudflare

export async function cloudflare(method: string, path: string, body?: object): Promise<any> {
  const { CLOUDFLARE_API_TOKEN } = requireEnv("CLOUDFLARE_API_TOKEN");
  const resp = await fetch(`${CLOUDFLARE_BASE}${path}`, {
    method,
    headers: { Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(60_000),
  });
  const json: any = await resp.json().catch(() => ({}));
  if (!json.success) {
    const errs = (json.errors ?? []).map((e: any) => `${e.code} ${e.message}`).join("; ");
    const err: any = new Error(`Cloudflare ${resp.status}: ${errs || "unknown error"}`);
    err.codes = (json.errors ?? []).map((e: any) => e.code);
    throw err;
  }
  return json.result;
}

// ---------------------------------------------------------------- Premium Inboxes

export async function pi(method: string, path: string, body?: object, retry = true, timeoutMs = 60_000): Promise<any> {
  refusePurchase(method, path);
  const { PREMIUM_INBOXES_API_TOKEN } = requireEnv("PREMIUM_INBOXES_API_TOKEN");
  const headers: Record<string, string> = {
    "x-api-token": PREMIUM_INBOXES_API_TOKEN,
    "Content-Type": "application/json",
  };
  if (process.env.PREMIUM_INBOXES_WORKSPACE_ID) headers["x-workspace-id"] = process.env.PREMIUM_INBOXES_WORKSPACE_ID;
  return fetchJson(`${PI_BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined }, retry, timeoutMs);
}
