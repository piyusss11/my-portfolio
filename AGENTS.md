# Portfolio Agent Notes

## Site Gist
- Personal portfolio for Piyush Chauhan, built as a dark, full-screen snap-scroll React site.
- Stack: Vite, React 18, TypeScript, Tailwind CSS v4, GSAP ScrollTrigger, and `react-icons`.
- Package workflow: npm is the active workflow; preserve `package-lock.json` and do not switch to Bun.

## Visual Style
- Overall feel: cinematic dark canvas, large custom serif display type from `public/font/emporia-roman.otf`, soft glass blur, orange/red/white gradient shapes, sparse navigation.
- Layout pattern: each major page is a `.panel` with `h-screen` and `snap-start`, inside `.wrapper` with vertical snap scrolling.
- Colors: keep the dominant base near `#1b1b1b`, white text, low-opacity white borders/fills, and orange hover/accent states.
- UI shape language: rounded cards/buttons, blurred glass layers, clean spacing, and restrained motion.

## Page Structure
- Entry composition lives in `src/App.tsx`.
- Pages render in this order: `Hero`, `About`, `Experience`, `Projects`, `Contact`.
- Social links and project action icons are centralized in `src/components/Icons.tsx`.
- Project content lives in `src/utils/projectsInfo.ts`; prefer extending this data instead of hardcoding project details in `Projects.tsx`.

## Animation Notes
- GSAP ScrollTrigger tracks `.panel` sections and toggles right-side bullet state.
- `Navbar` owns the initial page entrance animations for nav, gradient shapes, bullets, and hero text.
- Preserve `.wrapper` as the scroll container when changing page layouts, otherwise ScrollTrigger defaults can break.

## Current Content Notes
- Experience should show Blyss as the current company: Lead Frontend Engineer, Feb 2026 - Present.
- Wylo should be historical: March 2025 - Feb 2026.
- The Work page uses project screenshots from `public/images` and external GitHub/live/Loom links.
- The Work page should stay as a horizontal project shelf so the section does not create inner vertical scroll.
- On mobile, Experience cards should also use horizontal snap scrolling so the page remains one viewport tall.
- The left social sidebar should stay hidden on mobile.
- The final page is a polished contact close with phone, email, and social links; do not add a large "Start a Project" circle unless the layout is redesigned around it.

## Validation
- Run `npm run lint` after code changes.
- Run `npm run build` before handoff.
- For visual changes, inspect Work and Contact at mobile and desktop sizes and confirm section snap scrolling still feels intact.

## UI Improvement Suggestions
- Add section anchors and turn the menu icon into useful navigation.
- Add accessible labels to every social and project action link.
- Keep project cards clearer by showing stack tags, status, and distinct GitHub/live/video actions.
- Tighten mobile spacing on full-screen sections so content never feels clipped, and avoid inner vertical scrolling inside `.panel` sections unless absolutely necessary.
- Add richer metadata later: custom favicon, page title, description, and Open Graph image.
- Replace the starter Vite README with portfolio-specific documentation.
