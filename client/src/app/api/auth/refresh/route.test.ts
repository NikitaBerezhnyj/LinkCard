import { http, HttpResponse } from "msw";
import { beforeEach, expect, it, vi } from "vitest";
import { useMockServer } from "@/test/server";

const jar = new Map<string, string>();

// Next only provides cookies() and headers() inside a request.
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (name: string, value: string) => jar.set(name, value),
    delete: (name: string) => jar.delete(name)
  }),
  headers: async () => new Headers()
}));

vi.hoisted(() => {
  process.env.BACKEND_API_URL = "http://api.test";
});

const { POST } = await import("./route");
const server = useMockServer();

const apiAnswers = (status: number, body: object = {}) =>
  server.use(http.post("http://api.test/auth/refresh", () => HttpResponse.json(body, { status })));

beforeEach(() => {
  jar.clear();
  jar.set("refreshToken", "old");
});

it("stores the new refresh token and returns only the access token", async () => {
  apiAnswers(200, { accessToken: "access", refreshToken: "new" });

  const response = await POST();

  expect(await response.json()).toEqual({ accessToken: "access" });
  expect(jar.get("refreshToken")).toBe("new");
});

it("forgets a refresh token the API rejects", async () => {
  apiAnswers(401);

  const response = await POST();

  expect(response.status).toBe(401);
  expect(jar.has("refreshToken")).toBe(false);
});

it.each([429, 500])("keeps the session when the API answers %i", async status => {
  apiAnswers(status);

  const response = await POST();

  expect(response.status).toBe(status);
  expect(jar.get("refreshToken")).toBe("old");
});

it("answers 401 without a cookie and does not call the API", async () => {
  jar.clear();

  expect((await POST()).status).toBe(401);
});
