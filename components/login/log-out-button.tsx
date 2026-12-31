"use client";

import { signOut } from "next-auth/react";
import { LOGIN_PAGE } from "@/lib/auth/login-page";
import { Icon } from "../shared/icon";

/** Looks like a link in the menu, but is a button because it does something. */
export function LogOutButton() {
  return (
    <button
      type="button"
      className="flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm text-muted hover:text-foreground"
      onClick={() => signOut({ callbackUrl: LOGIN_PAGE })}
    >
      <Icon name="exit" />
      Log out
    </button>
  );
}
