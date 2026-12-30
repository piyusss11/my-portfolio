import { RefObject, use, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { featuredProjects } from "../utils/projectsInfo";
import { openPage, useIntroPhase } from "../lib/intro";
import { roles } from "../utils/rolesInfo";
import BlackHole from "./BlackHole";
import Constellations from "./Constellations";
import Face from "./Face";
import Orbit from "./Orbit";
import Planet from "./Planet";
import StarGlow from "./StarGlow";
import Stars from "./Stars";
import { loadFace } from "./faceData";
import { besideProject, besideRole } from "./placement";
import { CAMERA_FOV, CAMERA_Z, FINISHED_AT, IntroClock, OPEN_AT, RELEASE_AT } from "./introPose";

const isSmall = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
// Largest particle diameter in portrait units (the portrait is 2 units tall).
const dotSize = isSmall ? 0.0105 : 0.0082;
const face = loadFace(isSmall ? "sm" : "lg");
// Rendering above 1x keeps the dots round and even on standard displays.
const startDpr = isSmall ? 1.5 : 1.75;

// Radius relative to the project's screenshot.
const PROJECT_PLANET_SIZE = { pair: 0.42, ringed: 0.42, moons: 0.45 } as Record<string, number>;

const projectPlanets = featuredProjects.flatMap(({ id, planet }, index) =>
  planet
    ? [{ ...planet, id, place: besideProject(index, PROJECT_PLANET_SIZE[planet.kind] ?? 0.42, isSmall) }]
    : [],
);
const rolePlanets = roles.map(({ company, planet }, index) => ({
  ...planet,
  id: company,
  place: besideRole(index),
  density: 0.8 * planet.size ** 1.6 * (isSmall ? 0.4 : 1),
}));

// Prepares the shaders of later sections, so scrolling to them does not stutter.
const Precompile = () => {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    gl.compileAsync(scene, camera).catch(() => {});
  }, [gl, scene, camera]);
  return null;
};

// While motion is paused the canvas only redraws when the page moves.
const RedrawOnScroll = () => {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const redraw = () => invalidate();
    redraw();
    window.addEventListener("scroll", redraw, { passive: true });
    const layout = new ResizeObserver(redraw);
    layout.observe(document.body);
    return () => {
      window.removeEventListener("scroll", redraw);
      layout.disconnect();
    };
  }, [invalidate]);
  return null;
};

interface TimekeeperProps {
  clock: RefObject<IntroClock>;
  open: boolean;
  paused: boolean;
}

// Advances the opening before anything reads it in the same frame.
const Timekeeper = ({ clock, open, paused }: TimekeeperProps) => {
  useFrame((_, delta) => {
    const c = clock.current;
    if (paused) {
      c.elapsed = FINISHED_AT;
      return;
    }
    if (open && c.skippedAt === null && c.elapsed < OPEN_AT) {
      // Skipped before the hole was drawn, or a repeat visit: go straight to the
      // moment the grains are released.
      if (!c.running) c.elapsed = RELEASE_AT;
      c.running = true;
      c.skippedAt = c.elapsed;
    }
    // Follow real time, so a slow device drops frames instead of playing longer.
    if (c.running) c.elapsed = Math.min(FINISHED_AT, c.elapsed + Math.min(delta, 0.5));
    if (!open && c.elapsed >= OPEN_AT) openPage();
  }, -1);
  return null;
};

const Scene = ({ paused }: { paused: boolean }) => {
  const data = use(face);
  const [dpr, setDpr] = useState(startDpr);
  const open = useIntroPhase() === "open";
  const [holeGone, setHoleGone] = useState(open);
  const clock = useRef<IntroClock>({
    elapsed: 0,
    running: false,
    skippedAt: null,
    holeShown: false,
  });

  return (
    <Canvas
      camera={{ fov: CAMERA_FOV, position: [0, 0, CAMERA_Z], near: 0.1, far: 40 }}
      dpr={dpr}
      flat
      frameloop={paused ? "demand" : "always"}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
    >
      <Timekeeper clock={clock} open={open} paused={paused} />
      {paused ? (
        <RedrawOnScroll />
      ) : (
        // The black hole manages its own resolution, so judge the page after it.
        holeGone && <PerformanceMonitor onDecline={() => setDpr(1)} />
      )}
      <Stars count={isSmall ? 1200 : 3200} paused={paused} />
      <Face clock={clock} data={data} dotSize={dotSize} paused={paused} />
      <Constellations paused={paused} small={isSmall} />
      <Orbit paused={paused} />
      {rolePlanets.map(({ id, place, kind, colour, density, light }) => (
        <Planet
          colour={colour}
          density={density}
          key={id}
          kind={kind}
          light={light}
          ambient={0.2}
          looseness={3.2}
          paused={paused}
          place={place}
          small={isSmall}
        />
      ))}
      {projectPlanets.map(({ id, place, kind, colour }) => (
        <Planet
          colour={colour}
          density={isSmall ? 0.5 : 1}
          key={id}
          kind={kind}
          paused={paused}
          place={place}
          small={isSmall}
        />
      ))}
      <StarGlow paused={paused} />
      {holeGone && <Precompile />}
      {!holeGone && (
        <BlackHole clock={clock} onGone={() => setHoleGone(true)} small={isSmall} />
      )}
    </Canvas>
  );
};

export default Scene;
