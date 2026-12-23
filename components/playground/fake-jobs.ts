/** Made-up jobs for the design playground. Fields match InboxJob where they can. */
export type FakeJob = {
  id: number;
  day: string;
  title: string;
  company: string;
  location: string;
  salary: string | null;
  neutralSummary: string;
  skills: string[];
  matchingSkills: string[];
};

export type FakeGrade = {
  job: FakeJob;
  relevant: boolean;
  reason: string;
  takenDown?: boolean;
};

export type Day = {
  id: string;
  number: string;
  weekday: string;
  shortWeekday: string;
  month: string;
};

/** The playground pretends this is the current date. */
export const today = "2026-12-23";

// Fixed dates, so every visit shows the same thing. Newest first.
export const days: Day[] = [
  {
    id: "2026-12-23",
    number: "23",
    weekday: "Wednesday",
    shortWeekday: "Wed",
    month: "December",
  },
  {
    id: "2026-12-22",
    number: "22",
    weekday: "Tuesday",
    shortWeekday: "Tue",
    month: "December",
  },
  {
    id: "2026-12-21",
    number: "21",
    weekday: "Monday",
    shortWeekday: "Mon",
    month: "December",
  },
  {
    id: "2026-12-20",
    number: "20",
    weekday: "Sunday",
    shortWeekday: "Sun",
    month: "December",
  },
  {
    id: "2026-12-19",
    number: "19",
    weekday: "Saturday",
    shortWeekday: "Sat",
    month: "December",
  },
  {
    id: "2026-12-18",
    number: "18",
    weekday: "Friday",
    shortWeekday: "Fri",
    month: "December",
  },
  {
    id: "2026-12-17",
    number: "17",
    weekday: "Thursday",
    shortWeekday: "Thu",
    month: "December",
  },
  {
    id: "2026-12-16",
    number: "16",
    weekday: "Wednesday",
    shortWeekday: "Wed",
    month: "December",
  },
  {
    id: "2026-12-11",
    number: "11",
    weekday: "Friday",
    shortWeekday: "Fri",
    month: "December",
  },
];

export function getDay(id: string) {
  return days.find((day) => day.id === id) ?? days[0];
}

