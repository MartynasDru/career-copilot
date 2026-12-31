"use client"; // Runs in the browser, because it needs the user's local date.

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { getLocalDay } from "@/lib/shared/local-day";
import { ErrorMessage } from "../shared/error-message";

const REFRESH_MS = 5_000;
const RETRY_MS = 15_000;
const MAX_FAILURES = 3;

type DailyCheckProps = {
  /** The user's local date when a check last finished. */
  lastCheckDay: string | null;
  /** Shown when no check is running. */
  children: ReactNode;
};

/** Starts the day's check when the page opens, and shows new jobs as they're found. */
export function DailyCheck({ lastCheckDay, children }: DailyCheckProps) {
  const [state, setState] = useState<"idle" | "checking" | "failed">("idle");
  const router = useRouter();

  useEffect(() => {
    const today = getLocalDay();
    let hasLeft = false; // true after the user leaves the page

    if (lastCheckDay === today) {
      return;
    }

    async function check() {
      setState("checking");
      let failures = 0;

      while (!hasLeft) {
        const status = await askForCheck(today);
        if (hasLeft) return;

        if (status === "done") {
          setState("idle");
          router.refresh();
          return;
        }

        failures = status === "failed" ? failures + 1 : 0;

        if (failures === MAX_FAILURES) {
          setState("failed");
          return;
        }

        // Another tab or device is checking, or the server was cut off. In both
        // cases asking again later continues the check if anything is left.
        await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
      }
    }

    const refreshing = setInterval(() => router.refresh(), REFRESH_MS);
    check().finally(() => clearInterval(refreshing));

    return () => {
      hasLeft = true;
      clearInterval(refreshing);
      setState("idle");
    };
  }, [lastCheckDay, router]);

  if (state === "checking") {
    return (
      <p role="status" className="px-5 pt-5">
        Looking for new jobs…
      </p>
    );
  }

  return (
    <>
      {state === "failed" && (
        <div className="px-5 pt-5">
          <ErrorMessage>
            Couldn&apos;t look for new jobs. Please reload the page to try
            again.
          </ErrorMessage>
        </div>
      )}
      {children}
    </>
  );
}

async function askForCheck(today: string) {
  try {
    const response = await fetch("/api/check", {
      method: "POST",
      body: JSON.stringify({ today }),
    });

    if (!response.ok) return "failed";

    const { status }: { status: "done" | "busy" } = await response.json();
    return status;
  } catch {
    return "failed"; // e.g. no internet
  }
}
