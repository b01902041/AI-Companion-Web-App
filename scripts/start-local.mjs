import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";

// This script runs on the user's computer. It never resets or discards local work.
const root = fileURLToPath(new URL("../", import.meta.url));
const windows = process.platform === "win32";
function run(command, args, capture = false) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: capture ? "pipe" : "inherit",
    encoding: "utf8",
    shell: windows && command === "npm",
  });
  if (result.error || result.status !== 0) {
    throw new Error(
      `${command} ${args.join(" ")} failed. ${capture ? result.stderr || "" : ""}`,
    );
  }
  return capture ? result.stdout.trim() : "";
}
async function findPort() {
  for (let port = 3000; port < 3011; port++) {
    const available = await new Promise((resolve) => {
      const server = createServer();
      server.once("error", () => resolve(false));
      server.listen(port, "127.0.0.1", () => server.close(() => resolve(true)));
    });
    if (available) return port;
  }
  throw new Error(
    "Ports 3000–3010 are busy. Close an old development server and try again.",
  );
}
try {
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 20 || (major === 20 && minor < 9))
    throw new Error("Install Node.js 24 LTS before opening AI Companion.");
  const branch = run("git", ["branch", "--show-current"], true);
  if (branch !== "main")
    throw new Error(
      "Switch this local checkout to main before using the launcher. Your files have not been changed.",
    );
  const modified = run(
    "git",
    ["status", "--porcelain", "--untracked-files=no"],
    true,
  );
  if (modified)
    throw new Error(
      "You have local edits. Commit or stash them before syncing. Your files have not been changed.",
    );
  console.log("\nSyncing AI Companion from GitHub…\n");
  run("git", ["pull", "--ff-only", "origin", "main"]);
  run("npm", ["ci", "--no-audit", "--no-fund"]);
  const port = await findPort();
  const url = `http://localhost:${port}`;
  const child = spawn("npm", ["run", "dev", "--", "--port", String(port)], {
    cwd: root,
    stdio: "inherit",
    shell: windows,
  });
  let stopped = false;
  child.on("error", (error) => {
    console.error(error.message);
    stopped = true;
    process.exitCode = 1;
  });
  child.on("exit", (code) => {
    stopped = true;
    process.exitCode = code || 0;
  });
  process.once("SIGINT", () => {
    stopped = true;
    child.kill("SIGINT");
  });
  process.once("SIGTERM", () => {
    stopped = true;
    child.kill("SIGTERM");
  });
  let ready = false;
  for (let attempt = 0; attempt < 90 && !stopped; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1500) });
      if (response.ok && (await response.text()).includes("AI Companion")) {
        ready = true;
        break;
      }
    } catch {
      /* Next.js may still be compiling the first page. */
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  if (ready && !stopped) {
    console.log(
      `\nAI Companion is ready: ${url}\nKeep this window open. Press Ctrl+C to stop.\n`,
    );
    const command = windows
      ? "cmd"
      : process.platform === "darwin"
        ? "open"
        : "xdg-open";
    const args = windows ? ["/c", "start", "", url] : [url];
    const opener = spawn(command, args, { stdio: "ignore" });
    opener.on("error", () => console.log(`Open ${url} in your browser.`));
  } else if (!stopped) {
    console.error(
      `Startup is taking longer than expected. Check the server output, then open ${url}.`,
    );
  }
} catch (error) {
  console.error(`\n${error.message}\n`);
  process.exitCode = 1;
}
