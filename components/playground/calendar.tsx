"use client";

import { useEffect, useRef, useState } from "react";
import { animateCopy } from "./animate-copy";
import { days, getDay, type Day, type FakeJob } from "./fake-jobs";
import { GradedList } from "./graded-list";
import { AddAd, OpenAd, ReasonField, Skills } from "./job-parts";
import { usePlayground } from "./playground-state";
import "./calendar.css";

export function Calendar({ fonts }: { fonts: string }) {
  const { inbox, view, gradeJob } = usePlayground();
  const root = useRef<HTMLDivElement>(null);
  const [scrolledDay, setScrolledDay] = useState(days[0].id);

  const shownDays = days.filter((day) =>
    inbox.some((job) => job.day === day.id),
  );
  const currentDay =
    shownDays.find((day) => day.id === scrolledDay) ??
    shownDays[0] ??
    getDay(days[0].id);

  // The big date follows whichever day is near the top of the window.
  useEffect(() => {
    function findDay() {
      const sections = [
        ...(root.current?.querySelectorAll<HTMLElement>("[data-day]") ?? []),
      ];
      const passed = sections.filter(
        (section) =>
          section.getBoundingClientRect().top < window.innerHeight * 0.35,
      );
      const day = (passed.at(-1) ?? sections[0])?.dataset.day;
      if (day) setScrolledDay(day);
    }

    findDay();
    window.addEventListener("scroll", findDay, { passive: true });
    return () => window.removeEventListener("scroll", findDay);
  }, [inbox.length]);

  function goToJob(id: number) {
    const ad = root.current?.querySelector(`[data-job="${id}"]`);
    ad?.scrollIntoView();
    ad?.querySelector("h3")?.focus({ preventScroll: true });
  }

  function grade(job: FakeJob, relevant: boolean, button: HTMLElement) {
    const ad = button.closest("article");
    const ads = [...(root.current?.querySelectorAll("article") ?? [])];
    const index = ad ? ads.indexOf(ad) : -1;
    const next = ads[index + 1] ?? ads[index - 1];

    if (ad && root.current) {
      // Hangs from one corner for a moment, then falls.
      animateCopy(
        ad,
        root.current,
        [
          { transform: "none", transformOrigin: "0 0", opacity: 1 },
          {
            transform: "rotate(5deg)",
            transformOrigin: "0 0",
            opacity: 1,
            offset: 0.4,
            easing: "ease-in",
          },
          {
            transform: "translateY(45vh) rotate(9deg)",
            transformOrigin: "0 0",
            opacity: 1,
            offset: 0.8,
          },
          {
            transform: "translateY(75vh) rotate(11deg)",
            transformOrigin: "0 0",
            opacity: 0,
          },
        ],
        400,
      );
    }
    gradeJob(job, relevant);
    // The graded ad is gone, so the keyboard continues from the next one.
    requestAnimationFrame(() => next?.querySelector("h3")?.focus());
  }

  return (
    <div ref={root} className={`calendar ${fonts}`}>
      <header className="top">
        <h1>Jobs</h1>
        <AddAd />
      </header>
      <main>
        {view === "Loading" && (
          <div className="pages">
            <div className="date">
              <DatePage day={days[0]} isFlipping />
            </div>
            <div className="sheet waiting">
              <p role="status">Looking for new jobs…</p>
            </div>
          </div>
        )}
        {view !== "Loading" && inbox.length === 0 && (
          <div className="pages">
            <div className="date">
              <DatePage day={days[0]} />
            </div>
            <div className="sheet waiting torn">
              <h2>No new jobs to grade</h2>
              <p>To see more, add more companies to your list.</p>
            </div>
          </div>
        )}
        {inbox.length > 0 && (
          <div className="pages">
            <div className="date">
              <DatePage key={currentDay.id} day={currentDay} />
              <nav aria-label={`Jobs from ${currentDay.weekday}`}>
                <ul>
                  {inbox
                    .filter((job) => job.day === currentDay.id)
                    .map((job) => (
                      <li key={job.id}>
                        <button type="button" onClick={() => goToJob(job.id)}>
                          {job.title}
                        </button>
                      </li>
                    ))}
                </ul>
              </nav>
            </div>
            <div>
              {shownDays.map((day) => (
                <section key={day.id} data-day={day.id} className="sheet">
                  <h2>
                    {day.weekday}, {day.number} {day.month}
                  </h2>
                  {inbox
                    .filter((job) => job.day === day.id)
                    .map((job) => (
                      <article key={job.id} data-job={job.id}>
                        <h3 tabIndex={-1}>{job.title}</h3>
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
                            onClick={(event) =>
                              grade(job, true, event.currentTarget)
                            }
                          >
                            Relevant, keep it
                          </button>
                          <button
                            type="button"
                            onClick={(event) =>
                              grade(job, false, event.currentTarget)
                            }
                          >
                            Not relevant
                          </button>
                        </div>
                      </article>
                    ))}
                </section>
              ))}
            </div>
          </div>
        )}
        <GradedList />
      </main>
    </div>
  );
}

/** Hidden from screen readers, because each day also has a normal heading. */
function DatePage({ day, isFlipping }: { day: Day; isFlipping?: boolean }) {
  return (
    <div className="date-page" aria-hidden="true" data-flipping={isFlipping}>
      <span>{day.month}</span>
      <b>{day.number}</b>
      <span>{day.weekday}</span>
    </div>
  );
}
