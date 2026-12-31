"use client"; // Runs in the browser, because the demo's jobs live only there.

import { InboxView } from "../inbox/inbox-view";
import { useDemoData } from "./hooks/use-demo-data";
import { DEMO_INBOX_PAGE } from "./utils";

export function DemoInbox() {
  const { inboxJobs } = useDemoData();

  return (
    <InboxView jobs={inboxJobs} page={DEMO_INBOX_PAGE}>
      {inboxJobs.length === 0 && (
        <p className="px-5 pt-5">
          You graded every demo job. See them on the Graded page, or reload this
          page to start over.
        </p>
      )}
    </InboxView>
  );
}
