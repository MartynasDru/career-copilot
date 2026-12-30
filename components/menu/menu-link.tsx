"use client"; // Runs in the browser, because usePathname works only there.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "../shared/icon";

type MenuLinkProps = {
  href: string;
  icon: IconName;
  label: string;
};

export function MenuLink({ href, icon, label }: MenuLinkProps) {
  const isOpen = usePathname() === href;

  return (
    <li className="flex-1">
      <Link
        href={href}
        aria-current={isOpen ? "page" : undefined}
        className={`flex min-h-14 flex-col items-center justify-center gap-1 text-sm hover:text-foreground md:min-h-11 md:flex-row md:justify-start md:gap-2 md:rounded-lg md:px-3 ${
          isOpen ? "text-foreground md:bg-control" : "text-muted"
        }`}
      >
        <Icon name={icon} />
        {label}
      </Link>
    </li>
  );
}
