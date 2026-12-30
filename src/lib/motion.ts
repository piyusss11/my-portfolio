import { useSyncExternalStore } from "react";

// Motion is off when the visitor's system asks for reduced motion, and can be
// switched either way from the page.
const query = window.matchMedia("(prefers-reduced-motion: reduce)");
let choice: boolean | null = null;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());
query.addEventListener("change", notify);

const isPaused = () => choice ?? query.matches;

export const togglePaused = () => {
  choice = !isPaused();
  notify();
};

export const usePaused = () =>
  useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, isPaused);
