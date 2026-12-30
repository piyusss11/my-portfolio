import Arrow from "./Arrow";
import { projectLinks, type Project } from "../utils/projectsInfo";

const ProjectLinks = ({ project }: { project: Project }) => (
  <ul className="flex flex-wrap gap-x-7 gap-y-2">
    {projectLinks(project).map(({ label, href }) => (
      <li key={label}>
        <a
          aria-label={`${project.title}: ${label}`}
          className="star-link star-link--rest inline-block py-1"
          href={href}
          rel="noreferrer"
          target="_blank"
        >
          {label}
          <Arrow to="out" />
        </a>
      </li>
    ))}
  </ul>
);

export default ProjectLinks;
