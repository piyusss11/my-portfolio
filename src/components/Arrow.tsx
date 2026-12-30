// "out" marks links that leave the site, "down" marks jumps further down the page.
const Arrow = ({ to }: { to: "out" | "down" }) => (
  <svg
    aria-hidden="true"
    className={`link-arrow link-arrow--${to}`}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.4"
    viewBox="0 0 12 12"
  >
    <path d={to === "out" ? "M2.5 9.5l7-7M4 2.5h5.5V8" : "M6 1.5v9M2.5 7L6 10.5 9.5 7"} />
  </svg>
);

export default Arrow;