export const fakeJobs: FakeJob[] = [
  {
    id: 1,
    day: "2026-12-23",
    title: "Senior React Developer",
    company: "Northpine",
    location: "Vilnius, hybrid",
    salary: "€5,200–6,800 a month",
    neutralSummary:
      "Senior role in a team of six that builds the booking pages of a ferry company. The work is mostly new features in React and TypeScript, plus code reviews. Asks for five years of front end experience and two office days a week.",
    skills: ["React", "TypeScript", "GraphQL", "CSS", "Playwright"],
    matchingSkills: ["React", "TypeScript", "CSS"],
  },
  {
    id: 2,
    day: "2026-12-23",
    title: "Frontend Engineer, Design Systems",
    company: "Bluefox",
    location: "Remote, Europe",
    salary: "€70,000–85,000 a year",
    neutralSummary:
      "Mid to senior role that looks after the shared buttons, forms and tables used by eleven product teams. Works closely with two designers. Asks for strong CSS, accessibility knowledge and clear written English.",
    skills: ["React", "CSS", "Accessibility", "Storybook", "Figma"],
    matchingSkills: ["React", "CSS", "Accessibility"],
  },
  {
    id: 3,
    day: "2026-12-23",
    title: "Full Stack Developer",
    company: "Harbour & Lane",
    location: "Riga, on site",
    salary: null,
    neutralSummary:
      "Mid-level role on the ordering tool of a furniture wholesaler. Time is split evenly between the web pages and the server behind them. Asks for three years of experience and work from the Riga office.",
    skills: ["Vue", "Node.js", "PostgreSQL", "Docker"],
    matchingSkills: ["Node.js", "PostgreSQL"],
  },
  {
    id: 4,
    day: "2026-12-23",
    title: "Web Engineer, Growth",
    company: "Pocketleaf",
    location: "Berlin or remote in Germany",
    salary: "€68,000–80,000 a year",
    neutralSummary:
      "Mid-level role on the public site and sign-up steps of a budgeting app. Runs small experiments each week and measures the results. Asks for Next.js and some experience with A/B tests.",
    skills: ["Next.js", "TypeScript", "A/B testing", "SQL"],
    matchingSkills: ["Next.js", "TypeScript"],
  },
  {
    id: 5,
    day: "2026-12-22",
    title: "UI Engineer",
    company: "Oakline",
    location: "Remote, EU time zones",
    salary: "€60,000–75,000 a year",
    neutralSummary:
      "Mid-level role on the screens hospital staff use to plan shifts. Focuses on large tables, keyboard use and speed. Asks for React, good testing habits and experience with data-heavy pages.",
    skills: ["React", "TypeScript", "Testing Library", "Data grids"],
    matchingSkills: ["React", "TypeScript", "Testing Library"],
  },
  {
    id: 6,
    day: "2026-12-22",
    title: "Lead Frontend Engineer",
    company: "Merrow Energy",
    location: "Copenhagen, hybrid",
    salary: "DKK 62,000–74,000 a month",
    neutralSummary:
      "Lead role for a team of four working on maps and charts for wind farms. About half coding, half planning and mentoring. Asks for eight years of experience, some of it leading others.",
    skills: ["React", "D3", "WebGL", "Mentoring"],
    matchingSkills: ["React", "Mentoring"],
  },
  {
    id: 7,
    day: "2026-12-22",
    title: "React Native Developer",
    company: "Tandem Post",
    location: "Tallinn, hybrid",
    salary: "€4,500–5,800 a month",
    neutralSummary:
      "Mid-level role on the courier app of a parcel company, for iPhone and Android. Covers route lists, scanning and working without a signal. Asks for one published mobile app.",
    skills: ["React Native", "TypeScript", "Swift", "Offline storage"],
    matchingSkills: ["TypeScript"],
  },
  {
    id: 8,
    day: "2026-12-21",
    title: "Senior Product Engineer",
    company: "Quillmark",
    location: "Remote, Europe",
    salary: "€80,000–95,000 a year",
    neutralSummary:
      "Senior role at a 20-person company making a writing tool for lawyers. Engineers talk to customers and own features from idea to release. Asks for React, Node.js and comfort with loosely defined work.",
    skills: ["React", "Node.js", "PostgreSQL", "Customer interviews"],
    matchingSkills: ["React", "Node.js", "PostgreSQL"],
  },
  {
    id: 9,
    day: "2026-12-21",
    title: "Junior Frontend Developer",
    company: "Studio Alder",
    location: "Kaunas, on site",
    salary: "€2,000–2,600 a month",
    neutralSummary:
      "Junior role at a small agency building sites for museums and theatres. Works beside a senior developer on two or three projects at a time. Asks for solid HTML and CSS and a portfolio.",
    skills: ["HTML", "CSS", "JavaScript", "WordPress"],
    matchingSkills: ["HTML", "CSS", "JavaScript"],
  },
  {
    id: 10,
    day: "2026-12-20",
    title: "Frontend Developer, Checkout",
    company: "Marlow Tickets",
    location: "Remote, Europe",
    salary: "€55,000–68,000 a year",
    neutralSummary:
      "Mid-level role on the payment pages of a concert ticket shop. The team of five releases every day and shares support duty. Asks for React and experience with online payments.",
    skills: ["React", "TypeScript", "Payments", "Cypress"],
    matchingSkills: ["React", "TypeScript"],
  },
  {
    id: 11,
    day: "2026-12-19",
    title: "TypeScript Engineer",
    company: "Fernhill Labs",
    location: "Helsinki, hybrid",
    salary: "€4,800–6,000 a month",
    neutralSummary:
      "Mid-level role on the tools scientists use to label microscope images. Mostly browser work, with some server code. Asks for TypeScript and an interest in image tools.",
    skills: ["TypeScript", "Canvas", "Node.js", "Python"],
    matchingSkills: ["TypeScript", "Node.js"],
  },
  {
    id: 12,
    day: "2026-12-18",
    title: "Senior Web Developer",
    company: "Copperline",
    location: "Vilnius, on site",
    salary: null,
    neutralSummary:
      "Senior role that moves an insurance company's customer pages from an old system to Next.js. Plans the work with three other developers. Asks for five years of experience and Lithuanian.",
    skills: ["Next.js", "React", "PHP", "CSS"],
    matchingSkills: ["Next.js", "React", "CSS"],
  },
  {
    id: 13,
    day: "2026-12-17",
    title: "Product Engineer, Onboarding",
    company: "Sunbird HR",
    location: "Remote, Europe",
    salary: "€65,000–78,000 a year",
    neutralSummary:
      "Mid to senior role on the first steps new customers take in a payroll app. Works with a designer and a support lead. Asks for React, Node.js and clear writing.",
    skills: ["React", "Node.js", "Analytics", "Figma"],
    matchingSkills: ["React", "Node.js"],
  },
  {
    id: 14,
    day: "2026-12-16",
    title: "Frontend Engineer, Video",
    company: "Kitebox",
    location: "Amsterdam, hybrid",
    salary: "€70,000–82,000 a year",
    neutralSummary:
      "Senior role on the video player of a learning platform. Covers captions, slow connections and old devices. Asks for deep browser knowledge and some experience with streaming.",
    skills: ["JavaScript", "Video streaming", "Accessibility", "React"],
    matchingSkills: ["JavaScript", "Accessibility", "React"],
  },
  {
    id: 15,
    day: "2026-12-11",
    title: "Software Engineer, Internal Tools",
    company: "Dunmore Freight",
    location: "Gdansk, hybrid",
    salary: "PLN 18,000–24,000 a month",
    neutralSummary:
      "Mid-level role building tools for the planners of a shipping company. One team owns everything from the database to the page. Asks for React and SQL.",
    skills: ["React", "SQL", "Java", "Docker"],
    matchingSkills: ["React", "SQL"],
  },
];

/** Jobs that are already graded when the playground opens. */
export const startingGrades: FakeGrade[] = [
  {
    job: {
      ...fakeJobs[0],
      id: 101,
      title: "Senior Frontend Engineer",
      company: "Lanternworks",
      location: "Remote, Europe",
    },
    relevant: true,
    reason: "Small team, and the product sounds useful.",
  },
  {
    job: {
      ...fakeJobs[0],
      id: 102,
      title: "Angular Developer",
      company: "Greyfield Bank",
      location: "Warsaw, on site",
    },
    relevant: false,
    reason: "Five office days and a stack I don't want.",
  },
  {
    job: {
      ...fakeJobs[0],
      id: 103,
      title: "Frontend Developer, Maps",
      company: "Cartwheel",
      location: "Vilnius, hybrid",
    },
    relevant: true,
    reason: "",
    takenDown: true,
  },
];
