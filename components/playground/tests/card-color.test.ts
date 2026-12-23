import { describe, expect, it } from "vitest";
import { getCardColor } from "../card-color";

describe("getCardColor", () => {
  it("gives each of the last 7 days its own weekday", () => {
    const days = [17, 18, 19, 20, 21, 22, 23];

    expect(
      days.map((day) => getCardColor(`2026-12-${day}`, "2026-12-23")),
    ).toEqual([
      "thursday",
      "friday",
      "saturday",
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
    ]);
  });

  it("keeps a job's colour until it is a week old", () => {
    expect(getCardColor("2026-12-17", "2026-12-23")).toBe("thursday");
    expect(getCardColor("2026-12-17", "2026-12-24")).toBe("older");
  });

  it("counts days across a new year", () => {
    expect(getCardColor("2026-12-31", "2027-01-02")).toBe("thursday");
  });
});
