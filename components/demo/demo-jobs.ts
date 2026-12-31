import type { GradedJob } from "@/lib/database/grades";
import type { InboxJob } from "@/lib/database/inbox";

// Everything here is made up. Never use real jobs or companies. As in the real
// app, a job fits the demo profile or fails only one of the criteria.
const jobs: Omit<InboxJob, "url">[] = [
  {
    id: 1,
    title: "Senior Frontend Engineer",
    company: "Bluefox",
    location: "Remote, Europe",
    salary: "€75,000 – €95,000",
    skills: ["React", "TypeScript", "CSS", "GraphQL"],
    matchingSkills: ["React", "TypeScript", "CSS"],
    neutralSummary:
      "Builds the customer dashboard with a team of five. Senior level, remote within Europe. Asks for strong React and TypeScript, and experience with design systems.",
  },
  {
    id: 2,
    title: "Product Engineer",
    company: "Paperkite",
    location: "Vilnius (Hybrid)",
    salary: "€4,000 – €5,500 per month",
    skills: ["TypeScript", "React", "Node.js", "PostgreSQL"],
    matchingSkills: ["TypeScript", "React", "Node.js"],
    neutralSummary:
      "Takes features of a note-taking app from idea to release. Mid to senior level, two days a week in the Vilnius office. Asks for React, Node.js and talking to customers.",
  },
  {
    id: 3,
    title: "Frontend Developer, Design Systems",
    company: "Mossgate",
    location: "Berlin | Remote",
    salary: null,
    skills: ["React", "CSS", "Storybook", "Accessibility"],
    matchingSkills: ["React", "CSS", "Accessibility"],
    neutralSummary:
      "Looks after the shared buttons, forms and colours that eight teams use. Mid level, in Berlin or remote. Asks for careful CSS and knowledge of accessibility.",
  },
  {
    id: 4,
    title: "Full Stack Engineer",
    company: "Lanternworks",
    location: "Remote, Europe",
    salary: "€65,000 – €85,000",
    skills: ["Python", "Django", "React", "AWS"],
    matchingSkills: ["React"],
    neutralSummary:
      "Works on booking software for small museums. Mid level, remote within Europe. Most of the work is in Python and Django, with some React.",
  },
  {
    id: 5,
    title: "Senior React Developer",
    company: "Fernhollow",
    location: "Remote, Europe",
    salary: "€70,000 – €90,000",
    skills: ["React", "TypeScript", "Next.js", "Playwright"],
    matchingSkills: ["React", "TypeScript", "Next.js"],
    neutralSummary:
      "Rebuilds an online plant shop in Next.js. Senior level, remote within Europe. Asks for experience with fast pages and automated browser tests.",
  },
  {
    id: 6,
    title: "Engineering Manager, Web",
    company: "Bluefox",
    location: "Vilnius (Hybrid)",
    salary: "€90,000 – €110,000",
    skills: ["Leadership", "Hiring", "React", "TypeScript"],
    matchingSkills: ["React", "TypeScript"],
    neutralSummary:
      "Leads a team of seven web engineers. Manager level, three days a week in the Vilnius office. Asks for two years of managing people, with little coding.",
  },
  {
    id: 7,
    title: "Frontend Engineer, Growth",
    company: "Paperkite",
    location: "Remote, Europe",
    salary: null,
    skills: ["JavaScript", "React", "A/B testing", "Analytics"],
    matchingSkills: ["JavaScript", "React"],
    neutralSummary:
      "Runs experiments on the sign-up pages to see which version works better. Mid level, remote within Europe. Asks for React and an interest in numbers.",
  },
  {
    id: 8,
    title: "Software Engineer, Editor",
    company: "Mossgate",
    location: "Berlin",
    salary: "€80,000 – €100,000",
    skills: ["TypeScript", "React", "WebAssembly", "Rust"],
    matchingSkills: ["TypeScript", "React"],
    neutralSummary:
      "Builds a drawing tool that runs in the browser. Senior level, in the Berlin office. Asks for TypeScript, React and some Rust.",
  },
  {
    id: 9,
    title: "Junior Web Developer",
    company: "Lanternworks",
    location: "Kaunas",
    salary: "€1,800 – €2,400 per month",
    skills: ["HTML", "CSS", "JavaScript"],
    matchingSkills: ["HTML", "CSS", "JavaScript"],
    neutralSummary:
      "Updates museum websites and fixes small bugs. Junior level, in the Kaunas office. Asks for the basics of web development and a wish to learn.",
  },
  {
    id: 10,
    title: "Full Stack Developer",
    company: "Fernhollow",
    location: "Kaunas (Hybrid)",
    salary: "€3,500 – €4,800 per month",
    skills: ["Node.js", "React", "PostgreSQL", "Docker"],
    matchingSkills: ["Node.js", "React"],
    neutralSummary:
      "Builds the tools that a plant warehouse uses to pack orders. Mid level, two days a week in Kaunas. Asks for React, Node.js and databases.",
  },
  {
    id: 11,
    title: "Mobile Engineer",
    company: "Bluefox",
    location: "Remote, Europe",
    salary: "€70,000 – €88,000",
    skills: ["React Native", "React", "TypeScript", "Swift"],
    matchingSkills: ["React", "TypeScript"],
    neutralSummary:
      "Works on the phone version of the customer dashboard. Mid to senior level, remote within Europe. Asks for React Native and at least one published app.",
  },
  {
    id: 12,
    title: "UI Engineer",
    company: "Paperkite",
    location: "Riga | Remote",
    salary: null,
    skills: ["React", "CSS", "Animation", "Figma"],
    matchingSkills: ["React", "CSS"],
    neutralSummary:
      "Turns designs into smooth, animated pages together with two designers. Mid level, in Riga or remote. Asks for strong CSS and an eye for detail.",
  },
];

