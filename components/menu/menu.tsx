import { Inbox, SquareCheck, User } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./logo";
import { MenuLink } from "./menu-link";

type MenuProps = {
  /** The number of jobs to grade. The layout loads it. */
  inboxCount: ReactNode;
  /** The number of graded jobs. The layout loads it too. */
  gradedCount: ReactNode;
  /** Shown at the bottom on a computer, e.g. the account button. */
  footer: ReactNode;
  /** The addresses of the pages. The demo has its own, and no Profile page. */
  pages?: { inbox: string; graded: string; profile?: string };
};

const realPages = { inbox: "/", graded: "/graded", profile: "/profile" };

/** A bar at the bottom on a phone, and a column on the left on a computer. */
export function Menu({
  inboxCount,
  gradedCount,
  footer,
  pages = realPages,
}: MenuProps) {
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
          href={pages.inbox}
          icon={<Inbox className="size-4" />}
          label="Inbox"
          count={inboxCount}
        />
        <MenuLink
          href={pages.graded}
          icon={<SquareCheck className="size-4" />}
          label="Graded"
          count={gradedCount}
        />
        {pages.profile && (
          <MenuLink
            href={pages.profile}
            icon={<User className="size-4" />}
            label="Profile"
          />
        )}
      </ul>
      {/* On a phone, the account button is at the top of the Profile page. */}
      <div className="mt-auto hidden border-t border-line pt-3 md:block">
        {footer}
      </div>
    </nav>
  );
}
