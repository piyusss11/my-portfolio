import { useEffect, useState } from "react";
import Nav from "./components/Nav";
import { openPage, useIntroPhase } from "./lib/intro";
import { usePaused } from "./lib/motion";
import { useSectionLinks } from "./lib/useSectionLinks";
import { useSmoothScroll } from "./lib/useSmoothScroll";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Experience from "./pages/Experience";
import Hero from "./pages/Hero";
import Projects from "./pages/Projects";
import Backdrop from "./scene/Backdrop";

const supportsWebGL = () => {
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(context);
};

function App() {
  const paused = usePaused();
  const [has3D, setHas3D] = useState(supportsWebGL);
  const inHole = useIntroPhase() === "hole";
  useSmoothScroll(!paused);
  useSectionLinks();

  // Without the scene there is no opening to wait for.
  useEffect(() => {
    if (!has3D) openPage();
  }, [has3D]);

  return (
    <>
      {has3D && <Backdrop onError={() => setHas3D(false)} paused={paused} />}
      {inHole && (
        <button
          className="star-link star-link--quiet fixed bottom-6 right-6 z-50 cursor-pointer px-4 py-3 text-meta"
          onClick={openPage}
          type="button"
        >
          Skip intro
        </button>
      )}
      <div
        className={`transition-opacity duration-1000 ease-out ${inHole ? "pointer-events-none opacity-0" : "opacity-100"}`}
      >
        <Nav paused={paused} />
        <main>
          <Hero showStill={!has3D} />
          <About flat={!has3D} />
          <Experience flat={!has3D} />
          <Projects paused={paused} />
          <Contact flat={!has3D} />
        </main>
      </div>
    </>
  );
}

export default App;
