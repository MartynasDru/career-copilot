import { LOGIN_PAGE } from "@/lib/auth/login-page";
import { AccountMenu } from "../account/account-menu";

/** The account button of the made-up user. */
export function DemoAccount() {
  return (
    <AccountMenu
      name="Jason Duval"
      email="jason@example.com"
      // Only opens the login page, so an owner who looks at the demo stays logged
      // in. It loads the page anew, as the real logout does, so the demo starts over.
      onLogOut={() => window.location.assign(LOGIN_PAGE)}
    />
  );
}
