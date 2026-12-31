import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { expect, test } from "vitest";
import { config } from "../proxy";

/** True if a visitor without a login is sent to the login page. */
function needsLogin(url: string) {
  return unstable_doesMiddlewareMatch({ config, nextConfig: {}, url });
}

test.each([
  "/demo",
  "/demo?job=3",
  "/demo/graded",
  "/demo/graded?job=13",
  "/demo/profile",
])("%s opens without a login", (url) => {
  expect(needsLogin(url)).toBe(false);
});

test.each(["/", "/?job=3", "/graded", "/profile", "/demographics"])(
  "%s needs a login",
  (url) => {
    expect(needsLogin(url)).toBe(true);
  },
);
