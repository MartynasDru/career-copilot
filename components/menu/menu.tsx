import { Inbox, SquareCheck, User } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./logo";
import { MenuLink } from "./menu-link";

type MenuProps = {
  /** The number of jobs to grade. The layout loads it. */
  inboxCount: ReactNode;
  /** The number of graded jobs. The layout loads it too. */
  gradedCount: ReactNode;
  /** The button of the logged-in account. The layout loads it too. */
  account: ReactNode;
};

/** A bar at the bottom on a phone, and a column on the left on a computer. */
export function Menu({ inboxCount, gradedCount, account }: MenuProps) {
  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 order-last border-t border-line bg-background md:top-2 md:bottom-auto md:order-none md:flex md:h-[calc(100dvh-1rem)] md:w-52 md:shrink-0 md:flex-col md:border-t-0 md:py-3 md:pr-3"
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
      {/* On a phone, the account button is at the top of the Profile page. */}
      <div className="mt-auto hidden border-t border-line pt-3 md:block">
        {account}
      </div>
    </nav>
  );
}
