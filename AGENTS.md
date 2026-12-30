# Portfolio Agent Notes

## Site Gist
- Personal portfolio for Piyush Chauhan, being rebuilt as a 3D, space-themed scroll journey on the `revamp/space-3d` branch.
- Story: one cloud of grey particles escapes a black hole and becomes everything else (face, skills, career, projects, a final star).
- Stack: Vite, React 19, TypeScript, Tailwind CSS v4, three.js with react-three-fiber and drei, Lenis, GSAP, and `react-icons`.
- Package workflow: npm is the active workflow; preserve `package-lock.json` and do not switch to Bun.

## Visual Style
- Near-black cosmos, bone-white text and grey dots. Colours and text sizes are theme tokens in `src/index.css`.
- Hover, focus and selection use the pale gold of the last star (`starlight`, `halo`). Orange appears only inside the canvas.
- Anything clickable must look clickable before hover. Links use `star-link` (a fine line; on hover a gold one draws across with a star at its tip), plus `Arrow` if they leave the site. Icons use `icon-link`, screenshots `ProjectPicture`, the main button `horizon-button`.
- Emporia's lowercase is small, so sizes run larger than usual: body 20-22px, nothing under 18px. Leave letter-spacing at 0 except on the hero name, or its ligatures break.
- Large serif display type from `public/font/emporia-roman.otf`.
- Text and links are always real HTML over a dark area, never drawn in the canvas or placed over the face.
- No sound, ship controls, HUD clutter, or 3D text.

## Page Structure
- Entry composition lives in `src/App.tsx`. Pages render in this order: `Hero`, `About`, `Experience`, `Projects`, `Contact`.
- Social links are centralized in `src/components/Icons.tsx`.
- Project content lives in `src/utils/projectsInfo.ts`; extend this data instead of hardcoding project details in `Projects.tsx`.
- Skills live in `src/utils/skillsInfo.ts` (each group is a constellation) and jobs in `src/utils/rolesInfo.ts` (each job is a planet).
- Three `featured` projects get full screens and the rest go in a grid. On wide screens the featured ones are pinned and move left to right as the visitor scrolls down; phones and reduced motion get a vertical stack. Each has a `planet` (kind and colour) in `projectsInfo.ts`.

## Content Notes
- Blyss: Software Engineer, Feb 2026 - Present. Responsible for the website, portals and apps. Keep the description general; do not add product details from the résumé.
- Wylo: March 2025 - Feb 2026. We Credit: Feb 2025 - April 2025.
- Piyush will supply updated projects later; until then keep the current ones.
- The public address is https://piyusss11.netlify.app. It is written into the link preview tags in `index.html`, and `public/preview.jpg` is the preview card (a capture of the hero at 1200x630).
- The hero portrait is made from a photo of Piyush in a suit, head to hips.
- The source photos, their depth maps and the résumé must never be committed or served.

## Validation
- Run `npm run lint` after code changes and `npm run build` before handoff.
- For visual changes, check desktop and mobile sizes, reduced motion, and a browser without WebGL.
