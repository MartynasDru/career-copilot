import type { Metadata } from "next";
import { PlaygroundProvider } from "@/components/playground/playground-state";
import { Shortcuts } from "@/components/playground/shortcuts";
import "@/components/playground/shared.css";

export const metadata: Metadata = { title: "Design playground" };

export default function PlaygroundLayout({
  children,
}: LayoutProps<"/playground">) {
  return (
    <PlaygroundProvider>
      {children}
      <Shortcuts />
    </PlaygroundProvider>
  );
}
