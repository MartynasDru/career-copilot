import { afterEach, expect, test, vi } from "vitest";
import { getJobs } from "./greenhouse";

// Replaces the real fetch, so tests never use the network.
function fakeFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("turns a Greenhouse reply into titles and links", async () => {
  const fetchMock = fakeFetch(
    Response.json({
      jobs: [
        {
          id: 1,
          title: "Frontend Engineer",
          absolute_url: "https://example.com/bluefox/jobs/1",
          location: { name: "Vilnius" },
        },
        {
          id: 2,
          title: " Product Designer ",
          absolute_url: "https://example.com/bluefox/jobs/2",
          location: { name: "Remote" },
        },
      ],
    }),
  );

  const jobs = await getJobs("bluefox");

  expect(fetchMock).toHaveBeenCalledWith(
    "https://boards-api.greenhouse.io/v1/boards/bluefox/jobs",
  );
  expect(jobs).toEqual([
    {
      id: 1,
      title: "Frontend Engineer",
      url: "https://example.com/bluefox/jobs/1",
    },
    {
      id: 2,
      title: "Product Designer",
      url: "https://example.com/bluefox/jobs/2",
    },
  ]);
});

test("throws when the feed fails, instead of returning no jobs", async () => {
  fakeFetch(new Response("Not found", { status: 404 }));

  await expect(getJobs("bluefox")).rejects.toThrow(
    'Greenhouse feed "bluefox" failed with status 404',
  );
});
