import type { Metadata } from "next";
import { Suspense } from "react";
import { Graded } from "@/components/graded-jobs/graded";

export const metadata: Metadata = {
  title: "Graded | Career Copilot",
};

export default function GradedPage() {
  return (
    // The jobs appear when the database answers.
    <Suspense fallback={<p className="p-5">Loading jobs…</p>}>
      <Graded />
    </Suspense>
  );
}
