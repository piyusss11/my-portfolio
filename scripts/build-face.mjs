// Turns a portrait photo into the dot data used by the hero.
//
//   node scripts/build-face.mjs <photo> <depth-map>
//
// The depth map is a greyscale image the same size as the photo (near = bright,
// background = black), e.g. from Depth Anything V2 Small. Both inputs stay out
// of git; only the generated files in public/face are published.
//
// Output, per density: N * int16 x,y,z (scaled by 32767), N * uint8 tone, then
// N * uint8 size.
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const [photo, depthMap] = process.argv.slice(2);
if (!photo || !depthMap) {
  console.error("Usage: node scripts/build-face.mjs <photo> <depth-map>");
  process.exit(1);
}

// Framing for the current photo; retune these three when the photo changes.
const CROP = { left: 330, top: 1048, width: 1880, height: 2780 };
const W = 676;
const H = 1000;
// The head is small in frame, so it gets finer, closer particles. Fractions of
// the crop: centre and radii.
const HEAD = { x: 0.47, y: 0.165, rx: 0.17, ry: 0.19 };
// Depth (0-1) above which a pixel is the subject. It rises down the frame
// because the ground gets nearer to the camera.
const subjectDepth = (y) => 0.32 + 0.44 * smoothstep(0.3, 0.9, y);

// Particles cluster where the face is bright and thin out where it is dark:
// `tight` and `loose` are the gaps between neighbours at each end, in pixels.
const DENSITIES = [
  { name: "lg", tight: 5.6, loose: 15 },
  { name: "sm", tight: 7.2, loose: 18 },
];

const load = async (file) => {
  const { data } = await sharp(file)
    .extract(CROP)
    .resize(W, H)
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });
  return data;
};

const blur = async (field, sigma) => {
  const bytes = Buffer.from(field.map((v) => Math.round(clamp(v) * 255)));
  const out = await sharp(bytes, { raw: { width: W, height: H, channels: 1 } })
    .blur(sigma)
    .extractChannel(0)
    .raw()
    .toBuffer();
  return Array.from(out, (v) => v / 255);
};

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const percentile = (values, p) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(p * (sorted.length - 1))];
};

const rgb = await load(photo);
const depthRgb = await load(depthMap);
const size = W * H;
const luma = new Array(size);
const depth = new Array(size);
for (let i = 0; i < size; i++) {
  luma[i] =
    (0.5 * rgb[i * 3] + 0.42 * rgb[i * 3 + 1] + 0.08 * rgb[i * 3 + 2]) / 255;
  depth[i] = depthRgb[i * 3] / 255;
}

const headness = (x, y) =>
  1 - smoothstep(0.75, 1.1, Math.hypot((x / W - HEAD.x) / HEAD.rx, (y / H - HEAD.y) / HEAD.ry));

const mask = depth.map((d, i) => (d > subjectDepth(i / size) ? 1 : 0));
const inside = (field) => field.filter((_, i) => mask[i]);

const soft = await blur(luma, 1.2);
const wide = await blur(luma, 30);
const edge = await blur(mask, 9);
const lo = percentile(inside(soft), 0.02);
const hi = percentile(inside(soft), 0.97);

const tone = soft.map((v, i) => {
  if (!mask[i]) return 0;
  const x = i % W;
  const y = Math.floor(i / W);
  const head = headness(x, y);
  // Dark cloth needs a bigger lift than skin, and contrast relative to its own
  // brightness, or the folds disappear.
  const lifted = clamp((v - lo) / (hi - lo)) ** (0.95 - 0.4 * (1 - head));
  const local = ((v - wide[i]) / (wide[i] + 0.1)) * (0.36 + 0.06 * head);
  const rim = (1 - smoothstep(0.5, 0.95, edge[i])) * 0.3;
  const fade = 1 - smoothstep(0.74, 1, y / H);
  return clamp(0.08 + (0.62 + 0.2 * head) * lifted + local + rim, 0, 0.94) * fade;
});

const near = percentile(inside(depth), 0.9);
const far = percentile(inside(depth), 0.04);

