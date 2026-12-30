// Makes the small WebP copies of the project screenshots that the site loads.
//
//   node scripts/build-images.mjs
//
// Reads every PNG or JPEG in public/images and writes name-960, name-1280 and
// name-1880 .webp files to public/images/web. Run it after adding a screenshot.
import { mkdir, readdir } from "node:fs/promises";
import { parse } from "node:path";
import sharp from "sharp";

const source = "public/images";
const target = `${source}/web`;
const widths = [960, 1280, 1880];

await mkdir(target, { recursive: true });
const files = (await readdir(source)).filter((file) => /\.(png|jpe?g)$/i.test(file));
await Promise.all(
  files.flatMap((file) =>
    widths.map((width) =>
      sharp(`${source}/${file}`)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 80, effort: 6 })
        .toFile(`${target}/${parse(file).name}-${width}.webp`),
    ),
  ),
);
console.log(`${files.length} screenshots written to ${target}`);
