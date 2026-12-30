import { CSSProperties, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Arrow from "../components/Arrow";
import ProjectLinks from "../components/ProjectLinks";
import ProjectPicture from "../components/ProjectPicture";
import { projectPanels } from "../lib/projectPanels";
import { scrollToY } from "../lib/useSmoothScroll";
import { featuredProjects, otherProjects, Project } from "../utils/projectsInfo";

const count = featuredProjects.length;

// Keeps words such as "real-time" on one line.
const joined = (text = "") => text.replace(/(\w-)(?=\w)/g, "$1\u2060");

const wideScreen = window.matchMedia("(min-width: 1024px) and (min-height: 620px)");

const useWideScreen = () =>
  useSyncExternalStore(
    (listener) => {
      wideScreen.addEventListener("change", listener);
      return () => wideScreen.removeEventListener("change", listener);
    },
    () => wideScreen.matches,
  );

// Rests on each project for a while, then moves on to the next.
const settle = (raw: number) => {
  const index = Math.floor(raw);
  const t = Math.min(1, Math.max(0, (raw - index - 0.22) / 0.56));
  return index + t * t * t * (t * (t * 6 - 15) + 10);
};

interface FeaturedProjectProps {
  project: Project;
  index: number;
  sideways: boolean;
  onFocus?: () => void;
}

const FeaturedProject = ({ project, index, sideways, onFocus }: FeaturedProjectProps) => {
  const panel = useRef<HTMLElement>(null);
  const picture = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!panel.current || !picture.current) return;
    projectPanels[index] = { panel: panel.current, picture: picture.current };
    return () => {
      projectPanels[index] = null;
    };
  }, [index]);

  return (
    <article
      aria-label={project.title}
      className={
        sideways
          ? "flex h-full w-full shrink-0 items-center pb-4 pt-12"
          : "flex min-h-svh items-center pb-20 pt-40 lg:pt-28"
      }
      onFocusCapture={onFocus}
      ref={panel}
    >
      <div className="page grid items-center gap-14 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
        <div className="lg:order-last" ref={picture}>
          <ProjectPicture
            className="project-picture"
            project={project}
            sizes="(min-width: 1024px) 50vw, 92vw"
          />
        </div>
        <div className="project-copy relative">
          <h3 className="text-5xl leading-[0.95] md:text-7xl [@media(max-height:760px)]:lg:text-6xl">
            {project.title}
          </h3>
          <p className="mt-6 text-lead [@media(max-height:760px)]:lg:text-2xl">
            {joined(project.highlight)}
          </p>
          <p className="mt-4 text-ash [@media(max-height:760px)]:lg:text-xl [@media(max-height:760px)]:lg:leading-[1.35]">
            {joined(project.description)}
          </p>
          <p className="mb-4 mt-4 text-meta text-ash">{project.tags?.join(", ")}</p>
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
};

// The screen stays put while scrolling down moves through the projects from left
// to right.
const SidewaysProjects = () => {
  const runway = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const goTo = (index: number) => {
    if (!runway.current) return;
    const { top, height } = runway.current.getBoundingClientRect();
    const distance = height - window.innerHeight;
    scrollToY(Math.round(window.scrollY + top + (distance * index) / (count - 1)));
  };

  useEffect(() => {
    const update = () => {
      if (!runway.current || !track.current) return;
      const { top, height } = runway.current.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -top / (height - window.innerHeight)));
      const current = settle(progress * (count - 1));
      track.current.style.transform = `translate3d(${-current * 100}%, 0, 0)`;
      Array.from(track.current.children).forEach((child, index) =>
        (child as HTMLElement).style.setProperty("--offset", String(index - current)),
      );
      setActive(Math.round(current));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const step = (event: KeyboardEvent) => {
      const direction = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!direction || event.altKey || event.metaKey || event.ctrlKey || !runway.current) return;
      const { top, bottom } = runway.current.getBoundingClientRect();
      const next = active + direction;
      if (top > 1 || bottom < window.innerHeight - 1 || next < 0 || next >= count) return;
      event.preventDefault();
      goTo(next);
    };
    window.addEventListener("keydown", step);
    return () => window.removeEventListener("keydown", step);
  }, [active]);

  return (
    <div ref={runway} style={{ height: `${100 + (count - 1) * 140}svh` }}>
      <div className="sticky top-0 h-svh overflow-clip">
        <h2 className="page absolute inset-x-0 top-20 z-10 text-lead">Selected work</h2>
        <div className="flex h-full will-change-transform" ref={track}>
          {featuredProjects.map((project, index) => (
            <FeaturedProject
              index={index}
              key={project.id}
              onFocus={() => {
                if (index !== active) goTo(index);
              }}
              project={project}
              sideways
            />
          ))}
        </div>
        <div className="page absolute inset-x-0 bottom-6 z-10 flex items-center gap-10 text-meta">
          <p aria-live="polite" className="w-12 shrink-0 text-ash">
            {active + 1} / {count}
          </p>
          <ol className="flex gap-8">
            {featuredProjects.map((project, index) => (
              <li key={project.id}>
                <button
                  aria-current={index === active}
                  className="star-link star-link--quiet cursor-pointer py-2"
                  onClick={() => goTo(index)}
                  type="button"
                >
                  {project.title}
                </button>
              </li>
            ))}
          </ol>
          <a className="star-link star-link--quiet ml-auto py-2" href="#more-projects">
            Skip to more projects
            <Arrow to="down" />
          </a>
        </div>
      </div>
    </div>
  );
};

const StackedProjects = () => (
  <>
    <h2 className="page pt-24 text-5xl leading-none md:text-7xl">Selected work</h2>
    {featuredProjects.map((project, index) => (
      <FeaturedProject index={index} key={project.id} project={project} sideways={false} />
    ))}
  </>
);

const Projects = ({ paused }: { paused: boolean }) => {
  const isWide = useWideScreen();
  const sideways = isWide && !paused && count > 1;

  return (
    <section id="work" style={{ scrollMarginTop: sideways ? 0 : undefined } as CSSProperties}>
      {sideways ? <SidewaysProjects /> : <StackedProjects />}

      <div className="page py-24" id="more-projects">
        <h3 className="text-[clamp(2.5rem,2.1rem+1.7vw,3.5rem)] leading-none">More projects</h3>
        <div className="mt-12 grid gap-x-8 gap-y-16 md:grid-cols-6">
          {otherProjects.map((project, index) => (
            <article
              className={index < 2 ? "md:col-span-3" : "md:col-span-2"}
              key={project.id}
            >
              <ProjectPicture
                project={project}
                sizes={`(min-width: 768px) ${index < 2 ? 45 : 30}vw, 92vw`}
              />
              <h4 className="mt-5 text-[1.75rem] leading-tight">{project.title}</h4>
              <p className="mb-3 mt-2 line-clamp-3 text-xl leading-[1.4] text-ash">{joined(project.description)}</p>
              <ProjectLinks project={project} />
            </article>
          ))}
        </div>
        <a
          className="star-link star-link--rest mt-16 inline-block py-1 text-lead"
          href="https://docs.google.com/spreadsheets/d/1LVBCuGuXQgOYJhftaqfEfnaNVioPh6XusDYHq6M9jWM/edit?usp=sharing"
          rel="noreferrer"
          target="_blank"
        >
          See the full project archive
          <Arrow to="out" />
        </a>
      </div>
    </section>
  );
};

export default Projects;
