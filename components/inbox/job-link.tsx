import Link from "next/link";
import type { ComponentProps } from "react";
import { getJobAddress } from "./job-address";

type JobLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  /** The job to open. Without one, the link goes back to the list. */
  jobId: number | null;
};

/** Opens a job by putting it in the address, e.g. /?job=12. */
export function JobLink({ jobId, ...props }: JobLinkProps) {
  const href = getJobAddress(jobId);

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
