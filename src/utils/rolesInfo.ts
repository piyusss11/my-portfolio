import type { PlanetKind } from "./projectsInfo";

export interface Role {
  title: string;
  company: string;
  period: string;
  points: string[];
  // size and centre are shares of the planet column's width.
  planet: { kind: PlanetKind; colour: string; light: number; size: number; centre: number };
}

export const roles: Role[] = [
  {
    title: "Software Engineer",
    company: "Blyss",
    period: "Feb 2026 – Present",
    points: [
      "Responsible for Blyss’s website, portals and apps, including two React Native apps.",
      "Build features for Android, iOS and the web, and keep them consistent across all three.",
    ],
    planet: { kind: "storm", colour: "#f0a45a", light: 1.35, size: 0.78, centre: 0.6 },
  },
  {
    title: "Software Development Engineer",
    company: "Wylo",
    period: "March 2025 – Feb 2026",
    points: [
      "Owned the web frontend and contributed to the React Native app, keeping features and UX consistent across both.",
      "Refactored legacy code and shipped new features across web and mobile.",
    ],
    planet: { kind: "banded", colour: "#a9b6cc", light: 1, size: 0.5, centre: 0.27 },
  },
  {
    title: "Frontend Developer",
    company: "We Credit",
    period: "Feb 2025 – April 2025",
    points: [
      "Built the React frontend for a mobile loan discovery app, where users explore loan providers and connect with lenders.",
      "Designed its responsive interface and navigation.",
    ],
    planet: { kind: "craters", colour: "#b9b4ab", light: 1, size: 0.32, centre: 0.6 },
  },
];
