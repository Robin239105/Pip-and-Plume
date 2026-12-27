// Makes every photo in photos/ ready for the site: `npm run photos` after adding or replacing one.
import { mkdir, readdir, readFile } from "node:fs/promises";
import sharp from "sharp";

const widths = JSON.parse(await readFile("src/lib/photo-widths.json", "utf8"));
await mkdir("public/photos", { recursive: true });
for (const file of (await readdir("photos")).filter((f) => f.endsWith(".webp"))) {
  await Promise.all(widths.map((w) =>
    sharp(`photos/${file}`).resize({ width: w, withoutEnlargement: true }).avif({ quality: 55, effort: 4 }).toFile(`public/photos/${file.replace(".webp", "")}-${w}.avif`)));
}
