import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll } from "vitest";

/** Network boundary for tests: every request must have a handler. */
export function useMockServer() {
  const server = setupServer();
  beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());
  return server;
}
