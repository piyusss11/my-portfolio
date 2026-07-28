import { FC } from "react";
import { Project } from "../utils/projectsInfo";
import { GithubIcon, LinkIcon, VideoIcon } from "./Icons";

type ProjectBoxProps = Project & {
  variant?: "featured" | "compact";
};

const ProjectBox: FC<ProjectBoxProps> = ({
  id,
  title,
  description,
  image,
  githubLink,
  liveLink,
  videoLink,
  highlight,
  tags = [],
  variant = "compact",
}) => {
  const isFeatured = variant === "featured";

  const cardSize = isFeatured
    ? "w-[82vw] md:w-[620px] lg:w-[680px]"
    : "w-[76vw] md:w-[500px] lg:w-[540px]";

  return (
    <article
      id={`project-${id}`}
      className={`group relative flex h-full shrink-0 snap-center overflow-hidden rounded-xl border border-white/15 bg-[#101010] shadow-2xl outline-none transition duration-300 hover:-translate-y-1 hover:border-orange-400/60 focus-within:border-orange-400/60 ${cardSize}`}
    >
      <img
        alt=""
        className="absolute inset-0 h-full w-full object-contain object-top"
        src={image}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-black/35 to-black/95"></div>
      <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10"></div>
      <div className="absolute right-5 top-5 text-6xl text-white/15 md:text-8xl">
        {String(id).padStart(2, "0")}
      </div>
      <div className="relative z-10 mt-auto flex h-[54%] w-full flex-col justify-end gap-2 p-5 md:h-[50%] md:p-7">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.2em] text-orange-300/90">
            Project {id}
          </p>
          <h2 className="mt-1 line-clamp-1 text-3xl font-semibold leading-tight md:text-5xl">
            {title}
          </h2>
        </div>
        <div className="min-w-0 pb-2">
          <p className="line-clamp-1 max-w-xl text-base leading-tight text-white/90 md:text-lg">
            {highlight || description}
          </p>
          <p className="mt-1 line-clamp-1 max-w-xl text-sm leading-tight text-white/65 md:text-base">
            {description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex shrink-0 items-center gap-5 text-xl">
            <GithubIcon
              className="text-white"
              label={`${title} GitHub repository`}
              link={githubLink}
            />
            {liveLink && (
              <LinkIcon
                className="text-white"
                label={`${title} live site`}
                link={liveLink}
              />
            )}
            <VideoIcon
              className="text-white"
              label={`${title} demo video`}
              link={videoLink}
            />
          </div>
          <div className="flex min-w-0 justify-end gap-2 overflow-hidden">
            {tags.slice(0, isFeatured ? 3 : 2).map((tag) => (
              <span
                className="max-w-[82px] shrink truncate rounded-full border border-orange-300/60 bg-black/55 px-2.5 py-1 text-[10px] font-semibold uppercase leading-none tracking-[0.08em] text-orange-200 shadow-[0_0_14px_rgba(253,186,116,0.18)] backdrop-blur-md md:max-w-[110px] md:px-3 md:text-[11px]"
                key={tag}
                title={tag}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProjectBox;
