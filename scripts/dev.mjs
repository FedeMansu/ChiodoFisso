// npm run dev: one command for local development.
//
// 1. If DATABASE_URL points at the local PGlite database and nothing is listening
//    there yet, starts it (same as `npm run db`).
// 2. Creates the tables and loads the sample content if the database is empty
//    (same as `npm run db:setup`).
// 3. Starts `next dev`. Extra arguments are passed through: npm run dev -- -p 3001
//
// Ctrl+C stops everything.
import { spawn } from "node:child_process";
import net from "node:net";

try {
  process.loadEnvFile(new URL("../.env.local", import.meta.url));
} catch {
  // No .env.local: rely on the environment
}

const LOCAL_DB_PORT = 54320;
const bin = (name) => new URL(`../node_modules/.bin/${name}`, import.meta.url).pathname;
const shell = process.platform === "win32";
const children = [];

function stopAll(code = 0) {
  for (const child of children) if (child.exitCode === null) child.kill("SIGTERM");
  process.exit(code);
}
process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));

function isListening(host, port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    socket.once("connect", () => (socket.end(), resolve(true)));
    socket.once("error", () => resolve(false));
  });
}

function run(command, args, options = {}) {
  const child = spawn(command, args, { stdio: "inherit", shell, ...options });
  children.push(child);
  return child;
}

async function startLocalDatabase() {
  console.log(`▶ Starting the local database on port ${LOCAL_DB_PORT}…`);
  const db = run(bin("pglite-server"), ["--db=.pglite", `--port=${LOCAL_DB_PORT}`, "--max-connections=10"], {
    stdio: ["ignore", "ignore", "inherit"],
  });
  db.once("exit", (code) => {
    console.error(`✗ The local database stopped (exit code ${code}).`);
    stopAll(1);
  });

  for (let i = 0; i < 150; i++) {
    if (await isListening("127.0.0.1", LOCAL_DB_PORT)) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  console.error("✗ The local database did not start within 30 seconds.");
  stopAll(1);
}

const url = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : null;
const isLocalDb =
  url && ["127.0.0.1", "localhost"].includes(url.hostname) && Number(url.port) === LOCAL_DB_PORT;

if (isLocalDb) {
  if (await isListening("127.0.0.1", LOCAL_DB_PORT)) {
    console.log(`• Local database already running on port ${LOCAL_DB_PORT}`);
  } else {
    await startLocalDatabase();
  }

  const setup = run(process.execPath, [new URL("./db-setup.mjs", import.meta.url).pathname]);
  const setupCode = await new Promise((resolve) => setup.once("exit", resolve));
  if (setupCode !== 0) stopAll(setupCode ?? 1);
}

const next = run(bin("next"), ["dev", ...process.argv.slice(2)]);
next.once("exit", (code) => stopAll(code ?? 0));
