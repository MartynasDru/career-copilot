import { Suspense } from "react";
import { DemoGraded } from "@/components/demo/demo-graded";

export default function DemoGradedPage() {
  return (
    // The selected job is in the address, which is known only in the browser.
    <Suspense fallback={<p className="p-5">Loading jobs…</p>}>
      <DemoGraded />
    </Suspense>
  );
}
