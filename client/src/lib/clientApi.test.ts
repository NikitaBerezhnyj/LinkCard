// @vitest-environment jsdom
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "@/stores/authStore";
import { useMockServer } from "@/test/server";

// Same origin as the test page, like production, so there are no CORS preflights.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_BACKEND_API_URL = "http://localhost:3000/backend";
});

const { clientApi } = await import("./clientApi");

const server = useMockServer();

const meRequiresNewToken = http.get("http://localhost:3000/backend/users/me", ({ request }) =>
  request.headers.get("authorization") === "Bearer new"
    ? HttpResponse.json({ username: "alice" })
    : new HttpResponse(null, { status: 401 })
);

describe("clientApi with an expired access token", () => {
  beforeEach(() => useAuthStore.getState().setAccessToken("old"));

  it("refreshes once for parallel requests and repeats them", async () => {
    let refreshes = 0;
    server.use(
      meRequiresNewToken,
      http.post("*/api/auth/refresh", () => {
        refreshes++;
        return HttpResponse.json({ accessToken: "new" });
      })
    );

    const responses = await Promise.all([clientApi.get("/users/me"), clientApi.get("/users/me")]);

    expect(responses.map(r => r.data.username)).toEqual(["alice", "alice"]);
    expect(refreshes).toBe(1);
    expect(useAuthStore.getState().accessToken).toBe("new");
  });

  it("signs out when the refresh fails", async () => {
    server.use(
      meRequiresNewToken,
      http.post("*/api/auth/refresh", () => new HttpResponse(null, { status: 401 }))
    );

    await expect(clientApi.get("/users/me")).rejects.toMatchObject({ status: 401 });

    expect(useAuthStore.getState()).toMatchObject({ accessToken: null, isAuthenticated: false });
  });

  it("does not loop when the repeated request is rejected too", async () => {
    let calls = 0;
    server.use(
      http.get("http://localhost:3000/backend/users/me", () => {
        calls++;
        return new HttpResponse(null, { status: 401 });
      }),
      http.post("*/api/auth/refresh", () => HttpResponse.json({ accessToken: "new" }))
    );

    await expect(clientApi.get("/users/me")).rejects.toMatchObject({ status: 401 });
    expect(calls).toBe(2);
  });
});
