"use client"; // Runs in the browser, because it reacts to clicks.

import { ChevronsUpDown, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { useId } from "react";
import { LOGIN_PAGE } from "@/lib/auth/login-page";
import { usePopup } from "./hooks/use-popup";

type AccountMenuProps = {
  name: string;
  email: string;
  /** Replaces the real logout, e.g. in the demo, where nobody is logged in. */
  onLogOut?: () => void;
};

/** Shows who is logged in. A click opens the email and "Log out". */
export function AccountMenu({
  name,
  email,
  onLogOut = () => signOut({ callbackUrl: LOGIN_PAGE }),
}: AccountMenuProps) {
  const { isOpen, toggle, container, button } = usePopup();
  const popupId = useId();

  return (
    <div ref={container} className="relative">
      <button
        ref={button}
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-controls={popupId}
        className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-lg text-sm hover:bg-control aria-expanded:bg-control max-md:min-w-11 max-md:justify-center md:px-2"
      >
        <span
          aria-hidden="true" // the full name is next to it
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-line font-semibold"
        >
          {name.charAt(0).toUpperCase()}
        </span>
        {/* A phone shows only the circle, but screen readers still read the name. */}
        <span className="truncate max-md:sr-only">{name}</span>
        <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted max-md:hidden" />
      </button>
      <div
        id={popupId}
        hidden={!isOpen}
        // Opens upwards on a computer, where the button is at the bottom.
        className="absolute z-10 w-60 rounded-lg border border-line bg-card p-1 text-sm shadow-lg max-md:top-full max-md:right-0 max-md:mt-1 md:bottom-full md:left-0 md:mb-1"
      >
        <p className="border-b border-line px-3 py-2 break-words text-muted">
          {email}
        </p>
        <button
          type="button"
          onClick={onLogOut}
          className="mt-1 flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-md px-3 hover:bg-control"
        >
          <LogOut className="size-4" />
          Log out
        </button>
      </div>
    </div>
  );
}
