"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { LOGIN_PAGE } from "@/lib/auth/login-page";

/** Looks like a link in the menu, but is a button because it does something. */
export function LogOutButton() {
  return (
    <button
      type="button"
      className="flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm text-muted hover:text-foreground"
      onClick={() => signOut({ callbackUrl: LOGIN_PAGE })}
    >
      <LogOut className="size-4" />
      Log out
    </button>
  );
}
