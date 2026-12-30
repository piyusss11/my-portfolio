import { projectLinks, type Project } from "../utils/projectsInfo";
import Arrow from "./Arrow";

// The screenshot opens the project's first link. The same link is listed in text
// beside it, so this one is left out of the tab order and hidden from screen readers.
interface ProjectPictureProps {
  project: Project;
  // How wide the picture is shown, so the browser can choose the smallest file.
  sizes: string;
  className?: string;
}

const ProjectPicture = ({ project, sizes, className = "" }: ProjectPictureProps) => {
  const file = `/images/web/${project.image}`;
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
        sizes={sizes}
        src={`${file}-1880.webp`}
        srcSet={`${file}-960.webp 960w, ${file}-1280.webp 1280w, ${file}-1880.webp 1880w`}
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
