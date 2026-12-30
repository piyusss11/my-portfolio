# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Visual style, content rules, and the validation checklist live in AGENTS.md, imported here:

@AGENTS.md

## Commands

- `npm run dev`: Vite dev server, exposed on the LAN (`--host`), useful for checking on a phone
- `npm run build`: type-checks with `tsc -b`, then builds to `dist/`
- `npm run lint`: ESLint over the repo
- `npm run preview`: serve the production build
- `node scripts/build-face.mjs <photo> <depth-map>`: regenerate the particle portrait in `public/face`. The inputs are local, gitignored files.
- `node scripts/build-images.mjs`: make the small WebP screenshots in `public/images/web` that the site loads. Run it after adding a PNG or JPEG to `public/images`, then use its name without the extension as `image` in `projectsInfo.ts`.

There is no test runner. Use npm; `package-lock.json` is the only lock file.

## Architecture

There is no router. `App.tsx` renders one fixed WebGL canvas (`src/scene/Backdrop.tsx`) behind ordinary HTML sections. The page scrolls on `window`, smoothed by Lenis; do not add CSS scroll snap, which Lenis does not support.

- **Scroll drives the canvas without React state.** Scene components read `window.scrollY` inside `useFrame` and write to shader uniforms. Keep per-frame values in refs or uniforms.
- **The scene is lazy-loaded** so text appears before three.js arrives. If WebGL is missing or the scene throws, `App.tsx` drops the canvas and the hero shows `public/face/still.webp`.
- **Motion can be paused** by the system's reduced-motion setting or the nav button (`src/lib/motion.ts`). When paused, Lenis is off and the canvas uses `frameloop="demand"`, redrawing only on scroll, so every scene component needs a still version for `paused`.
- **The address stays clean.** `useSectionLinks` handles every `#section` link: it scrolls, moves focus and leaves the URL alone. Shared `/#work` links still open there, then the hash is removed. Lenis's own `anchors` option is off so the two do not compete.
- **The canvas ignores pointer events** because it sits behind the page. Listen on `window` for pointer effects.

### Opening

`src/lib/intro.ts` holds one phase: `hole` while the black hole plays, then `open`. It plays once per browser session, and never with reduced motion or a `#section` link. Any scroll, key or tap skips it, and it gives up if the scene has not started within 4.5 seconds. To replay it, clear `intro-seen` from session storage.

The disc of the black hole breaks into grains, and those same grains become the portrait. This only works while the two agree on where the disc is:

- `introPose.ts` is the single timeline and camera pose. `Timekeeper` in `Scene.tsx` advances the clock before anything else reads it in a frame; `BlackHole.tsx` and `Face.tsx` both call `poseAt`.
- `BlackHole.tsx` traces light paths in a shader (`blackHoleShader.ts`) at reduced resolution, drawn behind the particles. It stays in the centre and draws no stars of its own: it is transparent where nothing blocks the view, so `Stars` shows through and nothing jumps when it fades. It lowers its own quality when frames run long and ends the opening if the lowest quality is still too slow.
- `Face.tsx` places each grain on the disc with a formula that approximates the same light bending. Changing the disc's tilt, radii, speed or colour in one shader means changing it in the other (colour is shared through `discColour`).
- The disc is evenly lit on purpose. Real discs are brighter on one side, but on the page that looked like a shadow.

### Particle portrait

`scripts/build-face.mjs` writes a compact binary (int16 xyz, uint8 tone, uint8 size) that `src/scene/faceData.ts` decodes. `CROP`, `HEAD` and `subjectDepth` in the script are tuned to one photo; retune them when it changes. It should read as loose particles, not a halftone photo: tone is carried by how closely dots cluster (`DENSITIES` in the script), so keep the gaps irregular and `dotSize` in `Scene.tsx` well below the tightest gap. `Face.tsx` blends each dot between a scattered star position and its place in the face.

### Projects

`SidewaysProjects` in `Projects.tsx` is a tall runway with a `position: sticky` screen inside; scroll position sets the track's `translateX`. No GSAP pin is involved. The sticky screen uses `overflow: clip`, not `hidden`, so focusing a link in an off-screen project cannot scroll it sideways; focus handling moves the page instead.

Planets (`Planet.tsx`, `planetData.ts`) read each project's DOM position from `src/lib/projectPanels.ts` every frame, so they follow the HTML in the sideways and stacked layouts alike. To feature a different project, set `featured` and `planet` in `projectsInfo.ts`.

### Skills, jobs and the last star

These follow the same pattern as the project planets: the HTML lays out empty boxes, registers them with `anchorTo` (`src/lib/anchors.ts`), and the canvas draws into them. `src/scene/placement.ts` turns page pixels into world units and decides how gathered each thing is. Each section takes a `flat` prop and draws a simple CSS or SVG version when there is no canvas.

- `Constellations.tsx`: star positions are percentages in `skillsInfo.ts`, shared by the HTML labels and the shader. Keep each `label` on the outer side of its star so lines never cross text.
- `Planet.tsx` draws both project and job planets; a `Place` function tells it where to be. `Orbit.tsx` draws the curve through the three job planets and expects exactly three.
- The last star is made of the portrait's own particles: `Face.tsx` pulls them in with `uCollapse`, and `StarGlow.tsx` adds only the light. The glow writes zero alpha on purpose, because the canvas is transparent and any alpha there shows as a dark square.

`Precompile` in `Scene.tsx` compiles the later sections' shaders after the opening, so scrolling to them does not stutter.

### Version pins

`three` stays below 0.188 because `postprocessing`, planned for later effects, does not accept 0.188. `react` stays below 19.4 because react-three-fiber 9 requires it.
