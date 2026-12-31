import { Suspense, type ReactNode } from "react";
import { Account } from "@/components/account/account";
import { GradedCount } from "@/components/graded-jobs/graded-count";
import { InboxCount } from "@/components/inbox/inbox-count";
import { Menu } from "@/components/menu/menu";

// Every page in this folder gets the menu. The brackets keep the folder's name
// out of the page addresses, so the Profile page is still at /profile.
export default function LayoutWithMenu({ children }: { children: ReactNode }) {
  return (
    // On a phone, a job with "data-full-screen" covers the menu and the page.
    // Hiding them too keeps the keyboard and screen readers inside the job.
    <div className="flex flex-1 flex-col max-md:has-data-full-screen:invisible md:flex-row md:p-2">
      <Menu
        inboxCount={
          // The menu shows at once; the numbers appear when the database answers.
          <Suspense>
            <InboxCount />
          </Suspense>
        }
        gradedCount={
          <Suspense>
            <GradedCount />
          </Suspense>
        }
        account={
          <Suspense>
            <Account />
          </Suspense>
        }
      />
      <main className="min-w-0 flex-1 bg-surface md:rounded-xl md:border md:border-line">
        {children}
      </main>
    </div>
  );
}
