import { FC } from "react";
import { FaGithub, FaLinkedin, FaVideo } from "react-icons/fa";
import { FaHashnode, FaLink } from "react-icons/fa6";
import { FaXTwitter } from "react-icons/fa6";
import { HiBars2 } from "react-icons/hi2";
interface IconProps {
  className?: string;
  link?: string;
  label?: string;
}
export const SettingIcon: FC<IconProps> = ({ className }) => {
  return <HiBars2 className={`${className}`} />;
};
export const GithubIcon: FC<IconProps> = ({
  className,
  link = "https://github.com/piyusss11",
  label = "GitHub",
}) => {
  return (
    <a aria-label={label} href={link} target="_blank" rel="noreferrer">
      <FaGithub
        className={`hover:text-orange-500 hover:scale-125 duration-300 cursor-pointer ${className}`}
      />
    </a>
  );
};
export const LinkedinIcon: FC<IconProps> = ({
  className,
  label = "LinkedIn",
}) => {
  return (
    <a
      aria-label={label}
      href="https://www.linkedin.com/in/piyusss11/"
      target="_blank"
      rel="noreferrer"
    >
      <FaLinkedin
        className={`hover:text-orange-500 hover:scale-125 duration-300 cursor-pointer ${className}`}
      />
    </a>
  );
};
export const HashnodeIcon: FC<IconProps> = ({
  className,
  label = "Hashnode",
}) => {
  return (
    <a
      aria-label={label}
      href="https://hashnode.com/@piyusss11"
      target="_blank"
      rel="noreferrer"
    >
      <FaHashnode
        className={`hover:text-orange-500 hover:scale-125 duration-300 cursor-pointer ${className}`}
      />
    </a>
  );
};
export const TwitterIcon: FC<IconProps> = ({ className, label = "X" }) => {
  return (
    <a
      aria-label={label}
      href="https://twitter.com/piyusss11"
      target="_blank"
      rel="noreferrer"
    >
      <FaXTwitter
        className={`hover:text-orange-500 hover:scale-125 duration-300 cursor-pointer ${className}`}
      />
    </a>
  );
};

export const VideoIcon: FC<IconProps> = ({ className, link, label = "Video" }) => {
  return (
    <a aria-label={label} href={link} target="_blank" rel="noreferrer">
      <FaVideo
        className={`hover:text-orange-500 hover:scale-125 duration-300 cursor-pointer ${className}`}
      />
    </a>
  );
};
export const LinkIcon: FC<IconProps> = ({ className, link, label = "Link" }) => {
  return (
    <a aria-label={label} href={link} target="_blank" rel="noreferrer">
      <FaLink
        className={`hover:text-orange-500 hover:scale-125 duration-300 cursor-pointer ${className}`}
      />
    </a>
  );
};
