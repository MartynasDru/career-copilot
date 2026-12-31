import Link from "next/link";
import type { ComponentProps } from "react";

type JobLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  /** Must be an address on the same page, e.g. /?job=12 to open a job, or / for the list. */
  href: string;
};

/** Opens a job, or goes back to the list, by changing only the address. */
export function JobLink({ href, ...props }: JobLinkProps) {
  return (
    <Link
      href={href}
      prefetch={false}
      // The page already has every job, so only the address changes. Without
      // this, each click would wait for the server.
      onNavigate={(event) => {
        event.preventDefault();
        window.history.pushState(null, "", href);
      }}
      {...props}
    />
  );
}