// Seeded, so rebuilding from the same photo gives the same particles.
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Dart throwing with a gap that depends on tone: irregular, but never clumped.
const scatter = ({ tight, loose }, random) => {
  const order = Uint32Array.from({ length: size }, (_, i) => i);
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const cell = tight / 2;
  const columns = Math.ceil(W / cell);
  const rows = Math.ceil(H / cell);
  const cells = Array.from({ length: columns * rows }, () => []);
  const kept = [];
  for (const i of order) {
    const t = tone[i];
    if (t < 0.09) continue;
    const x = (i % W) + random();
    const y = Math.floor(i / W) + random();
    const even = tight + (loose - tight) * (1 - smoothstep(0.08, 0.8, t)) ** 1.7;
    const gap = even * (0.7 + 0.65 * random()) * (1 - 0.52 * headness(x, y));
    const cx = Math.floor(x / cell);
    const cy = Math.floor(y / cell);
    const reach = Math.ceil(gap / cell);
    let free = true;
    for (let v = Math.max(0, cy - reach); free && v <= Math.min(rows - 1, cy + reach); v++) {
      for (let u = Math.max(0, cx - reach); free && u <= Math.min(columns - 1, cx + reach); u++) {
        free = cells[v * columns + u].every(
          (o) => (o.x - x) ** 2 + (o.y - y) ** 2 >= gap * gap,
        );
      }
    }
    if (!free) continue;
    const point = { x, y, t, i };
    cells[Math.min(rows - 1, cy) * columns + Math.min(columns - 1, cx)].push(point);
    kept.push(point);
  }
  return kept;
};

for (const density of DENSITIES) {
  const { name } = density;
  const random = seeded(11);
  const points = scatter(density, random).map(({ x, y, t, i }) => {
    let px = (x / H - W / H / 2) * 2;
    let py = (0.5 - y / H) * 2;
    let pz = clamp((depth[i] - far) / (near - far), -0.2, 1.1) * 0.62 - 0.31;
    // Let the outline shed particles, more so towards the neck.
    const outline = (1 - smoothstep(0.6, 1, edge[i])) * (1 - 0.6 * headness(x, y));
    const shed = 0.03 + 0.3 * outline + 0.45 * smoothstep(0.62, 0.92, y / H);
    if (random() < shed) {
      const drift = random() ** 2.2 * 0.34;
      const angle = Math.atan2(py * 0.5, px) + (random() - 0.5) * 1.4;
      px += Math.cos(angle) * drift;
      py += Math.sin(angle) * drift;
      pz += (random() - 0.5) * drift * 2;
      t *= 1 - drift * 1.6;
    }
    return [px, py, pz, t, 1 - 0.42 * headness(x, y)];
  });

  const buffer = Buffer.alloc(points.length * 8);
  points.forEach(([x, y, z, t, scale], n) => {
    [x, y, z].forEach((v, k) =>
      buffer.writeInt16LE(Math.round(clamp(v, -1, 1) * 32767), (n * 3 + k) * 2),
    );
    buffer.writeUInt8(Math.round(clamp(t) * 255), points.length * 6 + n);
    buffer.writeUInt8(Math.round(scale * 255), points.length * 7 + n);
  });
  await writeFile(`public/face/${name}.bin`, buffer);
  console.log(name, points.length, "points", Math.round(buffer.length / 1024), "KB");

  if (name === "lg") {
    // Still portrait for visitors without WebGL.
    const S = 1.4;
    const dots = points
      .map(([x, y, , t, scale]) => {
        const cx = ((x / 2 + W / H / 2) * H * S).toFixed(1);
        const cy = ((0.5 - y / 2) * H * S).toFixed(1);
        const r = (S * 2.1 * scale * (0.45 + 0.55 * t)).toFixed(2);
        const g = Math.round(70 + 165 * t);
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgb(${g},${g},${g})"/>`;
      })
      .join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * S}" height="${H * S}">${dots}</svg>`;
    await sharp(Buffer.from(svg), { unlimited: true })
      .webp({ quality: 72 })
      .toFile("public/face/still.webp");
  }
}
