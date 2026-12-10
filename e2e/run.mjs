// Starts the stand, runs the tests and removes it with its data. Extra arguments go to Playwright.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

function compose(...args) {
  const files = ["-f", "docker-compose.prod.yaml", "-f", "docker-compose.test.yaml"];
  // --env-file keeps compose away from the developer's .env.
  const options = ["compose", ...files, "--env-file", "e2e/stand.env", ...args];
  return spawnSync("docker", options, { cwd: root, stdio: "inherit" }).status ?? 1;
}

compose("down", "-v");

const playwright = process.argv.slice(2);
const command = playwright.length ? ["npx", "playwright", "test", ...playwright] : [];
let status = compose("build");
if (status === 0) status = compose("run", "--rm", "e2e", ...command);
if (status !== 0) compose("logs", "--tail=100", "server", "client", "caddy");

compose("down", "-v");
process.exit(status);
