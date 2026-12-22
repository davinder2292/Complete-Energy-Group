import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { getMedia, MEDIA_WIDTHS } from "../src/lib/media";

const sourceDir = path.join(process.cwd(), "content", "media", "source");
const outDir = path.join(process.cwd(), "public", "media", "generated");

export async function optimiseImages(): Promise<number> {
  if (!existsSync(sourceDir)) return 0;
  const media = getMedia();
  const files = readdirSync(sourceDir).filter((file) => /\.(png|jpe?g|webp|tiff)$/i.test(file));
  mkdirSync(outDir, { recursive: true });
  for (const file of files) {
    const entry = media[file];
    if (!entry) throw new Error(`Missing entry for content/media/source/${file} in content/media/alts.json`);
    const source = path.join(sourceDir, file);
    const meta = await sharp(source).metadata();
    if (meta.width !== entry.width || meta.height !== entry.height) {
      throw new Error(`${file} is ${meta.width}x${meta.height}, alts.json says ${entry.width}x${entry.height}`);
    }
    const base = file.replace(/\.[^.]+$/, "");
    const sourceTime = statSync(source).mtimeMs;
    for (const width of MEDIA_WIDTHS) {
      for (const format of ["webp", "avif"] as const) {
        const target = path.join(outDir, `${base}-${width}.${format}`);
        if (existsSync(target) && statSync(target).mtimeMs > sourceTime) continue;
        const pipeline = sharp(source).resize({ width, withoutEnlargement: true });
        const encoded = format === "webp" ? pipeline.webp({ quality: 72 }) : pipeline.avif({ quality: 52, effort: 5 });
        await encoded.toFile(target);
      }
    }
  }
  return files.length;
}

if (process.argv[1]?.endsWith("image-pipeline.ts")) {
  optimiseImages()
    .then((count) => console.log(`optimised ${count} images`))
    .catch((error: unknown) => {
      console.error(error);
      process.exit(1);
    });
}
