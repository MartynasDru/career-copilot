"use client";

import { signOut } from "next-auth/react";
import { LOGIN_PAGE } from "@/lib/auth/login-page";

/** Looks like a link, but is a button because it does something. */
export function LogOutButton() {
  return (
    <button
      type="button"
      className="cursor-pointer underline"
      onClick={() => signOut({ callbackUrl: LOGIN_PAGE })}
    >
      Log out
    </button>
  );
}
