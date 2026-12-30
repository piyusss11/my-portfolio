import { MathUtils } from "three";

// One timeline drives both the black hole and the particles, so the grains of
// the disc and the drawn disc always agree. Seconds since the hole appeared.
export const RELEASE_AT = 2.1;
export const OPEN_AT = 3.5;
export const FINISHED_AT = 7;

// The disc lets go from left to right: how long after RELEASE_AT its right edge
// follows its left.
export const SWEEP_SECONDS = 0.8;

export interface IntroClock {
  elapsed: number;
  running: boolean;
  // When the visitor skipped, or null if the opening is playing normally.
  skippedAt: number | null;
  // False on repeat visits, where only the grains are shown.
  holeShown: boolean;
}

export const CAMERA_Z = 8;
export const CAMERA_FOV = 35;
export const HALF_VIEW = Math.tan(MathUtils.degToRad(CAMERA_FOV / 2));
export const FOCAL = 1.05;

const { clamp, lerp, smoothstep } = MathUtils;

// Where the finished portrait stands, in world units.
export const portraitLayout = (width: number, height: number) => {
  const viewWidth = (2 * HALF_VIEW * CAMERA_Z * width) / height;
  const upright = width < height;
  return {
    upright,
    scale: upright ? Math.min(1.9, viewWidth * 0.8) : 2.42,
    x: upright ? 0 : Math.min(viewWidth * 0.24, 2.5),
    y: upright ? 0.45 : -0.3,
  };
};

// The disc spins up as it lets go of its matter.
export const discTime = (elapsed: number) => {
  const after = Math.max(0, elapsed - RELEASE_AT);
  return elapsed + (1.2 * after * after) / (1 + after);
};

export const poseAt = (clock: IntroClock, width: number, height: number) => {
  const { elapsed, skippedAt, holeShown } = clock;
  const layout = portraitLayout(width, height);
  const drift = clamp(elapsed / RELEASE_AT, 0, 1);
  const approach = smoothstep(elapsed, 1.9, 3.9);
  // The hole never leaves the centre. Without it, on repeat visits, the ring of
  // grains starts where the portrait will stand, clear of the text.
  const aside = skippedAt !== null && !holeShown ? 1 : 0;
  const unit = (2 * HALF_VIEW * CAMERA_Z * Math.min(width, height)) / height;
  return {
    distance: lerp(21 - 3.5 * drift, 15.5, approach),
    roll: -0.28 + 0.06 * drift + 0.25 * approach,
    time: discTime(elapsed),
    shiftX: (aside * layout.x) / unit,
    shiftY: (aside * layout.y) / unit,
  };
};
