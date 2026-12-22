import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { getPages, getRedirects, getSite } from "../src/lib/content";
import { ogImagePath } from "../src/lib/seo";
import { optimiseImages } from "./image-pipeline";

const root = process.cwd();
const publicDir = path.join(root, "public");

async function main(): Promise<void> {
  const pages = getPages();
  const site = getSite();
  writeLlms(pages, site.url, site.name);
  writeHtaccess();
  copyPhp();
  await writeBrand();
  await writeOg(pages);
  writeManifest(site.name);
  const images = await optimiseImages();
  console.log(`prepared ${pages.length} pages and ${images} images`);
}

function writeLlms(pages: { path: string; title: string; description: string; noindex: boolean }[], url: string, name: string): void {
  const lines = [
    `# ${name}`,
    "",
    "> Australian solar, battery and business energy design. Calculators are planning tools. Quotes are written designs.",
    "",
    "## Pages",
    ...pages
      .filter((page) => !page.noindex)
      .map((page) => `- [${page.title}](${new URL(page.path, `${url}/`).toString()}): ${page.description}`),
    "",
  ];
  writeFileSync(path.join(publicDir, "llms.txt"), lines.join("\n"));
}

function writeHtaccess(): void {
  const redirects = getRedirects();
  const permanent = redirects.permanent
    .map((rule) => {
      const source = rule.from.replace(/^\/|\/$/g, "");
      return `RewriteRule ^${source}/?$ ${rule.to} [R=301,L]`;
    })
    .join("\n");
  const gone = redirects.gone
    .map((rule) => {
      const source = rule.replace(/^\/|\/$/g, "");
      return `RewriteRule ^${source}/?$ - [G,L]`;
    })
    .join("\n");
  const body = `Options -Indexes
DirectoryIndex index.html

<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !https [NC]
RewriteCond %{HTTP_HOST} !^localhost [NC]
RewriteCond %{HTTP_HOST} !^127\\.0\\.0\\.1 [NC]
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]
RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]
RewriteRule ^ https://%1%{REQUEST_URI} [R=301,L]

RewriteRule ^wp-admin - [F,L]
RewriteRule ^wp-login\\.php$ - [F,L]
RewriteRule ^xmlrpc\\.php$ - [F,L]
RewriteRule ^wp-content - [F,L]
RewriteRule ^wp-includes - [F,L]
RewriteRule ^ceg-private - [F,L]
RewriteRule ^api/(lib|data|sql|bin|config) - [F,L]
RewriteRule "(^|/)\\.(?!well-known)" - [F,L]

${permanent}
${gone}

RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]
RewriteCond %{REQUEST_URI} !/$
RewriteRule ^(.+)$ /$1/ [R=301,L]
</IfModule>

ErrorDocument 404 /404.html
ErrorDocument 410 /410.html

<IfModule mod_headers.c>
Header always set Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" env=HTTPS
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()"
Header always set X-Frame-Options "DENY"
Header always set Cross-Origin-Opener-Policy "same-origin"
Header always set Content-Security-Policy "frame-ancestors 'none'"
Header always set X-Permitted-Cross-Domain-Policies "none"
</IfModule>

<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml
</IfModule>

<IfModule mod_headers.c>
<FilesMatch "\\.(css|js|svg|woff2|avif|webp|png|jpg|jpeg|gif|ico)$">
Header set Cache-Control "public, max-age=31536000, immutable"
</FilesMatch>
<FilesMatch "\\.(html|txt|xml)$">
Header set Cache-Control "public, max-age=300, must-revalidate"
</FilesMatch>
</IfModule>

<FilesMatch "\\.(php|ini|log|sql)$">
# PHP endpoints opt in by living in /api and not matching the deny rule above.
</FilesMatch>
`;
  writeFileSync(path.join(publicDir, ".htaccess"), body);
}

