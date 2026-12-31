import { expect, test } from "vitest";
import { getCompanyColor } from "../utils";

test("a company always gets the same colour, and other companies can differ", () => {
  expect(getCompanyColor("Bluefox")).toBe(getCompanyColor("Bluefox"));
  expect(getCompanyColor("Bluefox")).not.toBe(getCompanyColor("Paperkite"));
});

test.each(["", "Ąžuolas", "株式会社"])(
  'the name "%s" gets a colour',
  (name) => {
    expect(getCompanyColor(name)).toMatch(/^bg-company-[1-6]$/);
  },
);
