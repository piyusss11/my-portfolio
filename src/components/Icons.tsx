import { FaGithub, FaHashnode, FaLinkedin, FaXTwitter } from "react-icons/fa6";

const socials = [
  { label: "GitHub", href: "https://github.com/piyusss11", Icon: FaGithub },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/piyusss11/", Icon: FaLinkedin },
  { label: "X", href: "https://twitter.com/piyusss11", Icon: FaXTwitter },
  { label: "Hashnode", href: "https://hashnode.com/@piyusss11", Icon: FaHashnode },
];

export const SocialLinks = () => (
  <ul className="flex gap-3 text-2xl">
    {socials.map(({ label, href, Icon }) => (
      <li key={label}>
        <a
          aria-label={label}
          className="icon-link"
          href={href}
          rel="noreferrer"
          target="_blank"
        >
          <Icon aria-hidden="true" />
        </a>
      </li>
    ))}
  </ul>
);
