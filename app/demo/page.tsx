import { Suspense } from "react";
import { DemoInbox } from "@/components/demo/demo-inbox";

export default function DemoInboxPage() {
  return (
    // The selected job is in the address, which is known only in the browser.
    <Suspense fallback={<p className="p-5">Loading jobs…</p>}>
      <DemoInbox />
    </Suspense>
  );
}
