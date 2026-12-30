// @vitest-environment jsdom

import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { DailyCheck } from "../daily-check";

const { fetchMock, router } = vi.hoisted(() => ({
  fetchMock: vi.fn(),
  router: { refresh: vi.fn() },
}));

vi.mock("next/navigation", () => ({ useRouter: () => router }));

const checkingText = "Looking for new jobs…";

beforeEach(() => {
  vi.useFakeTimers(); // the test moves the clock, so it doesn't have to wait
  vi.setSystemTime(new Date("2026-12-30T10:00:00"));
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  router.refresh.mockReset();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function answer(status: string) {
  return Response.json({ status });
}

async function openPage(lastCheckDay: string | null) {
  await act(async () => {
    render(<DailyCheck lastCheckDay={lastCheckDay}>No new jobs</DailyCheck>);
  });
}

async function wait(seconds: number) {
  await act(() => vi.advanceTimersByTimeAsync(seconds * 1000));
}

test("asks for nothing when today's check has finished", async () => {
  await openPage("2026-12-30");
  await wait(60);

  expect(fetchMock).not.toHaveBeenCalled();
  expect(router.refresh).not.toHaveBeenCalled();
  expect(screen.getByText("No new jobs")).toBeTruthy();
});

test("starts the day's check once and shows jobs while it runs", async () => {
  let finish: (response: Response) => void = () => {};
  fetchMock.mockReturnValue(
    new Promise<Response>((resolve) => (finish = resolve)),
  );

  await openPage("2026-12-29");
  await wait(11);

  expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/check", {
    method: "POST",
    body: '{"today":"2026-12-30"}',
  });
  expect(screen.getByRole("status").textContent).toBe(checkingText);
  expect(screen.queryByText("No new jobs")).toBeNull();
  expect(router.refresh).toHaveBeenCalledTimes(2);

  await act(async () => finish(answer("done")));
  expect(screen.getByText("No new jobs")).toBeTruthy();
  expect(router.refresh).toHaveBeenCalledTimes(3); // shows the last jobs

  await wait(60);
  expect(router.refresh).toHaveBeenCalledTimes(3);
});

test("asks again while another device checks, and after a cut-off", async () => {
  fetchMock
    .mockResolvedValueOnce(answer("busy"))
    .mockResolvedValueOnce(new Response(null, { status: 504 }))
    .mockResolvedValueOnce(answer("done"));

  await openPage(null);
  await wait(15);
  expect(screen.getByText(checkingText)).toBeTruthy();

  await wait(15);
  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(screen.getByText("No new jobs")).toBeTruthy();
});

test("gives up after 3 failures in a row and says so", async () => {
  fetchMock.mockRejectedValue(new Error("no internet"));

  await openPage(null);
  await wait(120);

  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(screen.getByRole("alert").textContent).toContain("Couldn't look");
});

test("stops asking after the user leaves the page", async () => {
  fetchMock.mockResolvedValue(answer("busy"));

  await openPage(null);
  cleanup();
  await wait(60);

  expect(fetchMock).toHaveBeenCalledOnce();
  expect(router.refresh).not.toHaveBeenCalled();
});
