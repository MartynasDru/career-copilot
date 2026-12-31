"use client"; // Runs in the browser, because of the game and the moving background.

import { useEffect, useRef, type ReactNode } from "react";
import { Logo } from "../menu/logo";
import { startJobAds, type JobAds } from "./job-ads-background";
import { LoginGame } from "./login-game";

/** The login card with the game, and tiny job ads drifting behind it. */
export function LoginScene({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const jobAds = useRef<JobAds | null>(null);

  useEffect(() => {
    if (!canvas.current || !card.current) return;

    jobAds.current = startJobAds(canvas.current, card.current);
    return () => jobAds.current?.stop();
  }, []);

  return (
    // On a phone, the card is near the top, so the stack fits below it. The card
    // and a full stack need about 570px, and a third of the rest goes above them.
    <main className="relative flex min-h-dvh flex-1 items-center justify-center overflow-hidden p-5 max-sm:items-start max-sm:pt-[max(28px,calc((100svh-570px)/3))]">
      <canvas
        ref={canvas}
        aria-hidden="true" // only decoration
        className="pointer-events-none absolute inset-0 size-full"
      />
      <div
        ref={card}
        className="relative w-full max-w-100 rounded-xl border border-line bg-surface p-7 max-sm:p-5"
      >
        <div className="text-lg">
          <Logo />
        </div>
        <LoginGame getJobAds={() => jobAds.current} />
        <div className="mt-5 border-t border-line pt-5 max-sm:mt-3.5 max-sm:pt-3.5">
          {children}
        </div>
      </div>
    </main>
  );
}
