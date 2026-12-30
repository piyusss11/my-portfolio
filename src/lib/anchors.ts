// The HTML boxes that the canvas draws into. Scene components read their position
// every frame, so the 3D follows the page in any layout.
export const anchors = {
  skills: [] as (HTMLElement | null)[],
  roles: [] as (HTMLElement | null)[],
  star: [] as (HTMLElement | null)[],
};

// For use as a ref: ref={anchorTo("roles", 0)}
export const anchorTo =
  (name: keyof typeof anchors, index = 0) =>
  (element: HTMLElement | null) => {
    anchors[name][index] = element;
  };
