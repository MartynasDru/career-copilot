# career-copilot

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