const alreadyGraded: Omit<GradedJob, "url" | "takenDownAt">[] = [
  {
    id: 13,
    title: "Frontend Engineer",
    company: "Fernhollow",
    location: "Remote, Europe",
    salary: "€60,000 – €80,000",
    skills: ["React", "TypeScript", "CSS"],
    matchingSkills: ["React", "TypeScript", "CSS"],
    neutralSummary:
      "Builds the pages where customers track their plant orders. Mid level, remote within Europe. Asks for React and TypeScript.",
    relevant: true,
    reason: "Remote, and a product I would use myself.",
    gradedAt: "2026-12-04T10:00:00.000Z",
  },
  {
    id: 14,
    title: "Web Engineer, Accessibility",
    company: "Mossgate",
    location: "Berlin | Remote",
    salary: "€68,000 – €84,000",
    skills: ["React", "Accessibility", "Testing"],
    matchingSkills: ["React", "Accessibility"],
    neutralSummary:
      "Makes a drawing tool work for people who use a keyboard or a screen reader. Mid to senior level, in Berlin or remote. Asks for deep knowledge of accessibility.",
    relevant: true,
    reason: null,
    gradedAt: "2026-12-03T10:00:00.000Z",
  },
  {
    id: 15,
    title: "Backend Engineer",
    company: "Lanternworks",
    location: "Remote, Europe",
    salary: null,
    skills: ["Node.js", "TypeScript", "PostgreSQL"],
    matchingSkills: ["Node.js", "TypeScript"],
    neutralSummary:
      "Keeps the booking system fast during busy weekends. Senior level, remote within Europe. Asks for Node.js, TypeScript and databases.",
    relevant: false,
    reason: "No frontend work.",
    gradedAt: "2026-12-02T10:00:00.000Z",
  },
  {
    id: 16,
    title: "WordPress Developer",
    company: "Paperkite",
    location: "Vilnius",
    salary: "€2,500 – €3,500 per month",
    skills: ["WordPress", "PHP", "JavaScript", "CSS"],
    matchingSkills: ["JavaScript", "CSS"],
    neutralSummary:
      "Looks after the company blog and help pages. Mid level, in the Vilnius office. Asks for WordPress, PHP and some JavaScript.",
    relevant: false,
    reason: "I don't want to work with WordPress.",
    gradedAt: "2026-12-01T10:00:00.000Z",
  },
];

// "Open ad" does nothing in the demo, so the jobs have no link.
export const demoInboxJobs: InboxJob[] = jobs.map((job) => ({
  ...job,
  url: "",
}));

export const demoGradedJobs: GradedJob[] = alreadyGraded.map((job) => ({
  ...job,
  url: "",
  takenDownAt: null,
}));
