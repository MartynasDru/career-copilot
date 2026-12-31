import { Inbox, SquareCheck, User } from "lucide-react";
import type { ReactNode } from "react";
import { LogOutButton } from "../login/log-out-button";
import { Logo } from "./logo";
import { MenuLink } from "./menu-link";

type MenuProps = {
  /** The number of jobs to grade. The layout loads it. */
  inboxCount: ReactNode;
  /** The number of graded jobs. The layout loads it too. */
  gradedCount: ReactNode;
};

/** A bar at the bottom on a phone, and a column on the left on a computer. */
export function Menu({ inboxCount, gradedCount }: MenuProps) {
  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 order-last border-t border-line bg-background md:top-2 md:bottom-auto md:order-none md:w-52 md:shrink-0 md:self-start md:border-t-0 md:py-3 md:pr-3"
    >
      <div className="hidden px-3 pb-4 md:block">
        <Logo />
      </div>
      <ul className="flex md:flex-col md:gap-1">
        <MenuLink
          href="/"
          icon={<Inbox className="size-4" />}
          label="Inbox"
          count={inboxCount}
        />
        <MenuLink
          href="/graded"
          icon={<SquareCheck className="size-4" />}
          label="Graded"
          count={gradedCount}
        />
        <MenuLink
          href="/profile"
          icon={<User className="size-4" />}
          label="Profile"
        />
      </ul>
      {/* On a phone, "Log out" is at the top of the Profile page. */}
      <div className="mt-1 hidden md:block">
        <LogOutButton />
      </div>
    </nav>
  );
}
