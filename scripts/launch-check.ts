import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { getPages, getSite } from "../src/lib/content";
import { getMedia, NO_ILLUSTRATIVE_PREFIXES } from "../src/lib/media";

// Contact details published by Solar Galaxy (solargalaxy.com.au), which the old WordPress site reused.
const FOREIGN_PHONES = ["1300339596"];
const FOREIGN_TEXT = [
  "solargalaxy",
  "solar galaxy",
  "mlc centre",
  "19-29 martin place",
  "805/220 collins street",
  "10 eagle street",
  "202/37 barrack street",
  "3/55 gawler place",
  "broadhurst road",
  "19 memorial avenue",
];

const root = process.cwd();
const problems: string[] = [];
const site = getSite();

const digits = (value: string) => value.replace(/\D/g, "").replace(/^61/, "0");
if (FOREIGN_PHONES.includes(digits(site.phoneDisplay)) || FOREIGN_PHONES.includes(digits(site.phoneE164))) {
  problems.push(`content/site.json phone ${site.phoneDisplay} belongs to Solar Galaxy`);
}
if (site.email && /solargalaxy/i.test(site.email)) problems.push(`content/site.json email ${site.email} belongs to Solar Galaxy`);
for (const office of site.offices) {
  const address = office.addressLines.join(", ").toLowerCase();
  const hit = FOREIGN_TEXT.find((fragment) => address.includes(fragment));
  if (hit) problems.push(`Office ${office.slug} address matches Solar Galaxy (${hit})`);
}

const hasForeignPhone = (text: string) => FOREIGN_PHONES.some((phone) => text.replace(/[\s-]/g, "").includes(phone));
const foreignText = (text: string) => FOREIGN_TEXT.find((fragment) => text.toLowerCase().includes(fragment));

for (const file of walk(path.join(root, "content"), [".json", ".mdx"])) {
  if (file.endsWith("site.json")) continue;
  const text = readFileSync(file, "utf8");
  if (hasForeignPhone(text)) problems.push(`${path.relative(root, file)} contains the Solar Galaxy phone number`);
  const hit = foreignText(text);
  if (hit) problems.push(`${path.relative(root, file)} contains Solar Galaxy text (${hit})`);
}

const built = walk(path.join(root, "out"), [".html", ".txt", ".xml"]);
const tainted = built.filter((file) => {
  const text = readFileSync(file, "utf8");
  return hasForeignPhone(text) || foreignText(text) !== undefined;
});
if (built.length === 0) problems.push("out/ is empty. Run npm run build first");
else if (tainted.length) problems.push(`${tainted.length} of ${built.length} built files in out/ contain Solar Galaxy details, e.g. ${path.relative(root, tainted[0])}`);

if (!site.credentials.abn) problems.push("ABN is missing in content/site.json credentials");
else if (!/^\d{2} ?\d{3} ?\d{3} ?\d{3}$/.test(site.credentials.abn)) problems.push(`ABN ${site.credentials.abn} is not 11 digits`);
if (!site.credentials.cecAccreditation) problems.push("Clean Energy Council accreditation number is missing in content/site.json");
if (site.credentials.licences.length === 0) problems.push("No electrical contractor licences in content/site.json");

const configPath = process.env.CEG_CONFIG || path.join(root, "ceg-private", "config.php");
if (!existsSync(configPath)) {
  problems.push(`Private config not found at ${path.relative(root, configPath)} (copy php/config.example.php)`);
} else {
  const config = readFileSync(configPath, "utf8");
  if (config.includes("replace-with-a-long-random-string")) problems.push("Private config still uses the example lead_secret");
  if (!/'app_env'\s*=>\s*'production'/.test(config)) problems.push("Private config app_env is not 'production'");
}

const media = getMedia();
for (const page of getPages()) {
  if (page.image && media[page.image]?.illustrative && NO_ILLUSTRATIVE_PREFIXES.some((prefix) => page.path.startsWith(prefix))) {
    problems.push(`${page.path} uses illustrative image ${page.image}`);
  }
}

if (problems.length) {
  console.error(`Launch check failed (${problems.length}):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("Launch check passed");

function walk(dir: string, extensions: string[]): string[] {
  if (!existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walk(full, extensions));
    else if (extensions.some((extension) => entry.endsWith(extension))) files.push(full);
  }
  return files;
}
