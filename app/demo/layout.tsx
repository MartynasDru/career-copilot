import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DemoLayout } from "@/components/demo/demo-layout";

export const metadata: Metadata = {
  title: "Demo | Career Copilot",
};

// Anyone can open the pages in this folder without logging in (see proxy.ts), so
// they must never load anything from the database.
export default function Layout({ children }: { children: ReactNode }) {
  return <DemoLayout>{children}</DemoLayout>;
}
