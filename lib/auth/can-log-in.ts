import { linkOwner } from "../database/users";

type GoogleAccount = {
  /** Google's own id for the account. */
  sub?: string;
  email?: string;
  email_verified?: boolean;
};

/**
 * Lets in only the owner's email, and connects their Google account to the row
 * they already have. Without OWNER_EMAIL nobody gets in.
 */
export async function canLogIn({ sub, email, email_verified }: GoogleAccount) {
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();

  if (!ownerEmail || !sub || !email_verified) return false;
  if (email?.toLowerCase() !== ownerEmail) return false;

  return linkOwner(sub);
}
