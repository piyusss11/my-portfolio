import { useSyncExternalStore } from "react";

// "hole": the black hole is on screen and the page is hidden behind it.
// "open": the page is showing and particles are forming the portrait.
type Phase = "hole" | "open";

const SEEN_KEY = "intro-seen";
// If the 3D scene has not started by now, show the page without the opening.
const START_LIMIT_MS = 4500;

const wasSeen = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return false;
  }
};

const shouldPlay =
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !window.location.hash &&
  !wasSeen();

const markSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Private mode: the opening simply plays again next time.
  }
};

// The #section is removed from the address after arriving, so remember the visit now or
// a refresh would play the opening halfway down the page.
if (window.location.hash) markSeen();

let phase: Phase = shouldPlay ? "hole" : "open";
const listeners = new Set<() => void>();

export const openPage = () => {
  if (phase === "open") return;
  phase = "open";
  window.clearTimeout(startLimit);
  skipEvents.forEach((name) => window.removeEventListener(name, openPage));
  markSeen();
  listeners.forEach((listener) => listener());
};

export const introStarted = () => window.clearTimeout(startLimit);

// Any sign that the visitor wants to get going skips the opening.
const skipEvents = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
let startLimit = 0;
if (shouldPlay) {
  startLimit = window.setTimeout(openPage, START_LIMIT_MS);
  skipEvents.forEach((name) =>
    window.addEventListener(name, openPage, { passive: true }),
  );
}

export const useIntroPhase = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => phase,
  );
