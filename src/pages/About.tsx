import { anchorTo } from "../lib/anchors";
import { skillGroups } from "../utils/skillsInfo";

// Without the canvas, the stars and lines are drawn as plain HTML and SVG.
const About = ({ flat }: { flat: boolean }) => (
  <section className="flex min-h-svh items-center py-32" id="about">
    <div className="page">
      <h2 className="max-w-4xl text-[clamp(2.375rem,1.7rem+2.9vw,4.25rem)] leading-[1.08]">
        I build the whole product, from the first user flow to the release.
      </h2>
      <p className="mt-8 max-w-[62ch] text-body text-ash">
        My work runs across mobile and web: onboarding, payments, analytics and
        the interface that holds them together. I care about that last part most,
        because life’s too short for clunky interfaces and slow loading times.
      </p>
      <div className="mt-20 grid gap-x-8 gap-y-20 lg:grid-cols-3">
        {skillGroups.map(({ name, skills, lines }, group) => (
          <div className="mx-auto w-full max-w-md" key={name}>
            <h3 className="text-center text-lead">{name}</h3>
            <div className="relative mt-8 h-80" ref={anchorTo("skills", group)}>
              {flat && (
                <svg
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full stroke-white/25"
                  preserveAspectRatio="none"
                  viewBox="0 0 100 100"
                >
                  {lines.map(([a, b]) => (
                    <line
                      key={`${a}-${b}`}
                      vectorEffect="non-scaling-stroke"
                      x1={skills[a].x}
                      x2={skills[b].x}
                      y1={skills[a].y}
                      y2={skills[b].y}
                    />
                  ))}
                </svg>
              )}
              <ul>
                {skills.map((skill) => (
                  <li
                    className={`absolute -translate-y-1/2 text-label lg:text-lg lg:leading-[1.15] xl:text-[1.3125rem] xl:leading-[1.15] ${skill.label === "left" ? "pr-4 text-right" : "pl-4"}`}
                    key={skill.name}
                    style={
                      skill.label === "left"
                        ? { right: `${100 - skill.x}%`, top: `${skill.y}%`, maxWidth: `${skill.x}%` }
                        : { left: `${skill.x}%`, top: `${skill.y}%`, maxWidth: `${100 - skill.x}%` }
                    }
                  >
                    {flat && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-bone ${skill.label === "left" ? "-right-[3px]" : "-left-[3px]"}`}
                      />
                    )}
                    {skill.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default About;
