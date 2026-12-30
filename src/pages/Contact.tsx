import { SocialLinks } from "../components/Icons";
import { anchorTo } from "../lib/anchors";

const Contact = ({ flat }: { flat: boolean }) => (
  <section className="flex min-h-svh items-center pb-16 pt-24 lg:pb-12" id="contact">
    <div className="page grid items-center gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
      <div
        aria-hidden="true"
        className={`mx-auto aspect-square w-3/5 max-w-60 lg:order-last lg:w-full lg:max-w-96 ${flat ? "flat-star" : ""}`}
        ref={anchorTo("star")}
      />
      <div>
        <h2 className="text-5xl leading-[1.02] md:text-7xl xl:text-[5.25rem] [@media(max-height:760px)]:lg:text-6xl">
          Let’s build something that feels sharp, fast, and alive.
        </h2>
        <div className="mt-10 flex flex-col items-start gap-3 text-2xl md:text-3xl">
          <a className="star-link star-link--rest py-1" href="mailto:piyusss11@gmail.com">
            piyusss11@gmail.com
          </a>
        </div>
        <div className="mt-8">
          <SocialLinks />
        </div>
      </div>
    </div>
  </section>
);

export default Contact;
