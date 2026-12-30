import { projectLinks, type Project } from "../utils/projectsInfo";
import Arrow from "./Arrow";

// The screenshot opens the project's first link. The same link is listed in text
// beside it, so this one is left out of the tab order and hidden from screen readers.
const ProjectPicture = ({ project, className = "" }: { project: Project; className?: string }) => {
  const [first] = projectLinks(project);
  const picture = (
    <span
      className={`picture-frame relative block aspect-[1890/895] overflow-hidden rounded-lg border border-white/15 ${className}`}
    >
      <img
        alt=""
        className="h-full w-full object-cover object-top"
        decoding="async"
        loading="lazy"
        src={project.image}
      />
      {first && (
        <span className="picture-action">
          {first.action}
          <Arrow to="out" />
        </span>
      )}
    </span>
  );
  if (!first) return picture;
  return (
    <a
      aria-hidden="true"
      className="picture-link block"
      href={first.href}
      rel="noreferrer"
      tabIndex={-1}
      target="_blank"
    >
      {picture}
    </a>
  );
};

export default ProjectPicture;
