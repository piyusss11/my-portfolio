// Each group is drawn as a constellation. x and y place a skill's star in its box, in
// percent. Labels sit on the outer side of the stars so the lines never cross them.
export interface Skill {
  name: string;
  x: number;
  y: number;
  label: "left" | "right";
  bright: number;
}

export interface SkillGroup {
  name: string;
  skills: Skill[];
  lines: [number, number][];
}

export const skillGroups: SkillGroup[] = [
  {
    name: "Frontend and mobile",
    skills: [
      { name: "React", x: 40, y: 8, label: "left", bright: 1 },
      { name: "React Native", x: 60, y: 19, label: "right", bright: 1 },
      { name: "Next.js", x: 31, y: 36, label: "left", bright: 0.65 },
      { name: "TypeScript", x: 57, y: 49, label: "right", bright: 0.85 },
      { name: "Redux Toolkit", x: 43, y: 72, label: "left", bright: 0.5 },
      { name: "TanStack Query", x: 54, y: 92, label: "right", bright: 0.6 },
    ],
    lines: [[0, 1], [1, 3], [3, 2], [2, 0], [3, 4], [4, 5]],
  },
  {
    name: "Backend and data",
    skills: [
      { name: "Node.js", x: 63, y: 7, label: "right", bright: 1 },
      { name: "Express", x: 37, y: 19, label: "left", bright: 0.6 },
      { name: "Python", x: 28, y: 53, label: "left", bright: 0.7 },
      { name: "PostgreSQL", x: 55, y: 40, label: "right", bright: 0.9 },
      { name: "MongoDB", x: 66, y: 69, label: "right", bright: 0.65 },
      { name: "Prisma", x: 44, y: 91, label: "left", bright: 0.5 },
    ],
    lines: [[0, 1], [1, 3], [3, 2], [3, 4], [4, 5]],
  },
  {
    name: "Product and delivery",
    skills: [
      { name: "UI/UX and user flows", x: 52, y: 8, label: "left", bright: 1 },
      { name: "Figma", x: 70, y: 25, label: "right", bright: 0.6 },
      { name: "Firebase", x: 33, y: 40, label: "left", bright: 0.65 },
      { name: "Cashfree payments", x: 50, y: 53, label: "right", bright: 0.85 },
      { name: "Jest", x: 28, y: 76, label: "left", bright: 0.5 },
      { name: "Android and iOS releases", x: 42, y: 92, label: "right", bright: 0.9 },
    ],
    lines: [[0, 1], [1, 3], [0, 2], [2, 3], [2, 4], [4, 5]],
  },
];
