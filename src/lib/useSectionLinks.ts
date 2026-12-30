import { useEffect } from "react";
import { scrollToElement } from "./useSmoothScroll";

const findTarget = (hash: string) => (hash.length > 1 ? document.getElementById(hash.slice(1)) : null);

const clearHash = () =>
  window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);

// Links to a section scroll there without adding #section to the address, so a refresh
// keeps the visitor's place. The links stay real: they can be copied or opened in a new
// tab, and an address that does carry a #section opens there and is then tidied up.
export const useSectionLinks = () => {
  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      const target = link && findTarget(link.hash);
      if (!target) return;
      event.preventDefault();
      scrollToElement(target);
      // Keyboard and screen reader users continue from the section, as with a normal link.
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    };

    const arrive = () => {
      const target = findTarget(window.location.hash);
      if (!target) return;
      target.scrollIntoView();
      // Text moves a little when the font arrives, so settle once more after it.
      document.fonts.ready.then(() => {
        target.scrollIntoView();
        clearHash();
      });
    };

    arrive();
    document.addEventListener("click", click);
    window.addEventListener("hashchange", arrive);
    return () => {
      document.removeEventListener("click", click);
      window.removeEventListener("hashchange", arrive);
    };
  }, []);
};
