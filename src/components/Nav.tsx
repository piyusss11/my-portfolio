import { togglePaused } from "../lib/motion";

const links = [
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

const Nav = ({ paused }: { paused: boolean }) => (
  <header className="fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-void from-60% to-transparent pb-5">
    <nav aria-label="Main" className="page flex items-center justify-between gap-4 pt-4 sm:gap-12 text-meta">
      <a className="star-link hidden py-2 sm:block" href="#top">
        Piyush Chauhan
      </a>
      <ul className="flex gap-5 sm:ml-auto sm:gap-8">
        {links.map(({ href, label }) => (
          <li key={href}>
            <a className="star-link block py-2" href={href}>
              {label}
            </a>
          </li>
        ))}
      </ul>
      <button
        className="star-link star-link--quiet cursor-pointer py-2"
        onClick={togglePaused}
        type="button"
      >
        <svg aria-hidden="true" className="mr-2 inline-block size-[0.6em]" fill="currentColor" viewBox="0 0 10 10">
          <path d={paused ? "M1.5 0v10l8-5z" : "M1 0h2.6v10H1zM6.4 0H9v10H6.4z"} />
        </svg>
        {paused ? "Play" : "Pause"}
        <span className="sr-only sm:not-sr-only"> motion</span>
      </button>
    </nav>
  </header>
);

export default Nav;
