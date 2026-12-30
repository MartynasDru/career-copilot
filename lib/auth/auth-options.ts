import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { canLogIn } from "./can-log-in";
import { LOGIN_PAGE } from "./login-page";

// Tells TypeScript about the field we add to NextAuth's session below.
declare module "next-auth" {
  interface Session {
    googleId?: string;
  }
}

/** The settings of NextAuth, the login library. */
export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  // Our own page, also for errors such as a refused account.
  pages: { signIn: LOGIN_PAGE, error: LOGIN_PAGE },
  callbacks: {
    signIn: ({ profile }) => canLogIn(profile ?? {}),
    // The token is the encrypted login cookie. Its "sub" is the Google id.
    session: ({ session, token }) => ({ ...session, googleId: token.sub }),
  },
};
