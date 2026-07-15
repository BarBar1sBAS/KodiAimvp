import { fileURLToPath } from "node:url";

process.env.DATABASE_PATH = "./data/e2e.db";
process.chdir(fileURLToPath(new URL("../apps/api", import.meta.url)));
await import("../apps/api/src/db/migrate.ts");
