import { Suspense } from "react";
import { Inbox } from "@/components/inbox/inbox";

export default function InboxPage() {
  return (
    // The jobs appear when the database answers.
    <Suspense fallback={<p className="p-5">Loading jobs…</p>}>
      <Inbox />
    </Suspense>
  );
}
