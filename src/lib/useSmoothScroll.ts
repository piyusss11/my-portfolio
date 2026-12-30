import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

let lenis: Lenis | null = null;

// The page scrolls on window. Touch scrolling stays native.
export const useSmoothScroll = (enabled: boolean) => {
  useEffect(() => {
    if (!enabled) return;
    lenis = new Lenis({ autoRaf: true });
    return () => {
      lenis?.destroy();
      lenis = null;
    };
  }, [enabled]);
};

export const scrollToElement = (element: HTMLElement) => {
  if (lenis) lenis.scrollTo(element);
  else element.scrollIntoView();
};

export const scrollToY = (y: number) => {
  if (lenis) lenis.scrollTo(y);
  else window.scrollTo(0, y);
};
