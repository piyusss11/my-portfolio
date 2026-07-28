import ProjectBox from "../components/ProjectBox";
import { projectsInfo } from "../utils/projectsInfo";
const Projects = () => {
  const featuredProjects = projectsInfo.filter((project) => project.featured);
  const otherProjects = projectsInfo.filter((project) => !project.featured);
  const allProjects = [...featuredProjects, ...otherProjects];

  return (
    <section className="panel h-screen snap-start relative" id="work">
      <div className="shape absolute w-1/2 h-[40vh] bottom-[50%] top-[50%] left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
      <div className="flex h-full w-full flex-col justify-center overflow-hidden backdrop-blur-3xl px-6 py-16 md:px-24 lg:px-32">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-orange-300/80">
              Swipe the shelf
            </p>
            <h1 className="mt-2 text-4xl md:text-6xl">My Work</h1>
          </div>
          <a
            aria-label="Open more projects spreadsheet"
            className="group w-fit border-b border-white/30 pb-1 text-sm uppercase tracking-[0.2em] text-white/70 outline-none transition hover:border-orange-400 hover:text-orange-300 focus-visible:border-orange-400 focus-visible:text-orange-300"
            target="_blank"
            rel="noreferrer"
            href="https://docs.google.com/spreadsheets/d/1LVBCuGuXQgOYJhftaqfEfnaNVioPh6XusDYHq6M9jWM/edit?usp=sharing"
          >
            <span className="flex items-center gap-3">
              View archive
              <span className="transition group-hover:translate-x-1">-&gt;</span>
            </span>
          </a>
        </div>

        <div className="mt-8 flex h-[58vh] snap-x gap-6 overflow-x-auto overflow-y-hidden pb-3 pr-16 md:h-[56vh] md:gap-8">
          {allProjects.map((project) => (
            <ProjectBox
              key={project.id}
              variant={project.featured ? "featured" : "compact"}
              {...project}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
