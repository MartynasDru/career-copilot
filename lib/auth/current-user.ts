import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { findUserId } from "../database/users";
import { authOptions } from "./auth-options";
import { LOGIN_PAGE } from "./login-page";

/** The id of the logged-in user, or null if nobody is logged in. */
export async function getUserId() {
  const session = await getServerSession(authOptions);

  return session?.googleId ? findUserId(session.googleId) : null;
}

/** The name and email of the logged-in Google account, or null if nobody is logged in. */
export async function getAccount() {
  const user = (await getServerSession(authOptions))?.user;

  if (!user?.email) return null;

  // Not every Google account has a name.
  return { name: user.name || user.email, email: user.email };
}

/**
 * The id of the logged-in user. Anyone else is sent to the login page, and the
 * code after this call doesn't run.
 */
export async function requireUserId() {
  return (await getUserId()) ?? redirect(LOGIN_PAGE);
}
