// Where each featured project currently is on the page. The planets in the canvas
// read this every frame, so they follow the HTML in any layout.
export interface ProjectPanel {
  panel: HTMLElement;
  picture: HTMLElement;
}

export const projectPanels: (ProjectPanel | null)[] = [];