function copyPhp(): void {
  const destination = path.join(publicDir, "api");
  rmSync(destination, { recursive: true, force: true });
  mkdirSync(destination, { recursive: true });
  cpSync(path.join(root, "php", "api"), destination, { recursive: true });
  cpSync(path.join(root, "php", "lib"), path.join(destination, "lib"), { recursive: true });
  cpSync(path.join(root, "php", "data"), path.join(destination, "data"), { recursive: true });
  cpSync(path.join(root, "php", "sql"), path.join(destination, "sql"), { recursive: true });
  cpSync(path.join(root, "php", "bin"), path.join(destination, "bin"), { recursive: true });
  cpSync(path.join(root, "php", "config.example.php"), path.join(destination, "config.example.php"));
}

async function writeBrand(): Promise<void> {
  const logo = path.join(publicDir, "brand", "logo-black.png");
  const { data, info } = await sharp(logo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const columns: number[] = [];
  for (let x = 0; x < info.width; x += 1) {
    for (let y = 0; y < info.height; y += 4) {
      if (data[(y * info.width + x) * 4 + 3] > 20) {
        columns.push(x);
        break;
      }
    }
  }
  let split = columns[columns.length - 1];
  for (let index = 1; index < columns.length; index += 1) {
    if (columns[index] - columns[index - 1] > 15) {
      split = columns[index - 1];
      break;
    }
  }
  const left = Math.max(0, columns[0] - 8);
  const size = split - left + 16;
  const mark = await sharp(logo)
    .extract({ left, top: 20, width: Math.min(size, info.width - left), height: info.height - 40 })
    .resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  await sharp(mark).resize(32, 32).png().toFile(path.join(publicDir, "icon.png"));
  await sharp(mark).resize(192, 192).png().toFile(path.join(publicDir, "icon-192.png"));
  await sharp(mark).resize(180, 180).png().toFile(path.join(publicDir, "apple-touch-icon.png"));
  const maskable = await sharp({
    create: { width: 512, height: 512, channels: 4, background: "#0B1F1A" },
  })
    .composite([{ input: await sharp(mark).resize(360, 360).png().toBuffer(), gravity: "centre" }])
    .png()
    .toBuffer();
  await sharp(maskable).toFile(path.join(publicDir, "icon-512.png"));
  const generated = path.join(publicDir, "media", "generated");
  mkdirSync(generated, { recursive: true });
  await sharp(logo).resize({ width: 320 }).webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(generated, "logo-header.webp"));
}

async function writeOg(pages: { path: string; h1: string }[]): Promise<void> {
  const logo = await sharp(path.join(publicDir, "brand", "logo-white.png")).resize({ width: 420 }).png().toBuffer();
  for (const page of pages) {
    const relative = ogImagePath(page.path);
    const file = path.join(publicDir, relative);
    mkdirSync(path.dirname(file), { recursive: true });
    const lines = wrap(page.h1, 28).map((line, index) => `<text x="72" y="${250 + index * 62}" fill="#F6F4EE" font-size="54" font-family="Georgia, serif">${escapeXml(line)}</text>`);
    const svg = `<svg width="1040" height="360" xmlns="http://www.w3.org/2000/svg">${lines.join("")}</svg>`;
    await sharp({ create: { width: 1200, height: 630, channels: 4, background: "#0B1F1A" } })
      .composite([
        { input: logo, top: 56, left: 72 },
        { input: Buffer.from(svg), top: 180, left: 0 },
      ])
      .png()
      .toFile(file);
  }
}

function writeManifest(name: string): void {
  writeFileSync(
    path.join(publicDir, "site.webmanifest"),
    JSON.stringify(
      {
        name,
        short_name: "CEG",
        start_url: "/",
        display: "standalone",
        background_color: "#F6F4EE",
        theme_color: "#0B1F1A",
        lang: "en-AU",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
      },
      null,
      2,
    ),
  );
}

function wrap(value: string, width: number): string[] {
  const words = value.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > width && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

function escapeXml(value: string): string {
  return value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char] ?? char);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
