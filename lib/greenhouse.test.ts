import { afterEach, expect, test, vi } from "vitest";
import { getAdText, getJobs } from "./greenhouse";

// Replaces the real fetch, so tests never use the network.
function fakeFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("turns a Greenhouse reply into titles, locations and links", async () => {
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
      location: "Vilnius",
      url: "https://example.com/bluefox/jobs/1",
    },
    {
      id: 2,
      title: "Product Designer",
      location: "Remote",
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

test("turns an ad's escaped HTML into plain text", async () => {
  const fetchMock = fakeFetch(
    Response.json({
      content:
        "&lt;h2&gt;About TypeScript&lt;/h2&gt;\n" +
        "&lt;p&gt;Research &amp;amp; design at &lt;a href=&quot;https://example.com&quot;&gt;Bluefox&lt;/a&gt;&lt;/p&gt;\n" +
        "&lt;ul&gt;&lt;li&gt;React&lt;/li&gt;&lt;li&gt;Node.js&lt;/li&gt;&lt;/ul&gt;",
    }),
  );

  const text = await getAdText("bluefox", 1);

  expect(fetchMock).toHaveBeenCalledWith(
    "https://boards-api.greenhouse.io/v1/boards/bluefox/jobs/1",
  );
  expect(text.split(/\n+/)).toEqual([
    "About TypeScript",
    "Research & design at Bluefox",
    " * React",
    " * Node.js",
  ]);
});

test("throws when the ad fails to load, instead of returning no text", async () => {
  fakeFetch(new Response("Not found", { status: 404 }));

  await expect(getAdText("bluefox", 1)).rejects.toThrow(
    'Greenhouse ad 1 from "bluefox" failed with status 404',
  );
});
