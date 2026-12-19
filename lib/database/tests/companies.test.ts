import { expect, test, vi } from "vitest";
import { parseCompanies } from "../companies";

// Tests never connect to the real database.
vi.mock("../db", () => ({ db: {} }));

const bluefox = { name: "Bluefox", board: "greenhouse", boardId: "bluefox" };
const redowl = { name: "Redowl", board: "ashby", boardId: "redowl-careers" };

test("reads companies from both job boards", () => {
  const text = JSON.stringify([bluefox, redowl]);

  expect(parseCompanies(text)).toEqual([bluefox, redowl]);
});

test.each([
  {
    name: "an unknown job board",
    list: [{ ...bluefox, board: "grenhouse" }],
    error: "[0].board",
  },
  {
    name: "a missing board ID",
    list: [bluefox, { name: "Redowl", board: "ashby" }],
    error: "[1].boardId",
  },
  {
    name: "an empty company name",
    list: [{ ...bluefox, name: " " }],
    error: "[0].name",
  },
  {
    name: "two companies with the same name",
    list: [bluefox, { ...redowl, name: "Bluefox" }],
    error: "Two companies have the same name",
  },
  {
    name: "an empty list, which would delete every company",
    list: [],
    error: "data/companies.json is wrong",
  },
])("refuses $name", ({ list, error }) => {
  expect(() => parseCompanies(JSON.stringify(list))).toThrow(error);
});
