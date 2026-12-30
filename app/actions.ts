"use server";

// The browser can call the functions in this file. Next.js turns each one into
// a web address, so anyone could send wrong values. That's why zod checks them.

import { refresh } from "next/cache";
import { z } from "zod";
import {
  deleteUserAddedJob,
  saveUserAddedJob,
} from "../lib/database/user-added-jobs";
import {
  deleteGradedJob,
  gradeFeedJobFromLink,
  saveGrade,
} from "../lib/database/grades";
import { findFeedJob } from "../lib/database/jobs";
import { saveProfile } from "../lib/database/profile";
import { requireUserId } from "../lib/auth/current-user";
import { getJobId, loadAd } from "../lib/job-boards/load-ad";
import { saveJobFromLink } from "../lib/fetch-jobs/save-job-from-link";
import { readAd } from "../lib/read-ad/read-ad";

const Id = z.int().positive();

// An empty box means no reason.
const Reason = z
  .string()
  .trim()
  .transform((text) => text || null);

const Grade = z.object({
  relevant: z.boolean(),
  reason: Reason,
});

const RequiredText = z.string().trim().min(1);

// Only web links, because a "javascript:" link would run code when clicked.
const Link = z
  .string()
  .trim()
  .pipe(z.url({ protocol: /^https?$/ }));

const NewAd = z.object({
  url: Link,
  adText: RequiredText,
  title: RequiredText,
  company: RequiredText,
  skills: z.array(RequiredText),
  reason: Reason,
});

const NewProfile = z.object({
  cv: RequiredText,
  preferences: RequiredText,
  selectedCompanyIds: z.array(Id).min(1),
});

/** Saves or changes the user's grade, then shows the updated page. */
export async function gradeJob(jobId: number, grade: z.input<typeof Grade>) {
  const id = Id.parse(jobId);
  const checkedGrade = Grade.parse(grade);

  await saveGrade(await requireUserId(), id, checkedGrade);
  refresh();
}

/** Takes a graded job off the list for good, then shows the updated page. */
export async function deleteJob(jobId: number) {
  const id = Id.parse(jobId);

  await deleteGradedJob(await requireUserId(), id);
  refresh();
}

/**
 * Reads the ad behind a link, so the user can check it before saving. If the app
 * can't load it, the form asks for the text and calls readAdText.
 */
export async function readAdLink(link: string) {
  await requireUserId(); // each ad read costs money

  const url = Link.parse(link);

  // The id stays the same even if the link has extras like "?utm_source=…".
  const feedJob =
    (await findFeedJob(url, getJobId(url))) ?? (await saveJobFromLink(url));

  if (feedJob) {
    return { status: "in feed" as const, job: feedJob };
  }

  const ad = await loadAd(url);

  if (!ad) {
    return { status: "needs text" as const };
  }

  const { company, skills } = await readAd(ad.adText);

  return {
    status: "read" as const,
    ad: { url: ad.url, adText: ad.adText, title: ad.title, company, skills },
  };
}

/** Finds the title, company and skills in an ad the user pasted. */
export async function readAdText(adText: string) {
  await requireUserId();

  return readAd(RequiredText.parse(adText));
}

/** Saves a user-added job, then shows the updated page. */
export async function addAd(ad: z.input<typeof NewAd>) {
  const checkedAd = NewAd.parse(ad);

  await saveUserAddedJob(await requireUserId(), checkedAd);
  refresh();
}

/** Saves an added link whose job is already in the app from a feed, then shows the updated page. */
export async function addFeedJob(jobId: number, reason: string) {
  const id = Id.parse(jobId);
  const checkedReason = Reason.parse(reason);

  await gradeFeedJobFromLink(await requireUserId(), id, checkedReason);
  refresh();
}

/** Takes a user-added job off the list, then shows the updated page. */
export async function removeUserAddedJob(jobId: number) {
  const id = Id.parse(jobId);

  await deleteUserAddedJob(await requireUserId(), id);
  refresh();
}

/** Saves the CV, "What I'm looking for" and the selected companies. */
export async function updateProfile(profile: z.input<typeof NewProfile>) {
  const checkedProfile = NewProfile.parse(profile);

  await saveProfile(await requireUserId(), checkedProfile);
  refresh();
}
