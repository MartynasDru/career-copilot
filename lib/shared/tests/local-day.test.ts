import { expect, test } from "vitest";
import { getLocalDay } from "../local-day";

test("the day changes at local midnight", () => {
  // Without a time zone in the text, JavaScript reads it as local time.
  expect(getLocalDay(new Date("2026-12-31T23:59:59"))).toBe("2026-12-31");
  expect(getLocalDay(new Date("2027-01-01T00:00:00"))).toBe("2027-01-01");
});
