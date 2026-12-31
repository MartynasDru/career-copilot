"use client";

import { signIn } from "next-auth/react";
import { Button } from "../shared/button";

type SignInButtonProps = {
  /** The page to open after login. NextAuth ignores links to other sites. */
  returnTo: string;
};

export function SignInButton({ returnTo }: SignInButtonProps) {
  return (
    <Button
      className="w-full"
      onClick={() =>
        signIn(
          "google",
          { callbackUrl: returnTo },
          // Google always asks which account to use. Otherwise it could pick the
          // one that was just refused again.
          { prompt: "select_account" },
        )
      }
    >
      Sign in with Google
    </Button>
  );
}
