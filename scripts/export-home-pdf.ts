import { mkdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium, type Browser } from "@playwright/test";
import sharp, { type OverlayOptions } from "sharp";

const baseUrl = process.env.EXPORT_BASE_URL ?? "http://127.0.0.1:8099";
const outDir = path.join(process.cwd(), "exports");
const MAX_PDF_PX = 200 * 96;
const MAX_CAPTURE_DEVICE_PX = 12000;
const quality = Number(process.env.EXPORT_JPEG_QUALITY ?? 85);

type View = { name: "Desktop" | "Mobile"; file: string; width: number; height: number; scale: number; mobile: boolean };

const views: View[] = [
  { name: "Desktop", file: "home-desktop.jpg", width: 1440, height: 900, scale: 2, mobile: false },
  { name: "Mobile", file: "home-mobile.jpg", width: 390, height: 844, scale: 3, mobile: true },
];

async function capture(browser: Browser, view: View): Promise<{ data: Buffer; width: number; height: number }> {
  const context = await browser.newContext({
    viewport: { width: view.width, height: view.height },
    deviceScaleFactor: view.scale,
    isMobile: view.mobile,
    hasTouch: view.mobile,
  });
  const page = await context.newPage();
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(view.height * 0.6)) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(250);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1500);
  await page.evaluate(() =>
    Promise.all(
      [...document.images].map((img) => {
        img.loading = "eager";
        return img.complete ? null : new Promise((done) => img.addEventListener("load", done, { once: true }));
      }),
    ),
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const band = Math.floor(MAX_CAPTURE_DEVICE_PX / view.scale);
  const parts: OverlayOptions[] = [];
  for (let top = 0; top < height; top += band) {
    const clip = { x: 0, y: top, width: view.width, height: Math.min(band, height - top) };
    const input = await page.screenshot({ fullPage: true, clip, type: "png", animations: "disabled" });
    parts.push({ input, top: top * view.scale, left: 0 });
  }
  await context.close();
  const data = await sharp({ create: { width: view.width * view.scale, height: height * view.scale, channels: 3, background: "#F6F4EE" } })
    .composite(parts)
    .jpeg({ quality, mozjpeg: true })
    .toBuffer();
  return { data, width: view.width, height };
}

async function main(): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome" });
  const date = new Date().toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
  const pages: string[] = [];
  const sizes: { width: number; height: number }[] = [];
  for (const view of views) {
    const shot = await capture(browser, view);
    writeFileSync(path.join(outDir, view.file), shot.data);
    const caption = 40;
    const ratio = Math.min(1, (MAX_PDF_PX - caption) / shot.height);
    const width = Math.round(shot.width * ratio);
    const height = Math.round(shot.height * ratio) + caption;
    sizes.push({ width, height });
    pages.push(
      `<section style="width:${width}px;height:${height}px"><p>Complete Energy Group, home page preview, ${view.name}, ${date}</p><img src="data:image/jpeg;base64,${shot.data.toString("base64")}" style="width:${width}px;height:${height - caption}px"></section>`,
    );
    console.log(`${view.name}: ${shot.width} x ${shot.height} css px, scale ${ratio.toFixed(2)}`);
  }
  const html = `<!doctype html><html><head><style>
    @page { margin: 0 }
    ${sizes.map((size, index) => `@page p${index} { size: ${size.width}px ${size.height}px }`).join("\n")}
    ${sizes.map((_, index) => `section:nth-of-type(${index + 1}) { page: p${index} }`).join("\n")}
    body { margin: 0; background: #0B1F1A }
    section { break-after: page; overflow: hidden }
    p { margin: 0; height: 40px; line-height: 40px; padding: 0 16px; font: 14px -apple-system, Helvetica, Arial, sans-serif; color: #F6F4EE }
    img { display: block }
  </style></head><body>${pages.join("")}</body></html>`;
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  const file = path.join(outDir, "ceg-home-preview.pdf");
  await page.pdf({ path: file, printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log(`${file} ${(statSync(file).size / 1024 / 1024).toFixed(1)} MB`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
