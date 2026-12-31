"use client"; // Runs in the browser, because it reacts to typing and clicks.

import { useState, type FormEvent } from "react";
import { updateProfile } from "@/app/actions";
import type { getProfile } from "@/lib/database/profile";
import { Button } from "../shared/button";
import { ErrorMessage } from "../shared/error-message";
import { TextField } from "../shared/text-field";
import { useSaving } from "../shared/hooks/use-saving";

type ProfileFormProps = {
  profile: Awaited<ReturnType<typeof getProfile>>;
  companies: { id: number; name: string }[];
};

export function ProfileForm({ profile, companies }: ProfileFormProps) {
  const [cv, setCv] = useState(profile.cv ?? "");
  const [preferences, setPreferences] = useState(profile.preferences ?? "");
  const [selectedIds, setSelectedIds] = useState(() => {
    const allIds = companies.map(({ id }) => id);
    const savedIds = profile.selectedCompanyIds;

    // Going through allIds leaves out companies that are no longer on the list.
    return savedIds ? allIds.filter((id) => savedIds.includes(id)) : allIds;
  });
  const [message, setMessage] = useState<"saved" | "no companies" | null>(null);
  const { isSaving, hasFailed, save } = useSaving();

  function toggleCompany(id: number) {
    setSelectedIds(
      selectedIds.includes(id)
        ? selectedIds.filter((selectedId) => selectedId !== id)
        : [...selectedIds, id],
    );
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault(); // the browser would reload the page

    if (selectedIds.length === 0) {
      setMessage("no companies");
      return;
    }

    setMessage(null);
    save(async () => {
      await updateProfile({ cv, preferences, selectedCompanyIds: selectedIds });
      setMessage("saved");
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      onChange={() => setMessage(null)} // "saved" is no longer true after an edit
      className="mt-6 space-y-6 text-sm"
    >
      {/* Switches off every field at once while the app is saving. */}
      <fieldset disabled={isSaving} className="space-y-6">
        <TextField label="CV" value={cv} onChange={setCv} rows={14} required />
        <TextField
          label="What I'm looking for"
          value={preferences}
          onChange={setPreferences}
          rows={8}
          placeholder="Roles, level, location, and what to avoid"
          required
        />
        <fieldset>
          <legend className="text-muted">Companies to look for jobs at</legend>
          <div className="mt-2 space-y-2">
            {companies.map(({ id, name }) => (
              <label key={id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(id)}
                  onChange={() => toggleCompany(id)}
                />
                {name}
              </label>
            ))}
          </div>
        </fieldset>
        <Button type="submit" look="main">
          Save
        </Button>
      </fieldset>
      {isSaving && <p role="status">Saving…</p>}
      {message === "saved" && <p role="status">Your profile is saved.</p>}
      {message === "no companies" && (
        <ErrorMessage>Choose at least one company.</ErrorMessage>
      )}
      {hasFailed && (
        <ErrorMessage>
          Your profile wasn&apos;t saved. Please check the fields and try again.
        </ErrorMessage>
      )}
    </form>
  );
}
