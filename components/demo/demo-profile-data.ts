import type { Profile } from "@/lib/database/profile";

// Everything here is made up. Never use real people or companies. The matching
// skills in demo-jobs.ts come from this CV, so change them together.

export const demoCompanies = [
  { id: 1, name: "Bluefox" },
  { id: 2, name: "Paperkite" },
  { id: 3, name: "Mossgate" },
  { id: 4, name: "Lanternworks" },
  { id: 5, name: "Fernhollow" },
];

export const demoProfile: Profile = {
  cv: `Jason Duval
Senior Frontend Engineer, Vilnius

7 years of building web apps, mostly with React and TypeScript.

EXPERIENCE

Senior Frontend Engineer, Redowl (2023 – now)
- Rebuilt the online shop in Next.js, so pages open twice as fast.
- Made the checkout work with a keyboard and a screen reader.
- Help two newer colleagues with code reviews.

Frontend Engineer, Tinwhistle (2020 – 2023)
- Built the booking pages of a concert ticket app in React and TypeScript.
- Wrote small Node.js services for the pages I worked on.

Web Developer, Oatmill Studio (2019 – 2020)
- Made websites for local cafes and shops with HTML, CSS and JavaScript.

SKILLS

React, TypeScript, JavaScript, Next.js, Node.js, HTML, CSS, accessibility

LANGUAGES

English, Lithuanian`,
  preferences: `Frontend, product or full stack roles where most of the work is in React and TypeScript. Mid or senior level.

Remote within Europe, or an office in Vilnius or Kaunas.

I want to avoid managing people, backend-only work, mobile apps and WordPress.`,
  selectedCompanyIds: demoCompanies.map(({ id }) => id),
};
