"use client"; // Only code in the browser can share values through a context.

import { createContext } from "react";
import type { Profile } from "@/lib/database/profile";

export type Demo = {
  gradeJob: (
    jobId: number,
    grade: { relevant: boolean; reason: string },
  ) => void;
  deleteJob: (jobId: number) => void;
  saveProfile: (profile: Profile) => void;
};

/**
 * Tells the shared parts of the page that they are in the demo, and how to save
 * changes there. Null means the real app, which saves to the database.
 */
export const DemoContext = createContext<Demo | null>(null);
