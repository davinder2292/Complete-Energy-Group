import { getPages, getSite } from "../src/lib/content";

const key = process.env.INDEXNOW_KEY;
if (!key) {
  console.log("INDEXNOW_KEY is not set. Generate a key, publish it at /{key}.txt, then rerun.");
  process.exit(0);
}
const site = getSite();
const host = new URL(site.url).host;
const urls = getPages()
  .filter((page) => !page.noindex)
  .map((page) => new URL(page.path, `${site.url}/`).toString());
const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ host, key, keyLocation: `${site.url}/${key}.txt`, urlList: urls }),
});
console.log(`IndexNow ${response.status}`);
if (!response.ok) process.exit(1);
