import { withAuth } from "next-auth/middleware";

/**
 * Runs before every page and sends visitors without a login cookie to the login
 * page. It's only the first door: requireUserId checks again where data is used.
 */
export default withAuth({});

export const config = {
  // Everything except the API, which checks the login itself, and Next.js files.
  matcher: ["/((?!api/|_next/static|_next/image|favicon.ico).*)"],
};
