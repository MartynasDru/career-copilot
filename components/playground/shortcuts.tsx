"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { usePlayground, type View } from "./playground-state";

const designs: Record<string, string> = {
  "1": "/playground/sorter",
  "2": "/playground/calendar",
  "3": "/playground/crate",
  "4": "/playground/crate-dark",
};

const views: Record<string, View> = { e: "Empty", l: "Loading" };

/**
 * Keys for comparing designs, with nothing on the page: 1 to 4 change the
 * design; E and L show the empty and loading screens, and hide them again.
 */
export function Shortcuts() {
  const router = useRouter();
  const { view, setView } = usePlayground();

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const isTyping =
        event.target instanceof Element &&
        event.target.closest("input, textarea, dialog");
      if (isTyping || event.ctrlKey || event.metaKey || event.altKey) return;

      const key = event.key.toLowerCase();
      if (designs[key]) router.push(designs[key]);
      if (views[key]) setView(view === views[key] ? "Jobs" : views[key]);
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [router, view, setView]);

  return null;
}
