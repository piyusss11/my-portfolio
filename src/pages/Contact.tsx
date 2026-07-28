import {
  GithubIcon,
  HashnodeIcon,
  LinkedinIcon,
  TwitterIcon,
} from "../components/Icons";

const Contact = () => {
  return (
    <section
      className="panel h-screen snap-start flex flex-col justify-between items-center relative"
      id="contact"
    >
      <div className="shapeCircle absolute left-1/2 top-20 -translate-x-1/2 md:left-auto md:right-[18%] md:top-28"></div>
      <div className="shape absolute bottom-0 left-0 h-[28vh] w-full opacity-60"></div>

      <div className="w-full backdrop-blur-3xl h-full px-8 py-16 text-center">
        <div className="mx-auto flex h-full w-full max-w-5xl flex-col items-center justify-between gap-8">
          <div className="space-y-5 pt-6 md:pt-14">
            <p className="text-sm uppercase tracking-[0.25em] text-orange-300/80">
              Ready when you are
            </p>
            <h1 className="text-4xl font-semibold leading-tight md:text-7xl">
              Let's build something that feels sharp, fast, and alive.
            </h1>
            <p className="mx-auto max-w-2xl text-base text-white/65 md:text-xl">
              I bring product thinking, React Native depth, and frontend craft
              to teams that care about the small details.
            </p>
          </div>

          <div className="grid w-full gap-5 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm md:grid-cols-3 md:p-6 md:text-lg">
            <div className="space-y-1 text-center md:text-left">
              <p className="text-white/50">Phone Number</p>
              <a
                className="transition hover:text-orange-400 focus-visible:text-orange-400 focus-visible:outline-none"
                href="tel:+918077636022"
              >
                8077636022
              </a>
            </div>

            <div className="space-y-1 text-center md:text-left">
              <p className="text-white/50">Email</p>
              <a
                className="transition hover:text-orange-400 focus-visible:text-orange-400 focus-visible:outline-none"
                href="mailto:piyusss11@gmail.com"
              >
                piyusss11@gmail.com
              </a>
            </div>

            <div className="space-y-2 text-center md:text-left">
              <p className="text-white/50">Social Media</p>
              <div className="flex justify-center gap-6 text-xl md:justify-start">
                <GithubIcon label="GitHub profile" />
                <TwitterIcon label="X profile" />
                <LinkedinIcon label="LinkedIn profile" />
                <HashnodeIcon label="Hashnode profile" />
              </div>
            </div>
          </div>

          <footer className="text-sm text-white/45">
            <div>&copy; This is me</div>
          </footer>
        </div>
      </div>
    </section>
  );
};

export default Contact;
