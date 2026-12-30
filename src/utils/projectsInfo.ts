// Behind the featured projects: two joined worlds, a ringed giant, a world with moons.
// In the experience section: a stormy, a banded and a cratered world.
export type PlanetKind = "pair" | "ringed" | "moons" | "storm" | "banded" | "craters";

export interface Project {
  id?: string;
  title: string;
  description: string;
  // Name of a screenshot in public/images; run scripts/build-images.mjs after adding one.
  image: string;
  githubLink: string;
  liveLink: string;
  videoLink: string;
  featured?: boolean;
  highlight?: string;
  tags?: string[];
  planet?: { kind: PlanetKind; colour: string };
}
export const projectsInfo: Project[] = [
  {
    id: "1",
    title: "Dev Tinder",
    description:
      "DevTinder is a full-stack application inspired by Tinder, aimed at connecting developers. The project emphasizes building a comprehensive full-stack solution that allows users to send connection requests, and once matched, engage in real-time conversations.",
    image: "devtinder1",
    githubLink: "https://github.com/piyusss11/devTinder",
    liveLink: "",
    videoLink:
      "https://www.loom.com/share/0c34a27e793a4c5b8535e9332e98ddce?sid=20a4a84c-e706-4573-9d8f-d32681194b78",
    featured: true,
    highlight: "Full-stack matchmaking app with real-time chat flows.",
    tags: ["React", "Node", "Realtime"],
    planet: { kind: "pair", colour: "#f58a70" },
  },
  {
    id: "2",
    title: "Foodie Boodie",
    description:
      "Foodie Boodie is a dynamic application that utilizes Swiggy's official API to display restaurants and menu items. The app features a dark mode toggle for user convenience and leverages Context API.",
    image: "foodie2",
    githubLink: "https://github.com/piyusss11/Foodie-Boodie-App-React",
    liveLink: "https://foodie-boodie.netlify.app/",
    videoLink:
      "https://www.loom.com/share/7a2c336945b246cb885bf1b85a066749?sid=325ae6a1-7811-43de-9edc-4fd126051587",
    tags: ["React", "Context API", "API"],
  },
  {
    id: "3",
    title: "Zentry Clone",
    description:
      "Developing a modern website using animations and ScrollTrigger for a gaming platform. The site will feature dynamic content that engages users through immersive visuals and interactive elements.",
    image: "zentry1",
    githubLink: "https://github.com/piyusss11/zentry-website-UI",
    liveLink: "https://zentry-website-ui-eight.vercel.app/",
    videoLink: "https://www.loom.com/share/a3c2145b1a3e4a41802c11afa55a8810",
    featured: true,
    highlight: "Motion-heavy interface focused on immersive scroll storytelling.",
    tags: ["React", "GSAP", "UI"],
    planet: { kind: "ringed", colour: "#74bfe6" },
  },
  {
    id: "4",
    title: "Gemflix",
    description:
      "Gemflix is an interactive movie app crafted to deliver a smooth and enjoyable experience for users exploring and discovering films. Additionally, it integrates with Gemini to offer personalized movie recommendations tailored to user preferences.",
    image: "gemflix2",
    githubLink: "https://github.com/piyusss11/gemflix-movieApp",
    // https://netflixgpt-6a242.web.app was offline in December 2026; put it back once it works.
    liveLink: "",
    videoLink:
      "https://www.loom.com/share/ca99824f0c214ccba5c8321a9f856bce?sid=06125eab-a8cf-4175-a00f-b6f2300ca7f4",
    featured: true,
    highlight: "Movie discovery experience with Gemini-powered recommendations.",
    tags: ["React", "Gemini", "Firebase"],
    planet: { kind: "moons", colour: "#e3b04b" },
  },
  {
    id: "5",
    title: "Nike Reimagined",
    description:
      "The hackathon challenge was to revamp a popular brand’s website by incorporating modern animations using any animation library. For my project, I chose to redesign Nike's website, adding dynamic animations for a fresh, engaging user experience.",
    image: "nike2",
    githubLink: "https://github.com/piyusss11/-noName-ReimagineRound1",
    liveLink: "https://nike-reimagined.netlify.app/",
    videoLink:
      "https://www.loom.com/share/1615b73f484b41c0be6b743c4574bbf1?sid=b66f8ca7-2b62-418f-a818-dbfab8512ffd",
    tags: ["Animation", "Brand UI", "Hackathon"],
  },
  {
    id: "6",
    title: "Not So Brainy",
    description:
      "Not So Brainy provides a centralized platform to save, categorize, and tag all your important links and notes in one place. With just a click, you can also generate shareable links, making collaboration and sharing seamless and efficient.",
    image: "notSoBrainy1",
    githubLink: "https://github.com/piyusss11/notSoBrainy",
    liveLink: "",
    videoLink: "https://www.loom.com/share/83d24041735146e8a30bdd6823a64b35",
    tags: ["Productivity", "Sharing", "Full-stack"],
  },
  {
    id: "7",
    title: "Chatty",
    description:
      "Chatty allows users to join chat rooms and communicate in real-time. Allows us to do individual and group conversations. Used Ws for real-time communication.",
    image: "chatty1",
    githubLink: "https://github.com/piyusss11/Chat-app",
    liveLink: "",
    videoLink:
      "https://www.loom.com/share/78c512d6371b4f6998c3af789e05e3c5?sid=e8284f05-7113-430d-90fc-55868f4dfc64",
    tags: ["WebSocket", "Chat", "Realtime"],
  },
  {
    id: "8",
    title: "Youtube Clone",
    description:
      "YouTube Clone is a project focused on replicating the live chat functionality and comment section of the real YouTube platform. This clone prioritizes building an interactive experience similar to YouTube’s, showcasing how live chat and user comments can be implemented for seamless real-time interaction.",
    image: "youtube1",
    githubLink: "https://github.com/piyusss11/my-youtube",
    liveLink: "https://my-youtube-app-11.netlify.app/",
    videoLink:
      "https://www.loom.com/share/ac071da3b77947cab9af2d01f004946b?sid=994fb9af-2bcf-4dd3-a7ae-c5567d1aa0f3",
    tags: ["React", "Live Chat", "Clone"],
  },
];

export const featuredProjects = projectsInfo.filter((project) => project.featured);
export const otherProjects = projectsInfo.filter((project) => !project.featured);

export const projectLinks = ({ liveLink, videoLink, githubLink }: Project) =>
  [
    { label: "Live site", action: "Open live site", href: liveLink },
    { label: "Demo video", action: "Watch demo", href: videoLink },
    { label: "Code", action: "View code", href: githubLink },
  ].filter(({ href }) => href);
