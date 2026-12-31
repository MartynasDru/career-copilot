"use client"; // Only code in the browser can share values through a context.

import { createContext } from "react";

export type Demo = {
  gradeJob: (
    jobId: number,
    grade: { relevant: boolean; reason: string },
  ) => void;
  deleteJob: (jobId: number) => void;
};

/**
 * Tells the shared parts of the page that they are in the demo, and how to change
 * jobs there. Null means the real app, which saves to the database.
 */
export const DemoContext = createContext<Demo | null>(null);
