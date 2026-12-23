"use client";

import { useId, useRef, useState } from "react";
import type { FakeJob } from "./fake-jobs";
import { usePlayground } from "./playground-state";

/** Skills the user has are green, with a tick for people who can't see green. */
export function Skills({ job }: { job: FakeJob }) {
  return (
    <ul className="pg-skills" aria-label="Skills in the ad">
      {job.skills.map((skill) => {
        const isMine = job.matchingSkills.includes(skill);
        return (
          <li key={skill} data-mine={isMine}>
            {isMine && <span aria-hidden="true">✓ </span>}
            {skill}
            {isMine && <span className="sr-only"> (you have this)</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function ReasonField({ job }: { job: FakeJob }) {
  const { drafts, setDraft } = usePlayground();
  const id = useId();

  return (
    <div className="pg-reason">
      <label htmlFor={id}>Reason (optional)</label>
      <textarea
        id={id}
        rows={2}
        value={drafts[job.id] ?? ""}
        onChange={(event) => setDraft(job.id, event.target.value)}
      />
    </div>
  );
}

export function OpenAd({ job }: { job: FakeJob }) {
  return (
    <a
      className="pg-link"
      href="https://example.com"
      target="_blank"
      rel="noreferrer"
      aria-label={`Open ad: ${job.title}`}
    >
      Open ad
    </a>
  );
}

export function AddAd() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isSent, setIsSent] = useState(false);

  function open() {
    setIsSent(false);
    dialog.current?.showModal();
  }

  return (
    <>
      <button type="button" className="pg-add" onClick={open}>
        + Add ad
      </button>
      <dialog ref={dialog} className="pg-dialog" aria-label="Add ad">
        <form
          onSubmit={(event) => {
            event.preventDefault(); // the browser would reload the page
            setIsSent(true);
          }}
        >
          <label>
            Link to a job you like
            <input type="url" placeholder="https://…" required />
          </label>
          {isSent && (
            <p role="status">
              This is a test page, so ads can&apos;t be added.
            </p>
          )}
          <div>
            <button type="submit">Next</button>
            <button type="button" onClick={() => dialog.current?.close()}>
              Cancel
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
