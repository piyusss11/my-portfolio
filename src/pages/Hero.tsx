const Hero = ({ showStill }: { showStill: boolean }) => (
  <section className="relative flex min-h-svh items-end md:items-center" id="top">
    {showStill && (
      <img
        alt=""
        className="absolute left-1/2 top-12 -z-10 h-[72svh] w-auto max-w-none -translate-x-1/2 md:left-auto md:right-[6vw] md:top-1/2 md:h-[94svh] md:-translate-y-[44%] md:translate-x-0"
        src="/face/still.webp"
      />
    )}
    <div className="w-full bg-gradient-to-t from-void via-void/85 to-transparent pb-10 pt-24 md:bg-none md:py-24">
      <div className="page">
        <div className="md:max-w-[52%]">
          <h1 className="text-[clamp(3.25rem,8.5vw,8rem)] leading-[0.95] tracking-[-0.02em]">
            Piyush Chauhan
          </h1>
          <p className="mt-7 max-w-[34ch] text-lead">
            Writing code is like being in The Matrix: take the red pill and debug
            reality, or the blue pill and pretend everything works.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-4 text-body">
            <a className="horizon-button" href="#work">
              View work
            </a>
            <a className="star-link star-link--rest py-2" href="#contact">
              Contact
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default Hero;
