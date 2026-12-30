// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ProfileForm } from "../profile-form";

const { updateProfile } = vi.hoisted(() => ({ updateProfile: vi.fn() }));

vi.mock("@/app/actions", () => ({ updateProfile }));

const companies = [
  { id: 1, name: "Bluefox" },
  { id: 2, name: "Redowl" },
];

beforeEach(() => {
  updateProfile.mockReset();
});

afterEach(cleanup);

function showForm(selectedCompanyIds: number[] | null) {
  render(
    <ProfileForm
      profile={{ cv: "Engineer", preferences: "Remote", selectedCompanyIds }}
      companies={companies}
    />,
  );
}

function isChecked(name: string) {
  return screen.getByRole<HTMLInputElement>("checkbox", { name }).checked;
}

async function toggle(name: string) {
  await userEvent.click(screen.getByRole("checkbox", { name }));
}

async function save() {
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
}

test("every company is selected until the first save", () => {
  showForm(null);

  expect([isChecked("Bluefox"), isChecked("Redowl")]).toEqual([true, true]);
});

test("saves the changes, without companies that left the list", async () => {
  showForm([1, 99]);
  expect([isChecked("Bluefox"), isChecked("Redowl")]).toEqual([true, false]);

  await userEvent.type(screen.getByLabelText("CV"), ", React");
  await toggle("Redowl");
  await save();

  expect(updateProfile).toHaveBeenCalledExactlyOnceWith({
    cv: "Engineer, React",
    preferences: "Remote",
    selectedCompanyIds: [1, 2],
  });
  expect(await screen.findByText("Your profile is saved.")).toBeTruthy();

  await toggle("Redowl");
  expect(screen.queryByText("Your profile is saved.")).toBeNull();
});

test("asks for a company when none is selected", async () => {
  showForm([1]);

  await toggle("Bluefox");
  await save();

  expect(screen.getByRole("alert").textContent).toContain("at least one");
  expect(updateProfile).not.toHaveBeenCalled();
});

test("says so when saving fails, and keeps the text", async () => {
  updateProfile.mockRejectedValue(new Error("The database is down"));
  showForm([1]);

  await userEvent.type(screen.getByLabelText("CV"), ", React");
  await save();

  expect((await screen.findByRole("alert")).textContent).toContain(
    "wasn't saved",
  );
  expect(screen.getByLabelText<HTMLTextAreaElement>("CV").value).toBe(
    "Engineer, React",
  );
});
