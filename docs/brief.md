# Career Copilot: product brief

Last updated: 2026-12-31

## Pitch

Career Copilot finds jobs that fit you. You give it your CV and say what you're looking for. Claude checks job ads from companies you pick and shows you the ones that suit you. You grade each one, and your grades shape the next check.

An eval (a script that tests how good the AI's verdicts are) shows how often the AI agrees with you, with and without your grades. That makes every prompt change measurable, and shows whether the AI really learns from you.

## MVP

Built for one user (the repo owner) first. Every database table with personal data has a `user_id` (see [Data](#data)), so adding other users later is easy.

- Profile: CV, a free text "What I'm looking for", and a multi-select of companies from a built-in list (all selected at first).
- Jobs come from public Greenhouse and Ashby feeds.
- Claude checks each job. The inbox shows its picks, plus some rejected jobs mixed in.
- You grade each job relevant or not relevant, with an optional reason.
- "+ Add ad" adds a job you found yourself as a relevant example.
- Your past grades go into the prompt for later checks.
- The eval script prints the match score with and without your grades.
- One consistent design on all pages, described in [docs/design.md](design.md).
- Google login, the owner's account only. The login page has a small game that shows visitors what the app does, and a demo they can open without logging in.
- Live on Vercel.

**Done when:** the app is live behind login, jobs come from 3 companies, 20 jobs from the feeds are graded (at least 5 relevant and 5 not relevant), and the eval prints both scores. The scores don't have to be good, only measured.

## Words we use

Use these names in code, the database, issues and docs, each with only this meaning.

| Word               | Meaning                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------- |
| Job check          | Claude reads a job ad and decides if the job fits the user. Downloading jobs is not part of it.                |
| Criteria           | The four things Claude looks at in a job check: role, skills, seniority and location.                          |
| Claude verdict     | The result of a job check: relevant or not, which criteria failed, and why. Never called a grade.              |
| Grade              | The user's own choice: relevant or not relevant. Never Claude's.                                               |
| Pick               | A job with a relevant Claude verdict.                                                                          |
| Close miss         | A job that failed exactly one of the criteria.                                                                 |
| Feed job           | A job from a listed company's Greenhouse or Ashby feed.                                                        |
| User-added job     | A job the user found and saved with "+ Add ad". If it is a feed job, it is saved as a graded feed job instead. |
| Save job from link | Download and save the job behind a pasted link, if its company is on the list. It becomes a feed job.          |

## How it works

### Pages

- **Inbox:** the jobs waiting for a grade.
- **Graded:** the jobs you graded or added, and the "+ Add ad" button.
- **Profile:** your CV, "What I'm looking for" and the companies.
- **Login:** a "Sign in with Google" button, below a game where visitors grade three made-up jobs, and a "Try the demo" link.
- **Demo:** the Inbox, Graded and Profile pages with a made-up person and made-up jobs, open to anyone. Changes stay in the browser tab and a reload starts over. It never uses the database or Claude, so "Open ad" does nothing and there is no "+ Add ad".

A menu links to Inbox, Graded and Profile. Inbox and Graded show the list and the selected job side by side; on a phone, a job opens full screen. "Log out" is behind the account button: at the bottom of the menu on a computer, and at the top of the Profile page on a phone.

### What "relevant" means

Relevant means "I'd seriously consider applying". The rule in the prompt is the same for everyone. A job is relevant only if it meets all four criteria:

1. **Role:** it is one the person wants.
2. **Skills:** at least 2 must-have skills match. A skill matches if the CV names it, or if the person's experience makes it almost certain (a senior front end engineer knows CSS). If the ad lists only one, 1 is enough. If it lists none, this criterion is met.
3. **Seniority:** the level fits.
4. **Location:** it fits.

If the ad doesn't mention something, that doesn't count against the job.

Past grades can override this rule. If they show a clear pattern that disagrees with it, the grades win. One or two grades are not a pattern.

Personal details (roles, level, location, what to avoid) come from the CV and "What I'm looking for", never from the prompt itself.

### Data

| Shared by all users, no `user_id`    | Belongs to one user, has a `user_id`                                          |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| Company list, job ads from the feeds | CV, preferences, selected companies, Claude verdicts, grades, user-added jobs |

Until login exists, the `users` table has one row, the owner, and all personal data uses it. Login then connects the owner's Google account to that row.

### Company list

The built-in list holds each company's name, job board and board ID. Inside the app it is shared by all users, but it shows where the owner may apply, so it stays off GitHub: it lives in `data/companies.json` (git-ignored), and a small command copies it into the database. Start with about 5 companies at most, because every open job costs one Claude call and a large company can have 700 or more.

### Checking jobs

- Setup needs a CV, "What I'm looking for" and at least one company. The first check then starts by itself and covers all open jobs of the selected companies. Jobs appear as they're found.
- Opening the app shows saved jobs straight away. The first visit of each calendar day (the user's local date) starts a new check, only for jobs the AI hasn't seen.
- A newly selected company is checked right away.
- After a CV or preferences change, the next daily check also covers older open jobs that aren't graded. New grades don't cause this; they only shape later checks.
- Only one tab or device runs a check at a time, so no job is paid for twice.
- There is no limit on jobs per check. The cost is accepted on purpose; the number of selected companies controls it.
- The server runs the whole check at once and saves each result as it arrives. Vercel limits how long a server function can run, so a big check can be cut off. It then continues with the jobs that are left, on the open page or the next time the app is opened, even on the same day.
- The user sees only "Looking for new jobs…", with no check buttons.
- `npm run check` runs the same check from the terminal. It is a developer tool and can be limited, e.g. to 20 jobs per company.

### Inbox and Graded pages

- **Order:** newest first. Never sort by the Claude verdict, because the position would reveal it.
- **Selected job in the inbox:** title, company, location, salary if stated, skill pills (the ones you have in green), a short summary, and the buttons "Relevant, keep it", "Not relevant" and "Open ad".
- **Summary:** describes only the job: role, level, location and requirements. Nothing about how well it fits, because that would influence the grade.
- **Mixed-in rejected jobs:** only close misses, meaning jobs that failed exactly one of the criteria (role, skills, seniority or location), shown without a label. They are about half of the inbox until 20 jobs from the feeds are graded, then about 1 in 5. Jobs already in the inbox stay, and the count never restarts. Without these jobs, nobody would find out about good jobs the AI hides.
- **After a recheck:** a job already in the inbox stays there, even if the AI now rejects it. A hidden job that the AI now picks enters the inbox.
- **Empty inbox:** only when there is nothing to grade, it says "No new jobs to grade" and suggests adding companies.
- **Graded page:** the filters are Relevant (on by default), Not relevant and All. Grades can be changed, except for user-added jobs, which are always relevant.
- **Ads taken down:** ungraded ones leave the inbox. Graded ones stay, clearly greyed out, and can still be regraded or deleted. "Open ad" opens the original link, which may no longer work.
- **Unselected companies:** their ungraded jobs leave the inbox and aren't checked, and return if the company is selected again. Graded jobs stay.
- **Delete** takes an ad off the list for good, even if it is still in the feed. The ad and its grade stay in the database for learning and the eval.
- If a feed fails to load, its jobs are not treated as taken down.

### User-added jobs

- Greenhouse and Ashby links load the ad. For other links the user pastes the ad text, Claude fills in the title, company and skills, and the user can correct them before saving.
- They are saved as graded relevant and used only as examples in the prompt. They don't count in the eval score or the 20 graded jobs, because hand-picked jobs would make the AI look better than it is.
- They never turn grey, because the app can't tell when they are taken down.

### Learning from grades

Claude remembers nothing between calls. Each graded job becomes one line of text in the prompt (title, company, skills, grade, reason), so Claude can follow the pattern. This is called few-shot prompting.

### Eval

`npm run eval` uses the same prompt and code as the app. It tests every graded job from the feeds twice: once without grades, and once with all the other grades. A job's own grade is never in its prompt, so the AI can't see the answer (this is called leave-one-out).

It prints:

- the match score without and with grades
- missed good jobs (you said relevant, the AI said no); jobs that failed two or more criteria never reach the inbox, so good ones among them aren't counted
- let through bad jobs (you said not relevant, the AI said yes)
- each miss, with the AI's reason

The mistake counts and misses come from the run with grades. With 20 graded jobs, a 1-job difference is noise, and one run makes 40 Claude calls.

## Tasks

Tasks live in [GitHub issues](https://github.com/MartynasDru/career-copilot/issues). For the MVP, work from the lowest number up.

## Testing

- Tests are written in the same task as the code they cover.
- Test logic only, with Vitest. Mock external APIs (Greenhouse, Ashby, Claude).
- One React Testing Library component test for the grade buttons ([COPILOT-9](https://github.com/MartynasDru/career-copilot/issues/9)).
- One Playwright test that clicks through the main flow in a real browser, written after the app is online.

## Privacy

The repo is public and holds only code. Personal data lives in the database, keys in environment variables, and the site is behind login, except for the demo, which has only made-up data. The CV, preferences and company list start as files in `data/`, which is git-ignored.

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

| Choice                                         | Why                                                                                                                |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Next.js + TypeScript                           | New for the owner's portfolio (React + Node done twice already); asked for in target job ads; one repo, one deploy |
| Tailwind                                       | Known, fast, common in ads                                                                                         |
| Postgres on Neon                               | Its free plan sleeps when idle and wakes by itself; Supabase pauses after a quiet week until resumed by hand       |
| Claude API                                     | Reads jobs, returns skills, a summary, relevant or not, which criteria failed, and a reason as checked JSON        |
| Relevant / not relevant, no 1-5 score          | The AI is a classifier, so the eval is a simple match rate against the user's grades                               |
| The Claude verdict isn't shown in the inbox    | Seeing it would influence the grade                                                                                |
| Only close misses are mixed into the inbox     | The AI is most likely to be wrong about them; unrelated jobs teach it almost nothing                               |
| No limit on jobs per check                     | Every open job gets checked; the owner accepts the cost                                                            |
| Grades go into the prompt                      | The AI improves without any model training                                                                         |
| Eval re-runs the current prompt                | Comparing saved verdicts would only score old prompts                                                              |
| Free text preferences, separate from the CV    | A CV shows what you've done, not what you want next; works for any profession                                      |
| Built-in company list                          | The Greenhouse and Ashby feeds work per company; they have no search across companies                              |
| Company list kept out of the repo              | The repo is public, and the list shows where the owner may apply                                                   |
| Greenhouse and Ashby first                     | They cover the first companies on the list                                                                         |
| No keyword filter before Claude                | It could hide good jobs without anyone noticing                                                                    |
| Code fetches the jobs, not the LLM             | The feeds are public, free and give the full ad text                                                               |
| Google login                                   | The site holds personal data                                                                                       |
| Repo `career-copilot`, public, COPILOT-N tasks | Portfolio; the history shows how the work was done                                                                 |
