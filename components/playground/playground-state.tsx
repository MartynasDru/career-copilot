"use client"; // Keeps the grades in the browser's memory; nothing is saved.

import { createContext, use, useState, type ReactNode } from "react";
import {
  fakeJobs,
  startingGrades,
  type FakeGrade,
  type FakeJob,
} from "./fake-jobs";

export type View = "Jobs" | "Empty" | "Loading";

type PlaygroundState = {
  view: View;
  setView: (view: View) => void;
  /** Ungraded jobs, newest first. */
  inbox: FakeJob[];
  /** Last graded first. */
  grades: FakeGrade[];
  drafts: Record<number, string>;
  setDraft: (jobId: number, reason: string) => void;
  gradeJob: (job: FakeJob, relevant: boolean) => void;
  changeGrade: (jobId: number, relevant: boolean) => void;
  deleteJob: (jobId: number) => void;
};

const PlaygroundContext = createContext<PlaygroundState | null>(null);

export function usePlayground() {
  const state = use(PlaygroundContext);
  if (!state) throw new Error("usePlayground needs PlaygroundProvider");
  return state;
}

// Lives in the layout, so switching designs keeps the grades.
export function PlaygroundProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>("Jobs");
  const [grades, setGrades] = useState(startingGrades);
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [message, setMessage] = useState("");

  const doneIds = new Set([...grades.map(({ job }) => job.id), ...deletedIds]);
  const inbox =
    view === "Jobs" ? fakeJobs.filter((job) => !doneIds.has(job.id)) : [];

  const state: PlaygroundState = {
    view,
    setView,
    inbox,
    grades,
    drafts,
    setDraft: (jobId, reason) =>
      setDrafts((current) => ({ ...current, [jobId]: reason })),
    gradeJob(job, relevant) {
      const reason = drafts[job.id]?.trim() ?? "";
      setGrades((current) => [
        { job, relevant, reason },
        ...current.filter((grade) => grade.job.id !== job.id),
      ]);
      setMessage(
        `${job.title}: ${relevant ? "saved as relevant" : "marked not relevant"}.`,
      );
    },
    changeGrade: (jobId, relevant) =>
      setGrades((current) =>
        current.map((grade) =>
          grade.job.id === jobId ? { ...grade, relevant } : grade,
        ),
      ),
    deleteJob(jobId) {
      setGrades((current) => current.filter(({ job }) => job.id !== jobId));
      setDeletedIds((current) => [...current, jobId]);
    },
  };

  return (
    <PlaygroundContext value={state}>
      {children}
      {/* Tells screen readers what the animation shows. */}
      <p role="status" className="sr-only">
        {message}
      </p>
    </PlaygroundContext>
  );
}
