import type { ComponentProps, ReactNode } from "react";
import { Menu } from "./menu";

type PageWithMenuProps = ComponentProps<typeof Menu> & { children: ReactNode };

/** The menu with the page next to it, or above it on a phone. */
export function PageWithMenu({ children, ...menuProps }: PageWithMenuProps) {
  return (
    // On a phone, a job with "data-full-screen" covers the menu and the page.
    // Hiding them too keeps the keyboard and screen readers inside the job.
    <div className="flex flex-1 flex-col max-md:has-data-full-screen:invisible md:flex-row md:p-2">
      <Menu {...menuProps} />
      <main className="min-w-0 flex-1 bg-surface md:rounded-xl md:border md:border-line">
        {children}
      </main>
    </div>
  );
}
