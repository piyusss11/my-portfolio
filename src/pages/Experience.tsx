import { anchorTo } from "../lib/anchors";
import { roles } from "../utils/rolesInfo";

const Experience = ({ flat }: { flat: boolean }) => (
  <section className="flex min-h-svh items-center py-32" id="experience">
    <div className="page">
      <h2 className="text-5xl leading-none md:text-7xl">Experience</h2>
      <ol className="mt-16 space-y-20 md:mt-20 md:space-y-28">
        {roles.map(({ title, company, period, points, planet }, index) => (
          <li
            className="grid grid-cols-[1fr_38%] items-center gap-y-6 md:grid-cols-[25%_1fr_1.35fr] md:gap-x-10 lg:gap-x-14"
            key={company}
          >
            <div aria-hidden="true" className="order-2 md:order-none">
              <div
                className={`aspect-square ${flat ? "flat-planet" : ""}`}
                ref={anchorTo("roles", index)}
                style={{
                  width: `${planet.size * 100}%`,
                  marginLeft: `${(planet.centre - planet.size / 2) * 100}%`,
                }}
              />
            </div>
            <div className="order-1 md:order-none">
              <h3 className="text-[clamp(2.5rem,2.2rem+1.3vw,3.25rem)] leading-[1.1]">{company}</h3>
              <p className="mt-2 leading-snug">{title}</p>
              <p className="mt-1 text-meta text-ash">{period}</p>
            </div>
            <ul className="order-3 col-span-2 max-w-2xl space-y-3 text-ash md:order-none md:col-span-1">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default Experience;
