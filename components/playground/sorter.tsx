"use client";

import { useRef, useState } from "react";
import { animateCopy } from "./animate-copy";
import { days, type FakeJob } from "./fake-jobs";
import { GradedList } from "./graded-list";
import { AddAd, OpenAd, ReasonField, Skills } from "./job-parts";
import { usePlayground } from "./playground-state";
import "./sorter.css";

export function Sorter({ fonts }: { fonts: string }) {
  const { inbox, view, gradeJob } = usePlayground();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  // Only matters on a phone, where the list and the ad take turns.
  const [isReading, setIsReading] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const circleHole = useRef<HTMLSpanElement>(null);
  const squareHole = useRef<HTMLSpanElement>(null);

  const job = inbox.find(({ id }) => id === selectedId) ?? inbox[0];

  function openJob(id: number) {
    setSelectedId(id);
    setIsReading(true);
    if (window.matchMedia("(max-width: 799px)").matches) {
      // Waits until the ad is on the screen, then starts at its top.
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        title.current?.focus();
      });
    }
  }

  function dropShape(button: HTMLElement, hole: HTMLElement | null) {
    const shape = button.querySelector(".shape");
    if (!shape || !hole || !root.current) return;

    const from = shape.getBoundingClientRect();
    const to = hole.getBoundingClientRect();
    const x = to.left + to.width / 2 - (from.left + from.width / 2);
    const y = to.top + to.height / 2 - (from.top + from.height / 2);
    const size = (to.width / from.width) * 0.86;

    animateCopy(
      shape,
      root.current,
      [
        { transform: "none", easing: "cubic-bezier(.3,0,.3,1)" },
        {
          transform: `translate(${x}px, ${y - 26}px) rotate(90deg) scale(${size})`,
          offset: 0.55,
          easing: "ease-in",
        },
        {
          transform: `translate(${x}px, ${y}px) rotate(90deg) scale(${size})`,
          offset: 0.75,
        },
        {
          transform: `translate(${x}px, ${y - 5}px) rotate(90deg) scale(${size})`,
          offset: 0.86,
        },
        {
          transform: `translate(${x}px, ${y}px) rotate(90deg) scale(${size})`,
        },
      ],
      350,
    );
  }

  function grade(relevant: boolean, button: HTMLElement) {
    const index = inbox.indexOf(job);
    const next: FakeJob | undefined = inbox[index + 1] ?? inbox[index - 1];

    dropShape(button, relevant ? circleHole.current : squareHole.current);
    gradeJob(job, relevant);
    setSelectedId(next?.id ?? null);
    if (panel.current && panel.current.getBoundingClientRect().top < 0) {
      panel.current.scrollIntoView();
    }
  }

  return (
    <div
      ref={root}
      className={`sorter ${fonts}`}
      data-reading={isReading && Boolean(job)}
    >
      <header className="top">
        <h1>Jobs to grade</h1>
        <button
          type="button"
          className="back"
          onClick={() => setIsReading(false)}
        >
          ← All jobs
        </button>
        <div className="holes" aria-hidden="true">
          <span ref={circleHole} className="hole round" />
          <span ref={squareHole} className="hole" />
        </div>
        <AddAd />
      </header>

      <main>
        {view === "Loading" && <LoadingJobs />}
        {view !== "Loading" && !job && (
          <div className="nothing">
            <div className="tray" aria-hidden="true">
              <span className="shape round" />
              <span className="shape" />
            </div>
            <h2>No new jobs to grade</h2>
            <p>To see more, add more companies to your list.</p>
          </div>
        )}
        {job && (
          <div className="board">
            <nav className="jobs" aria-label="Jobs to grade">
              {days.map((day) => {
                const jobs = inbox.filter((item) => item.day === day.id);
                if (jobs.length === 0) return null;
                return (
                  <section key={day.id}>
                    <h2>
                      {day.weekday}, {day.number} {day.month}
                    </h2>
                    <ul>
                      {jobs.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            aria-current={item.id === job.id}
                            onClick={() => openJob(item.id)}
                          >
                            <strong>{item.title}</strong>
                            <span>
                              {item.company}, {item.location}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </nav>

            <article ref={panel} className="ad">
              <h2 ref={title} tabIndex={-1}>
                {job.title}
              </h2>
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
                <button
                  type="button"
                  onClick={(event) => grade(true, event.currentTarget)}
                >
                  <span className="shape round" aria-hidden="true" />
                  Relevant, keep it
                </button>
                <button
                  type="button"
                  onClick={(event) => grade(false, event.currentTarget)}
                >
                  <span className="shape" aria-hidden="true" />
                  Not relevant
                </button>
              </div>
            </article>
          </div>
        )}
        <GradedList />
      </main>
    </div>
  );
}

function LoadingJobs() {
  return (
    <div className="board loading">
      <div className="jobs">
        <h2 role="status">Looking for new jobs…</h2>
        {[70, 85, 60, 78, 66].map((width) => (
          <div key={width} className="ghost-row" aria-hidden="true">
            <i style={{ width: `${width}%` }} />
            <i style={{ width: `${width - 25}%` }} />
          </div>
        ))}
      </div>
      <div className="ad" aria-hidden="true">
        <i style={{ width: "65%", height: "2.5rem" }} />
        <i style={{ width: "40%" }} />
        <i style={{ width: "95%", marginTop: "2rem" }} />
        <i style={{ width: "90%" }} />
        <i style={{ width: "55%" }} />
      </div>
    </div>
  );
}
