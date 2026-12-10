import { NextRequest } from "next/server";
import { expect, it } from "vitest";
import { proxy } from "./proxy";

function visit(path: string, signedIn: boolean) {
  const headers: HeadersInit = signedIn ? { cookie: "refreshToken=abc" } : {};
  return proxy(new NextRequest(`http://app.test${path}`, { headers })).headers.get("location");
}

it.each([
  ["/dashboard", false, "http://app.test/login?from=%2Fdashboard"],
  ["/dashboard", true, null],
  ["/login", true, "http://app.test/dashboard"],
  ["/register", true, "http://app.test/dashboard"],
  ["/forgot-password", true, "http://app.test/dashboard"],
  ["/login", false, null]
])("%s with a session: %s", (path, signedIn, redirect) => {
  expect(visit(path, signedIn)).toBe(redirect);
});
