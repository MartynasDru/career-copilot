"use client";

import { useRef, useState } from "react";
import { animateCopy } from "./animate-copy";
import { getCardColor } from "./card-color";
import { getDay, today } from "./fake-jobs";
import { GradedList } from "./graded-list";
import { AddAd, OpenAd, ReasonField, Skills } from "./job-parts";
import { usePlayground } from "./playground-state";
import "./crate.css";

const VISIBLE_BEHIND = 3;

type CrateProps = { fonts: string; isDark?: boolean };

export function Crate({ fonts, isDark }: CrateProps) {
  const { inbox, view, gradeJob } = usePlayground();
  const [frontId, setFrontId] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLElement>(null);

  const index = Math.max(
    0,
    inbox.findIndex(({ id }) => id === frontId),
  );
  const job = inbox[index];
  // The crate goes round: after the last job comes the first one again.
  const behind = [...inbox.slice(index + 1), ...inbox.slice(0, index)];
  const shownBehind = behind.slice(0, VISIBLE_BEHIND).reverse();

  function bringToFront(id: number) {
    setFrontId(id);
    focusFront();
  }

  // The old front record is gone, so the keyboard continues on the new one.
  function focusFront() {
    requestAnimationFrame(() => front.current?.querySelector("h2")?.focus());
  }

  function grade(relevant: boolean) {
    if (front.current && root.current) {
      const side = relevant ? -1 : 1; // the side its button is on
      animateCopy(
        front.current,
        root.current,
        [
          { transform: "none", easing: "cubic-bezier(.5,0,.8,.4)" },
          { transform: `translateX(${side * 110}vw) rotate(${side * 7}deg)` },
        ],
        400,
      );
    }
    gradeJob(job, relevant);
    setFrontId(behind[0]?.id ?? null);
    focusFront();
  }

  return (
    <div ref={root} className={`crate ${isDark ? "crate-dark" : ""} ${fonts}`}>
      <header className="top">
        <h1>Jobs</h1>
        <AddAd />
      </header>
      <main>
        <div className="box">
          {view === "Loading" && (
            <div className="records loading">
              <div className="behind" style={{ marginInline: "36px" }} />
              <div className="behind" style={{ marginInline: "18px" }} />
              <div className="front message">
                <p role="status">Looking for new jobs…</p>
              </div>
            </div>
          )}
          {view !== "Loading" && !job && (
            <div className="records">
              <div className="empty">
                <div className="disc" data-color="monday" aria-hidden="true" />
                <h2>No new jobs to grade</h2>
                <p>To see more, add more companies to your list.</p>
              </div>
            </div>
          )}
          {job && (
            <div className="records">
              {shownBehind.map((item, position) => {
                const depth = shownBehind.length - position;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="behind"
                    data-color={getCardColor(item.day, today)}
                    style={{ marginInline: `calc(${depth} * var(--step))` }}
                    onClick={() => bringToFront(item.id)}
                  >
                    <strong>{item.title}</strong>
                    <span>
                      <i>Found </i>
                      {getShortDate(item.day)}
                    </span>
                  </button>
                );
              })}
              <div key={job.id} className="front-place">
                <div
                  className="disc"
                  data-color={getCardColor(job.day, today)}
                  aria-hidden="true"
                />
                <article ref={front} className="front">
                  <div
                    className="cover"
                    data-color={getCardColor(job.day, today)}
                  >
                    <p>
                      <span>Found {getShortDate(job.day)}</span>
                      <span>
                        Job {index + 1} of {inbox.length}
                      </span>
                    </p>
                    <h2 tabIndex={-1}>{job.title}</h2>
                  </div>
                  <div className="notes">
                    <p className="facts">
                      <strong>{job.company}</strong>
                      <span>{job.location}</span>
                      {job.salary && <span>{job.salary}</span>}
                      <OpenAd job={job} />
                    </p>
                    <p className="summary">{job.neutralSummary}</p>
                    <Skills job={job} />
                    <ReasonField job={job} />
                    <div className="grades">
                      <button type="button" onClick={() => grade(true)}>
                        Relevant, keep it
                      </button>
                      <button type="button" onClick={() => grade(false)}>
                        Not relevant
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          )}
          <div className="lip">
            {behind.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => bringToFront(behind[behind.length - 1].id)}
                >
                  Previous job
                </button>
                <span className="handle" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => bringToFront(behind[0].id)}
                >
                  Next job
                </button>
              </>
            )}
            {behind.length === 0 && (
              <span className="handle" aria-hidden="true" />
            )}
          </div>
        </div>
        <GradedList />
      </main>
    </div>
  );
}

function getShortDate(dayId: string) {
  const day = getDay(dayId);
  return `${day.shortWeekday} ${day.number} Dec`;
}
