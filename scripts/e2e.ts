import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import os from "node:os";

const root = fileURLToPath(new URL("..", import.meta.url));
const bunDir = process.env.BUN_INSTALL
  ? path.join(process.env.BUN_INSTALL, "bin")
  : path.join(os.homedir(), ".bun", "bin");
const bun = path.join(bunDir, process.platform === "win32" ? "bun.exe" : "bun");

await import("./e2e-migrate.ts");

function run(
  args: string[],
  env: Record<string, string | undefined>,
): ReturnType<typeof spawn> {
  return spawn(bun, args, {
    cwd: root,
    env: { ...process.env, PATH: `${bunDir}${path.delimiter}${process.env.PATH ?? ""}`, ...env },
    stdio: "inherit",
    shell: false,
  });
}

const api = run(["--env-file=.env", "run", "--filter", "@kodiai/api", "dev"], {
  PORT: "3001",
  WEB_ORIGIN: "http://localhost:5173",
  BETTER_AUTH_SECRET: "dev-only-secret-change-me-32chars!!",
  BETTER_AUTH_URL: "http://localhost:3001",
  DATABASE_PATH: "./data/e2e.db",
  DEMO_MODE: "true",
  DEEPSEEK_API_KEY: "",
});
const web = run(["run", "--filter", "@kodiai/web", "dev"], {});

async function waitUrl(url: string, ms = 60_000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status < 500) return;
    } catch {
      /* retry */
    }
    await Bun.sleep(200);
  }
  throw new Error(`Timeout waiting for ${url}`);
}

function killTree(child: ReturnType<typeof spawn>) {
  if (child.pid == null) return;
  if (process.platform === "win32") {
    spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    child.kill("SIGTERM");
  }
}

try {
  await waitUrl("http://localhost:3001/health");
  await waitUrl("http://localhost:5173");
  const code = await new Promise<number>((resolve) => {
    const pw = spawn("bunx", ["playwright", "test"], {
      cwd: root,
      env: process.env,
      stdio: "inherit",
      shell: true,
    });
    pw.on("exit", (c) => resolve(c ?? 1));
  });
  killTree(api);
  killTree(web);
  process.exit(code);
} catch (e) {
  killTree(api);
  killTree(web);
  console.error(e);
  process.exit(1);
}
