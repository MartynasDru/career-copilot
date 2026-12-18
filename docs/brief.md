# Career Copilot: product brief

Last updated: 2026-12-18

## Pitch

Career Copilot finds jobs that fit you. You give it your CV and say what you're looking for. Claude checks job ads from companies you pick and shows you the ones that suit you. You grade each one, and your grades shape the next check.

An eval (a script that tests how good the AI's answers are) shows how often the AI agrees with you, with and without your grades. That makes every prompt change measurable, and shows whether the AI really learns from you.

## MVP

Built for one user (the repo owner) first. Every database table with personal data has a `user_id`, so adding other users later is easy.

- Profile: CV, a free text "What I'm looking for", and a multi-select of companies from a built-in list (all selected at first).
- Jobs come from public Greenhouse and Ashby feeds.
- Claude checks each job. The inbox shows its picks, plus some rejected jobs mixed in.
- You grade each job relevant or not relevant, with an optional reason.
- "+ Add ad" adds a job you found yourself as a relevant example.
- Your past grades go into the prompt for later checks.
- The eval script prints the match score with and without your grades.
- Google login, the owner's account only.
- Live on Vercel.

**Done when:** the app is live behind login, jobs come from 3 companies, 20 jobs are graded (at least 5 relevant and 5 not relevant), and the eval prints both scores. The scores don't have to be good, only measured.

## How it works

### What "relevant" means

Relevant means "I'd seriously consider applying". The rule in the prompt is the same for everyone:

1. The role is one the person wants.
2. At least 2 must-have skills match (1 is enough if the ad lists only one).
3. Seniority and location fit.
4. If the ad doesn't mention something, that doesn't count against the job.

Personal details (roles, level, location, what to avoid) come from the CV and "What I'm looking for", never from the prompt itself.

### Company list

The built-in list holds each company's name, job board and board ID. It is personal data, so it isn't in the code: it lives in `data/companies.json` (git-ignored), and a small command copies it into the database. Start with about 5 companies at most, because every open job costs one Claude call.

### Checking jobs

- Setup needs a CV, "What I'm looking for" and at least one company. The first check then starts by itself and covers all open jobs. Jobs appear as they're found.
- Opening the app shows saved jobs straight away. If the last check was more than a day ago, a new one runs in the background, only for jobs the AI hasn't seen.
- A newly selected company is checked right away.
- After 10 or more new grades, or a CV or preferences change, the next daily check also covers older open jobs that aren't graded.
- Checks run in small batches and save each result as it arrives, so a stopped check continues where it left off.
- The user sees only "Looking for new jobs…", with no check buttons.
- If nothing fits, the inbox says so and suggests adding companies.

### Inbox and job list

- **New job card:** title, company, location, salary if stated, skill pills (the ones you have in green), a short summary, and the buttons "Relevant, keep it", "Not relevant" and "Open ad".
- **Summary:** facts only: what the job is, what matches and what's missing, what to watch out for. No AI opinion, because it would influence the grade.
- **Mixed-in rejected jobs:** about half of the first 20 jobs, then about 1 in 5, without a label. Without them, the AI would never find out about good jobs it hides.
- **Graded jobs:** small cards below the inbox, with the filters All, Saved and Not a fit. Grades can be changed.
- **Ads taken down:** ungraded ones leave the inbox. Graded ones stay, clearly greyed out, and can still be opened, regraded or deleted.
- **Delete** takes an ad off the list. The ad and its grade stay in the database for learning and the eval.
- If a feed fails to load, its jobs are not treated as taken down.

### Learning from grades

Claude remembers nothing between calls. Each graded job becomes one line of text in the prompt (title, company, skills, grade, reason), so Claude can follow the pattern. This is called few-shot prompting.

### Eval

`npm run eval` uses the same prompt and code as the app. It tests every graded job twice: once without grades, and once with all the other grades. A job's own grade is never in its prompt, so the AI can't see the answer (this is called leave-one-out).

It prints:

- the match score without and with grades
- missed good jobs (you said relevant, the AI said no)
- let through bad jobs (you said not relevant, the AI said yes)
- each miss, with the AI's reason

The mistake counts and misses come from the run with grades. With 20 graded jobs, a 1-job difference is noise. One run makes 40 Claude calls.

## Tasks

FE = what you see and click. BE = server code. Each task ends with something you can see working. GitHub issues are the source of truth for task details; this table is the overview, in build order. Numbers match the GitHub issues; 14 and 15 were used by pull requests.

| Task | Tags | What | Done when |
| --- | --- | --- | --- |
| COPILOT-1 Empty app (done) | FE | Create the `career-copilot` repo (public) and a Next.js + TS + Tailwind app | localhost shows "Career Copilot" |
| COPILOT-2 Show one company's open jobs on the Jobs page | BE, FE | On the server, fetch the hardcoded Greenhouse board `anthropic` (`lib/greenhouse.ts`) and list job titles; set up Vitest with one small test | The page shows real titles with links, and `npm test` passes |
| COPILOT-3 Run tests on GitHub for every PR | BE | GitHub Actions runs `npm test` on every PR | A PR shows a green or red check |
| COPILOT-4 Show the skills the first job asks for on the Jobs page | BE, FE | Send `jobs[0]` text to Claude (Anthropic SDK, server side), get a skills list | Skills appear under that job |
| COPILOT-5 Show if the first job fits my CV on the Jobs page | BE, FE | Send `data/cv.txt`, `data/preferences.txt` and `jobs[0]` to Claude, get relevant or not plus a one-line reason | The job shows the verdict and reason |
| COPILOT-6 Show 10 checked jobs as cards on the Jobs page | BE, FE | Zod schema with skills (and which ones you have), salary, summary, relevant and reason; structured output; "couldn't check" fallback; job cards, relevant first | 10 cards show with no crash; a broken reply shows the fallback |
| COPILOT-7 Save jobs and Claude's answers in a database | BE | Postgres; compare hosts (e.g. Neon, Supabase) and note the pick; save jobs with full ad text and AI results; `npm run check` checks new jobs, with an optional limit | A reload doesn't call Claude; a second check skips jobs already checked |
| COPILOT-8 Show jobs from all my companies on the Jobs page | BE | Copy `data/companies.json` into the database; add Ashby; fetch jobs from every company on the list | Jobs from 3 companies show in one list |
| COPILOT-9 Add grading buttons and filters to the Jobs page | FE, BE | Inbox with mixed-in rejected jobs, grade buttons with optional reason, the filters All, Saved and Not a fit, delete, greyed-out closed ads | 20 jobs graded, at least 5 of each grade |
| COPILOT-10 Add an "+ Add ad" button to the Jobs page | FE, BE | "+ Add ad": paste a link. Greenhouse and Ashby ads load by themselves, other sites need the ad text pasted. Optional "what I liked". Suggest adding 3 to start | An added ad shows under Saved |
| COPILOT-11 Send my past grades to Claude with every job check | BE | Put past grades into the prompt, one line per job | The prompt for a new job includes the saved grades |
| COPILOT-12 Print how often Claude agrees with my grades in the terminal | BE | `npm run eval`, as described above | Prints both scores, the mistake counts and the misses |
| COPILOT-13 Add a Profile page for my CV, preferences and companies | FE, BE | CV, "What I'm looking for" and the company multi-select, saved in the database | Jobs checked after an edit use the new profile |
| COPILOT-16 Check for new jobs automatically when I open the app | BE, FE | Start checks from the app, as described in "Checking jobs" | A first visit fills the inbox by itself; a reload the same day makes no Claude calls |
| COPILOT-17 Add a login page that lets only me in | FE, BE | Sign in with Google, only the owner's email allowed | A private browser window can't see the data |
| COPILOT-18 Style all pages as a dark dashboard | FE | Style every page as a dark dashboard (yellow accent, cards); consider shadcn/ui | Every page uses the same look and works on mobile width |
| COPILOT-19 Put the app online with Vercel | BE | Vercel, keys as environment variables | Works on a public URL behind login |

## Testing

- Tests are written in the same task as the code they cover.
- Test logic only, with Vitest. Mock external APIs (Greenhouse, Ashby, Claude).
- One React Testing Library component test for the grade buttons (COPILOT-9).
- Maybe one Playwright end-to-end flow after the design pass.

## Privacy

The repo is public and holds only code. Personal data lives in the database, keys in environment variables, and the site is behind login. The CV, preferences and company list start as files in `data/`, which is git-ignored.

Never name target companies in code, tests, docs, commits, issues or PRs. Tests use made-up names like "Bluefox".

## Later phases (not in MVP)

- Claude finds new companies through web search.
- Users add their own companies.
- Sign-up for other users, with a limit on Claude calls per user.
- Claude reads careers pages for companies with no job board API, and job ad links from any site.
- Job search services that cover many companies.
- CV upload as PDF or screenshot.
- Dashboard extras: stat tiles, skills tally, search, job statuses (Applied, Closed).
- Lever and Workable support.
- Checking while the app is closed, with email alerts.

## Decisions

| Choice | Why |
| --- | --- |
| Next.js + TypeScript | New for the owner's portfolio (React + Node done twice already); asked for in target job ads; one repo, one deploy |
| Tailwind | Known, fast, common in ads |
| Postgres | Hosted database; host picked in COPILOT-7 |
| Claude API | Reads jobs, returns skills, a summary, relevant or not, and a reason as checked JSON |
| Relevant / not relevant, no 1-5 score | The AI is a classifier, so the eval is a simple match rate against the user's grades |
| The AI's verdict isn't shown in the inbox | Seeing it would influence the grade |
| Grades go into the prompt | The AI improves without any model training |
| Eval re-runs the current prompt | Comparing saved answers would only score old prompts |
| Free text preferences, separate from the CV | A CV shows what you've done, not what you want next; works for any profession |
| Built-in company list | The Greenhouse and Ashby feeds work per company; they have no search across companies |
| Company list kept out of the repo | The repo is public, and the list shows where the owner may apply |
| Greenhouse and Ashby first | They cover the first companies on the list |
| No keyword filter before Claude | It could hide good jobs without anyone noticing |
| Code fetches the jobs, not the LLM | The feeds are public, free and give the full ad text |
| Google login | The site holds personal data |
| Repo `career-copilot`, public, COPILOT-N tasks | Portfolio; the history shows how the work was done |
