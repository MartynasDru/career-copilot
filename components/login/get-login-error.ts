/** What the login page says after a failed login, or null if nothing went wrong. */
export function getLoginError(error: string | string[] | undefined) {
  if (!error) return null;

  // NextAuth's code for a login that canLogIn refused.
  if (error === "AccessDenied") {
    return "No access. This Google account can't use Career Copilot.";
  }

  return "Couldn't log you in. Please try again.";
}
