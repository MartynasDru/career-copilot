# Career Copilot

Career Copilot finds jobs that fit you. You give it your CV and say what you're looking for. Claude, an AI model, reads job ads from companies you pick and shows you the ones that suit you. You grade each one, and your grades shape what it picks next.

**[Open the live app](https://career-copilot-nu-dusky.vercel.app)**. Only the owner can log in, but anyone can play the small game on the login page, which shows the idea with made-up jobs.

![The inbox: a menu, a list of jobs, and the selected job with the buttons "Relevant, keep it" and "Not relevant"](docs/design/inbox-computer.png)

_The approved design, with made-up jobs. The live app differs in small details, such as the logo._

## How it works

1. **You fill in your profile:** your CV, what you're looking for, and which companies to follow.
2. **The app downloads their open jobs** from Greenhouse and Ashby, two services that companies use to publish job ads. This happens on your first visit each day.
3. **Claude checks each new job** on four things: role, skills, seniority and location. A job must pass all four to be picked.
4. **You grade the jobs in your inbox** as relevant or not relevant, and can say why. You can also add a good job you found yourself.
5. **Your grades go to Claude with the next check**, so it can follow your taste. For example, if you keep rejecting jobs at banks, it can stop picking them.

The inbox also contains some jobs that Claude rejected for only one reason, without saying which ones they are. That way you can catch good jobs it got wrong.

## Does the AI get it right?

A script called an eval measures how often Claude agrees with the owner's grades. It checks every graded job twice: once without any grades, and once with all the other grades. The job's own grade is never included, so Claude can't see the answer.

Result from 2026-12-30, on 23 graded jobs:

|                         | Without grades | With grades |
| ----------------------- | -------------- | ----------- |
| Claude agreed           | 17 of 23       | 20 of 23    |
| Good jobs it missed     | 3              | 1           |
| Bad jobs it let through | 3              | 2           |

This is a small test, so a difference of one job means nothing. All results are in [docs/evals.md](docs/evals.md).

## Built with

| Tool                                                               | What it does here                                          |
| ------------------------------------------------------------------ | ---------------------------------------------------------- |
| [Next.js](https://nextjs.org), React and TypeScript                | The pages and the server code, in one project              |
| [Tailwind CSS](https://tailwindcss.com)                            | The styling                                                |
| [Claude API](https://platform.claude.com/docs)                     | Reads the job ads and decides if they fit                  |
| [Postgres](https://www.postgresql.org) on [Neon](https://neon.com) | The database, hosted online                                |
| [Drizzle](https://orm.drizzle.team)                                | Reads and changes the database from TypeScript             |
| [NextAuth](https://next-auth.js.org)                               | Google login                                               |
| [Vitest](https://vitest.dev)                                       | The tests, which also run on GitHub for every pull request |
| [Vercel](https://vercel.com)                                       | Runs the live app                                          |

## Run it on your computer

You need:

- [Node.js](https://nodejs.org) 24
- a Postgres database, e.g. a free one from [Neon](https://neon.com)
- a [Claude API key](https://platform.claude.com). **Every job check costs a little money**, and a large company can have hundreds of open jobs, so start with one small company.
- a Google login client: in [Google Cloud](https://console.cloud.google.com/auth/clients), create an OAuth client of the type "Web application" and add `http://localhost:3000/api/auth/callback/google` to its **Authorized redirect URIs**

### 1. Download the code

```
git clone https://github.com/MartynasDru/career-copilot.git
cd career-copilot
npm install
```

### 2. Add your settings

Create a file called `.env.local` in the project folder. Git ignores it, so your keys stay on your computer. [Settings](#settings) explains each name.

```
API_KEY=
DATABASE_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
OWNER_EMAIL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
```

`NEXTAUTH_SECRET` can be any long random text. This command makes one:

```
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 3. Set up the database

1. For a new, empty database only: open `drizzle/0000_nasty_ultron.sql` and delete the `/*` near the top and the `*/` at the end. They switch off the commands that create the first tables, because the original database already had them. Don't commit this change.
2. Create the tables:

   ```
   npx drizzle-kit migrate
   ```

3. Add yourself as the first user. Run this in your database's SQL editor (Neon has one on its website):

   ```sql
   INSERT INTO users (name) VALUES ('Your name');
   ```

### 4. Choose the companies

Create `data/companies.json`. Git ignores the `data` folder too, because the list shows where you may apply.

```json
[{ "name": "Bluefox", "board": "greenhouse", "boardId": "bluefox" }]
```

Bluefox is made up, so use a real company. `board` is `greenhouse` or `ashby`, and `boardId` is the company's name in its job links: `job-boards.greenhouse.io/bluefox` or `jobs.ashbyhq.com/bluefox`.

Then copy the list into the database, and do it again whenever you change the file:

```
npm run companies
```

### 5. Start the app

```
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), log in with the Google account from `OWNER_EMAIL` and fill in the Profile page. The first check then starts by itself, and jobs appear in the inbox as they are found.

## Commands

| Command                       | What it does                                                                             |
| ----------------------------- | ---------------------------------------------------------------------------------------- |
| `npm run dev`                 | Starts the app on your computer                                                          |
| `npm test`                    | Runs the tests. They don't call Claude, so they are free                                 |
| `npm run lint`                | Looks for common mistakes in the code                                                    |
| `npm run format`              | Formats all files the same way                                                           |
| `npm run companies`           | Copies `data/companies.json` into the database. Companies not in the file are removed    |
| `npm run check -- --limit 20` | Checks new jobs from the terminal, at most 20 per company. Costs money                   |
| `npm run eval`                | Measures how often Claude agrees with your grades. Costs two Claude calls per graded job |

## Where things are

| Folder        | What is inside                                                        |
| ------------- | --------------------------------------------------------------------- |
| `app/`        | The pages, and the server code they call                              |
| `components/` | The parts the pages are made of, one folder per feature               |
| `lib/`        | The logic: downloading jobs, asking Claude, the database, login, eval |
| `scripts/`    | The terminal commands `check`, `companies` and `eval`                 |
| `drizzle/`    | The database tables and every change made to them                     |
| `docs/`       | The documents below                                                   |

To learn more:

- [Product brief](docs/brief.md): what the app does in detail, and why it was built this way
- [Design](docs/design.md): how the app looks, with pictures of every page
- [Eval scores](docs/evals.md): how good Claude's choices are after each prompt change
- [Issues](https://github.com/MartynasDru/career-copilot/issues): what is done and what comes next

## Putting the app online

The app runs on [Vercel](https://vercel.com). Merging a pull request into `main` puts the new version online by itself. Other branches don't go online (see `vercel.json`).

### Settings

These are saved in Vercel under **Settings → Environment Variables**, never in the code. A changed value works only after the next deploy.

| Name                                       | What it is                                                                                 |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `API_KEY`                                  | Claude API key                                                                             |
| `DATABASE_URL`                             | Address and password of the Neon database                                                  |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Keys for Google login                                                                      |
| `OWNER_EMAIL`                              | The only email that can log in                                                             |
| `NEXTAUTH_SECRET`                          | Random text that protects the login cookie. Use a different one than on your own computer. |

On your own computer the same names go in `.env.local`, plus `NEXTAUTH_URL=http://localhost:3000`. Don't add `NEXTAUTH_URL` to Vercel: the app finds its address there by itself.

If the live address changes, add `https://<address>/api/auth/callback/google` to the **Authorized redirect URIs** of the login client in Google Cloud. Without it, Google refuses the login.

### Database changes

The live app and your own computer use the same database, so a change made locally is live straight away.

Vercel doesn't run database changes. If a pull request adds a file to `drizzle/`, run this before merging:

```
npx drizzle-kit migrate
```

The old version of the app keeps running until the new one is online. Adding a column is safe, but removing or renaming one breaks the live app for those few minutes.
