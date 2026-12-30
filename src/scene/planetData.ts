import type { PlanetKind } from "../utils/projectsInfo";

// Which part of the planet a particle belongs to; matches the vertex shader.
const BODY = { main: 0, companion: 1, ring: 2, bridge: 3 };

export interface PlanetData {
  positions: Float32Array;
  bodies: Float32Array;
  tones: Float32Array;
  tints: Float32Array;
  seeds: Float32Array;
}

const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

const noise = (x: number, y: number, z: number) => {
  const [ix, iy, iz] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const [fx, fy, fz] = [x - ix, y - iy, z - iz].map((f) => f * f * (3 - 2 * f));
  let sum = 0;
  for (let c = 0; c < 8; c++) {
    const [a, b, d] = [c & 1, (c >> 1) & 1, c >> 2];
    sum +=
      (a ? fx : 1 - fx) * (b ? fy : 1 - fy) * (d ? fz : 1 - fz) * hash(ix + a, iy + b, iz + d);
  }
  return sum;
};

const clouds = (x: number, y: number, z: number) =>
  noise(x, y, z) * 0.55 + noise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + noise(x * 4.3, y * 4.3, z * 4.3) * 0.15;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const step = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Brightness and share of the accent colour at a point on the surface.
const surfaces: Record<PlanetKind, (x: number, y: number, z: number) => [number, number]> = {
  pair: (x, y, z) => {
    const land = step(0.38, 0.62, clouds(x * 2.2 + 5, y * 2.2, z * 2.2));
    return [0.3 + 0.7 * land, 0.35 + 0.6 * land];
  },
  ringed: (x, y, z) => {
    const band = Math.sin(y * 15 + clouds(x * 1.6, y * 5, z * 1.6) * 6) * 0.5 + 0.5;
    return [0.25 + 0.75 * band, 0.2 + 0.7 * band];
  },
  moons: (x, y, z) => {
    const ridge = 1 - Math.abs(clouds(x * 2.6 + 9, y * 2.6, z * 2.6) * 2 - 1);
    const vein = step(0.72, 0.97, ridge);
    return [0.28 + 0.72 * vein, 0.15 + 0.85 * vein];
  },
  storm: (x, y, z) => {
    const bend = clouds(x * 1.8 + 3, y * 1.8, z * 1.8) * 5;
    const swirl = Math.sin(y * 7 + bend * 2) * 0.5 + 0.5;
    return [0.35 + 0.65 * swirl, 0.3 + 0.6 * swirl];
  },
  banded: (x, y, z) => {
    const band = step(0.3, 0.7, Math.sin(y * 11 + clouds(x * 2, y * 2, z * 2) * 2) * 0.5 + 0.5);
    return [0.35 + 0.65 * band, 0.6];
  },
  craters: (x, y, z) => {
    const pit = step(0.5, 0.62, clouds(x * 3.4 + 20, y * 3.4, z * 3.4));
    return [1 - 0.7 * pit, 0.6];
  },
};

// looseness is how far particles stray from an even spacing.
export const buildPlanet = (kind: PlanetKind, density: number, looseness: number): PlanetData => {
  const points: number[][] = [];
  const add = (body: number, x: number, y: number, z: number, tone: number, tint: number) =>
    points.push([x, y, z, body, tone, tint, Math.random()]);

  // Evenly spread candidates, thinned where the surface is dark.
  const sphere = (body: number, candidates: number, surface: (typeof surfaces)[PlanetKind]) => {
    const jitter = looseness / Math.sqrt(candidates);
    for (let i = 0; i < candidates; i++) {
      const y = clampUnit(1 - (2 * (i + 0.5)) / candidates + (Math.random() - 0.5) * jitter);
      const angle = i * 2.399963 + (Math.random() - 0.5) * jitter;
      const r = Math.sqrt(1 - y * y);
      const [x, z] = [Math.cos(angle) * r, Math.sin(angle) * r];
      const [tone, tint] = surface(x, y, z);
      if (Math.random() < 0.25 + 0.75 * tone) add(body, x, y, z, tone, tint);
    }
  };
  const clampUnit = (v: number) => Math.min(0.9999, Math.max(-0.9999, v));

  sphere(BODY.main, Math.round(11000 * density), surfaces[kind]);

  if (kind === "pair") {
    sphere(BODY.companion, Math.round(3200 * density), (x, y, z) => {
      const land = step(0.35, 0.65, clouds(x * 2 + 30, y * 2, z * 2));
      return [0.45 + 0.55 * land, 0.12];
    });
    for (let i = 0; i < 900 * density; i++) {
      add(BODY.bridge, Math.random(), gaussian(), gaussian(), 0.5 + 0.5 * Math.random(), 0.6);
    }
  }
  if (kind === "ringed") {
    for (let i = 0; i < 6500 * density; i++) {
      const t = Math.random();
      const r = 1.42 + t * 0.95;
      const gap = step(0.03, 0.06, Math.abs(t - 0.58)) * (0.35 + 0.65 * noise(r * 22, 0, 3));
      if (Math.random() > gap) continue;
      const angle = Math.random() * Math.PI * 2;
      add(BODY.ring, Math.cos(angle) * r, gaussian() * 0.006, Math.sin(angle) * r, 0.35 + 0.5 * gap, 0.25 + 0.4 * t);
    }
  }
  if (kind === "moons") {
    sphere(BODY.companion, Math.round(700 * density), () => [0.85, 0.1]);
    for (const [radius, amount] of [[1.36, 420], [1.62, 300]]) {
      for (let i = 0; i < amount * density; i++) {
        const angle = Math.random() * Math.PI * 2;
        add(BODY.ring, Math.cos(angle) * radius, 0, Math.sin(angle) * radius, 0.55, 0.6);
      }
    }
  }

  const pick = (...columns: number[]) => {
    const out = new Float32Array(points.length * columns.length);
    points.forEach((point, i) => columns.forEach((c, k) => (out[i * columns.length + k] = point[c])));
    return out;
  };
  return {
    positions: pick(0, 1, 2),
    bodies: pick(3),
    tones: pick(4),
    tints: pick(5),
    seeds: pick(6),
  };
};

const gaussian = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
