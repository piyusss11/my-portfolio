import { MathUtils } from "three";
import { anchors } from "../lib/anchors";
import { projectPanels } from "../lib/projectPanels";
import { CAMERA_Z, HALF_VIEW } from "./introPose";

const { clamp, smoothstep } = MathUtils;

// Converts page pixels to world units on the plane at depth z.
export const screenPlane = (width: number, height: number, z = 0) => {
  const unit = (2 * HALF_VIEW * (CAMERA_Z - z)) / height;
  return {
    unit,
    x: (pixels: number) => (pixels - width / 2) * unit,
    y: (pixels: number) => (height / 2 - pixels) * unit,
  };
};

export interface Placement {
  // Centre and radius in page pixels.
  x: number;
  y: number;
  radius: number;
  // 0 while scattered, 1 once gathered.
  form: number;
  // Direction away from the words, and where they end, in clip space.
  text: [number, number, number];
}

export type Place = (width: number, height: number) => Placement | null;

// Behind a featured project's screenshot, a little above it and lagging it slightly.
export const besideProject =
  (index: number, size: number, small: boolean): Place =>
  (width, height) => {
    const spot = projectPanels[index];
    if (!spot) return null;
    const panel = spot.panel.getBoundingClientRect();
    const picture = spot.picture.getBoundingClientRect();
    const sideways = Math.abs(panel.left / width);
    const vertical = Math.abs((picture.top + picture.height / 2) / height - 0.5);
    // The copy is left of the screenshot, or under it when they are stacked.
    const beside = picture.left > panel.left + width * 0.25;
    return {
      x: picture.left + picture.width / 2 - panel.left * 0.2,
      y: picture.top + picture.height / 2 - picture.width * (small ? 0.14 : 0.04),
      radius: picture.width * size,
      form: (1 - smoothstep(sideways, 0.12, 0.8)) * (1 - smoothstep(vertical, 0.42, 0.95)),
      text: beside
        ? [1, 0, (picture.left / width) * 2 - 1]
        : [0, 1, 1 - (picture.bottom / height) * 2],
    };
  };

export const besideRole =
  (index: number): Place =>
  (_, height) => {
    const box = anchors.roles[index]?.getBoundingClientRect();
    if (!box) return null;
    const y = box.top + box.height / 2;
    return {
      x: box.left + box.width / 2,
      y,
      radius: box.width / 2,
      form: 1 - smoothstep(Math.abs(y / height - 0.5), 0.4, 0.75),
      text: [0, 0, -9],
    };
  };

// The star in the contact section, and how far the dust has fallen into it.
export const finalStar = (height: number) => {
  const element = anchors.star[0];
  const section = element?.closest("section");
  if (!element || !section) return null;
  const arrived = 1 - section.getBoundingClientRect().top / height;
  if (arrived <= 0) return null;
  const box = element.getBoundingClientRect();
  return {
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
    radius: box.width * 0.17,
    collapse: clamp((arrived - 0.3) / 0.6, 0, 1),
  };
};
