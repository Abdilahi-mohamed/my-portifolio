import type { PortfolioContent } from "@/frontend/src/components/types";
export type Data = PortfolioContent;
export type Project = Data["projectsSection"]["projects"][number];

export function plain(value = "") {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/<\/(p|li)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .trim();
}

// Only edit the original published copy. New CMS values take precedence.
const edits: Record<string, string> = {
  Fullstack: "Full-stack",
  "Abdilahi  M.Ahmed": "Abdilahi Mohamed Ahmed",
  "Abdilahi M.Ahmed": "Abdilahi Mohamed Ahmed",
  "Full-stack Developer": "Full-Stack Developer",
  "Rihla-travel agency": "Rihla Travel Agency",
  "intern-ship": "Intern & Full-Time Employee",
  "5 month": "5 months",
  "hargeisa /somaliland": "Hargeisa, Somaliland",
  "Bahda / amoud univerity": "Bahda / Amoud University",
  member: "Data Collection Team Member",
  "borama /awdal": "Borama, Awdal",
  "July 4th, 2026": "Jul 4, 2026",
  "November 2024 – December 2024": "Nov – Dec 2024",
  Chairmanperson: "Chairperson",
  "wadomakahil , marodi jex ,somaliland": "Wadaamahil, Maroodi Jeex, Somaliland",
  "degree software engeneering": "BSc in ICT, Software Engineering",
  "amoud university": "Amoud University",
  meta: "Meta",
  "12 december 2026": "Dec 12, 2026",
  somtraders: "SomaliTraders Rank",
  vendora: "Vendora",
  "AI platform cv": "AI CV Screening",
  "RIHLA-T.A": "Rihla Travel Agency",
  "Amooud.O.R": "Amoud Online Registration",
  "Risaala media": "Risaala Media",
  mongodb: "MongoDB",
  "my sql": "MySQL",
  "next js": "Next.js",
  git: "Git",
  "react native": "React Native",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  "this project will help all the busnesses":
    "A shared commerce platform where each business manages its own store, products and sales.",
  "touch the project you will see information about this project":
    "An AI recruitment tool that ranks résumés and prepares interview questions for hiring teams.",
  twfxsufdhvvtye:
    "A travel agency system for managing Hajj, Umrah and other trips to Saudi Arabia.",
  "touch the project fllow more information":
    "A workspace for media teams to manage files, staff and bookings.",
  "It is a system designed to allow students to register for their semesters online from their homes or other cities, eliminating the need to wait in queues at the university registration office.":
    "Students can register for a semester from home and skip the queue at the university office.",
};
export function edit(value = "") {
  const key = value.trim();
  return Object.hasOwn(edits, key) ? edits[key] : key;
}
export function summary(p: Project) {
  return (
    edit(plain(p.description)) ||
    (p.id === "somtraders-35a9add6"
      ? "A platform that verifies and ranks forex and crypto traders using their trading records."
      : plain(p.projectDescription || p.fullDescription).split(/(?<=\.)\s/)[0])
  );
}
export const originalBio =
  "My name is Abdilahi Mohamed Ahmed. I am a Full-Stack Developer and Mobile App Developer, passionate about building modern web applications and mobile solutions. I have knowledge of JavaScript, TypeScript, React, Next.js, Node.js, Express.js, MongoDB, and mobile app development. I started my Software Engineering studies at Amoud University in 2022 and graduated in 2026. I enjoy learning new technologies, solving problems, and turning ideas into functional digital solutions.";
export const intro =
  "I build web and mobile apps that make everyday tasks simpler, from registering for a semester to running an online store.";
