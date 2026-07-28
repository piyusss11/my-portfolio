const Experience = () => {
  const roles = [
    {
      title: "Lead Frontend Engineer at Blyss",
      period: "Feb 2026 - Present",
      points: [
        "Leading frontend ownership across two React Native apps while keeping product flows consistent, stable, and polished.",
        "Building multiple admin portals and partnering with product/backend teams to ship sharper shared UI systems.",
      ],
    },
    {
      title: "Software Development Engineer at Wylo",
      period: "March 2025 - Feb 2026",
      points: [
        "Diagnosed and resolved critical bugs in both web and React Native mobile applications, improving stability and performance.",
        "Refactored legacy codebases and shipped features that improved user experience and business workflows across platforms.",
      ],
    },
    {
      title: "Frontend Developer at We Credit",
      period: "Feb 2025 - April 2025",
      points: [
        "Developed the frontend for a mobile loan discovery app at WeCredit using React.",
        "Designed responsive flows that helped users explore loan providers and connect with lending companies.",
      ],
    },
  ];

  return (
    <section className="panel h-screen relative snap-start" id="experience">
      <div className="shape absolute w-full h-[40vh] bottom-0 left-0 right-0"></div>
      <div className="h-full w-full backdrop-blur-3xl flex flex-col justify-center gap-5 px-6 py-12 md:gap-7 md:px-20 md:py-16 lg:px-40">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-orange-300/80">
            Timeline
          </p>
          <h1 className="mt-2 text-4xl md:text-6xl lg:text-7xl">
            Experience
          </h1>
        </div>

        <div className="flex w-full snap-x gap-4 overflow-x-auto overflow-y-hidden pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0 md:gap-5">
          {roles.map((role) => (
            <article
              className="glass-btn min-h-[360px] w-[78vw] shrink-0 snap-center rounded-xl border border-white/10 px-5 py-4 md:min-h-[320px] md:w-auto md:px-6 md:py-6"
              key={role.title}
            >
              <div className="space-y-2">
                <span className="text-sm text-orange-300/80">
                  {role.period}
                </span>
                <h2 className="text-xl font-semibold leading-tight md:text-2xl">
                  {role.title}
                </h2>
              </div>
              <ul className="mt-4 space-y-2 pl-5 text-sm leading-relaxed opacity-75 list-disc md:text-base">
                {role.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
