// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AddAdForm } from "../add-ad-form";

const actions = vi.hoisted(() => ({
  addAd: vi.fn(),
  addFeedJob: vi.fn(),
  readAdLink: vi.fn(),
  readAdText: vi.fn(),
}));

vi.mock("@/app/actions", () => actions);

const url = "https://example.com/1";
const onSaved = vi.fn();

beforeEach(() => {
  vi.resetAllMocks();
  render(<AddAdForm onSaved={onSaved} />);
});

afterEach(cleanup);

async function type(label: string, text: string) {
  await userEvent.type(await screen.findByLabelText(label), text);
}

async function click(name: string) {
  await userEvent.click(await screen.findByRole("button", { name }));
}

test("an ad behind a link can be corrected and saved", async () => {
  actions.readAdLink.mockResolvedValue({
    status: "read",
    ad: {
      url,
      adText: "Bluefox ad",
      title: "Engineer",
      company: "Bluefox",
      skills: ["React"],
    },
  });

  await type("Link to a job you like", `${url}?utm_source=x`);
  await click("Next");
  await type("Title", " II");
  await type("Skills, separated by commas", ", CSS, ");
  await type("What I liked (optional)", "Good team");
  await click("Save ad");

  expect(actions.addAd).toHaveBeenCalledExactlyOnceWith({
    url,
    adText: "Bluefox ad",
    title: "Engineer II",
    company: "Bluefox",
    skills: ["React", "CSS"],
    reason: "Good team",
  });
  expect(onSaved).toHaveBeenCalledExactlyOnceWith("Engineer II");
});

test("asks for the text when the link can't be loaded", async () => {
  actions.readAdLink.mockResolvedValue({ status: "needs text" });
  actions.readAdText.mockResolvedValue({
    title: "Engineer",
    company: "",
    skills: [],
  });

  await type("Link to a job you like", url);
  await click("Next");
  await type("Ad text", "Pasted ad");
  await click("Next");
  await type("Company", "Redowl"); // Claude didn't find it
  await click("Save ad");

  expect(actions.addAd).toHaveBeenCalledExactlyOnceWith({
    url,
    adText: "Pasted ad",
    title: "Engineer",
    company: "Redowl",
    skills: [],
    reason: "",
  });
});

test("a job already in the app is graded, not saved twice", async () => {
  actions.readAdLink.mockResolvedValue({
    status: "in feed",
    job: { id: 5, title: "Engineer", company: "Bluefox" },
  });

  await type("Link to a job you like", url);
  await click("Next");
  await type("What I liked (optional)", "Good team");
  await click("Save ad");

  expect(actions.addFeedJob).toHaveBeenCalledExactlyOnceWith(5, "Good team");
  expect(actions.addAd).not.toHaveBeenCalled();
  expect(onSaved).toHaveBeenCalledExactlyOnceWith("Engineer");
});

test("says so when the ad can't be read, and keeps the link", async () => {
  actions.readAdLink.mockRejectedValue(new Error("Claude is down"));

  await type("Link to a job you like", url);
  await click("Next");

  expect((await screen.findByRole("alert")).textContent).toContain(
    "couldn't be read",
  );
  expect(
    screen.getByLabelText<HTMLInputElement>("Link to a job you like").value,
  ).toBe(url);
  expect(onSaved).not.toHaveBeenCalled();
});
