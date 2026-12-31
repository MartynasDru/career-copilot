import { withAuth } from "next-auth/middleware";
import { LOGIN_PAGE } from "./lib/auth/login-page";

/**
 * Runs before every page and sends visitors without a login cookie to the login
 * page. It's only the first door: requireUserId checks again where data is used.
 */
export default withAuth({ pages: { signIn: LOGIN_PAGE } });

export const config = {
  // Everything except the API, which checks the login itself, the demo,
  // Next.js files, and the tab icon, which the login page needs too.
  matcher: ["/((?!api/|demo(?:/|$)|_next/static|_next/image|icon.svg).*)"],
};
