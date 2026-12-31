"use client"; // Runs in the browser, because the demo's data lives only there.

import type { ReactNode } from "react";
import { MenuCount } from "../menu/menu-count";
import { PageWithMenu } from "../menu/page-with-menu";
import { DemoContext } from "../shared/demo-context";
import { DemoAccount } from "./demo-account";
import { DemoDataContext, useDemoState } from "./hooks/use-demo-data";
import { DEMO_GRADED_PAGE, DEMO_INBOX_PAGE, DEMO_PROFILE_PAGE } from "./utils";

/** The menu and the made-up data around the demo pages. */
export function DemoLayout({ children }: { children: ReactNode }) {
  const { data, demo } = useDemoState();

  return (
    <DemoContext value={demo}>
      <DemoDataContext value={data}>
        <PageWithMenu
          pages={{
            inbox: DEMO_INBOX_PAGE,
            graded: DEMO_GRADED_PAGE,
            profile: DEMO_PROFILE_PAGE,
          }}
          inboxCount={
            <MenuCount
              count={data.inboxJobs.length}
              label="to grade"
              isHighlighted
            />
          }
          gradedCount={
            <MenuCount count={data.gradedJobs.length} label="graded" />
          }
          footer={
            <>
              <div className="px-3 pb-3">
                <DemoNote />
              </div>
              <DemoAccount />
            </>
          }
        >
          {/* A phone doesn't show the bottom of the menu, so the note is here. */}
          <div className="border-b border-line bg-background px-5 py-2 md:hidden">
            <DemoNote />
          </div>
          {children}
        </PageWithMenu>
      </DemoDataContext>
    </DemoContext>
  );
}

function DemoNote() {
  return (
    <p className="text-sm text-muted">
      This is a demo with made-up jobs. Reload the page to start over.
    </p>
  );
}
