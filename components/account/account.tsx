import { getAccount } from "@/lib/auth/current-user";
import { AccountMenu } from "./account-menu";

// Runs on the server and hands the name and email to AccountMenu, which runs in
// the browser.
export async function Account() {
  const account = await getAccount();

  return account && <AccountMenu {...account} />;
}
