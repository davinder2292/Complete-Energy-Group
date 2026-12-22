import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "out");

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else if (entry.endsWith(".html")) files.push(full);
  }
  return files;
}

function hashes(pattern: RegExp, html: string): string[] {
  const values: string[] = [];
  for (const match of html.matchAll(pattern)) {
    const body = match[1]?.trim();
    if (!body) continue;
    values.push(`'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`);
  }
  return values;
}

const scriptPattern = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
const stylePattern = /<style[^>]*>([\s\S]*?)<\/style>/gi;

for (const file of walk(outDir)) {
  const html = readFileSync(file, "utf8");
  const scriptSrc = ["'self'", ...hashes(scriptPattern, html), "https://challenges.cloudflare.com", "https://www.googletagmanager.com", "https://www.google-analytics.com"].join(" ");
  const styleSrc = ["'self'", ...hashes(stylePattern, html)].join(" ");
  const policy = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    `style-src ${styleSrc}`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: https://www.google-analytics.com",
    "font-src 'self'",
    "connect-src 'self' https://challenges.cloudflare.com https://www.google-analytics.com https://region1.google-analytics.com",
    "frame-src https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy.replace(/"/g, "&quot;")}" />`;
  const next = html.includes("Content-Security-Policy") ? html : html.replace("<head>", `<head>${meta}`);
  writeFileSync(file, next);
}

const gone = `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><title>Gone | Complete Energy Group</title></head><body><main><h1>This address has been retired.</h1><p><a href="/">Return to Complete Energy Group</a></p></main></body></html>`;
writeFileSync(path.join(outDir, "410.html"), gone);
console.log("csp hashes applied");
