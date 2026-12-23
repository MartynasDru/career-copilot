import { useState, type FormEvent } from "react";
import { addAd, addFeedJob, readAdLink, readAdText } from "@/app/actions";
import { Button } from "../shared/button";
import { useSaving } from "../shared/use-saving";
import { TextField } from "./text-field";

/** What the form asks for right now. */
type Step =
  | { name: "link" }
  | { name: "text" }
  | { name: "check"; url: string; adText: string }
  | { name: "in feed"; job: { id: number; title: string; company: string } };

const buttonNames = {
  link: "Next",
  text: "Next",
  check: "Save ad",
  "in feed": "Save job",
};

export function AddAdForm({ onSaved }: { onSaved: () => void }) {
  const [step, setStep] = useState<Step>({ name: "link" });
  const [link, setLink] = useState("");
  const [adText, setAdText] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [skills, setSkills] = useState("");
  const [reason, setReason] = useState("");
  const { isSaving, hasFailed, save } = useSaving();

  const isLastStep = step.name === "check" || step.name === "in feed";

  function showDetails(ad: {
    url: string;
    adText: string;
    title: string;
    company: string;
    skills: string[];
  }) {
    setTitle(ad.title);
    setCompany(ad.company);
    setSkills(ad.skills.join(", "));
    setStep({ name: "check", url: ad.url, adText: ad.adText });
  }

  async function finishStep() {
    if (step.name === "link") {
      const result = await readAdLink(link);

      if (result.status === "read") {
        showDetails(result.ad);
      } else if (result.status === "in feed") {
        setStep({ name: "in feed", job: result.job });
      } else {
        setStep({ name: "text" });
      }
    } else if (step.name === "text") {
      showDetails({ url: link, adText, ...(await readAdText(adText)) });
    } else if (step.name === "in feed") {
      await addFeedJob(step.job.id, reason);
      onSaved();
    } else {
      const { url, adText } = step;
      const skillList = skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      await addAd({ url, adText, title, company, skills: skillList, reason });
      onSaved();
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault(); // the browser would reload the page
    save(finishStep);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-lg border border-foreground/20 p-4 text-sm"
    >
      {/* Switches off every field at once while the app is working. */}
      <fieldset disabled={isSaving} className="space-y-3">
        {step.name === "link" && (
          <TextField
            label="Link to a job you like"
            type="url"
            value={link}
            onChange={setLink}
            placeholder="https://…"
            required
          />
        )}
        {step.name === "text" && (
          <>
            <p>The app can&apos;t load this ad. Please paste its text.</p>
            <TextField
              label="Ad text"
              value={adText}
              onChange={setAdText}
              rows={8}
              required
            />
          </>
        )}
        {step.name === "check" && (
          <>
            <p>Check the details and correct them if needed.</p>
            <TextField
              label="Title"
              value={title}
              onChange={setTitle}
              required
            />
            <TextField
              label="Company"
              value={company}
              onChange={setCompany}
              required
            />
            <TextField
              label="Skills, separated by commas"
              value={skills}
              onChange={setSkills}
            />
          </>
        )}
        {step.name === "in feed" && (
          <p>
            This job is already in the app:{" "}
            <strong>
              {step.job.title} · {step.job.company}
            </strong>
            . It will be saved as relevant.
          </p>
        )}
        {isLastStep && (
          <TextField
            label="What I liked (optional)"
            value={reason}
            onChange={setReason}
            rows={2}
          />
        )}
        <Button type="submit">{buttonNames[step.name]}</Button>
      </fieldset>
      {isSaving && (
        <p role="status">{isLastStep ? "Saving…" : "Reading the ad…"}</p>
      )}
      {hasFailed && (
        <p role="alert" className="text-red-700 dark:text-red-400">
          {isLastStep ? "It wasn't saved." : "The ad couldn't be read."} Please
          check the fields and try again.
        </p>
      )}
    </form>
  );
}
