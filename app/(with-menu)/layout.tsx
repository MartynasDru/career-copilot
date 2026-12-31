import { Suspense, type ReactNode } from "react";
import { Account } from "@/components/account/account";
import { GradedCount } from "@/components/graded-jobs/graded-count";
import { InboxCount } from "@/components/inbox/inbox-count";
import { PageWithMenu } from "@/components/menu/page-with-menu";

// Every page in this folder gets the menu. The brackets keep the folder's name
// out of the page addresses, so the Profile page is still at /profile.
export default function LayoutWithMenu({ children }: { children: ReactNode }) {
  return (
    <PageWithMenu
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
      footer={
        <Suspense>
          <Account />
        </Suspense>
      }
    >
      {children}
    </PageWithMenu>
  );
}
