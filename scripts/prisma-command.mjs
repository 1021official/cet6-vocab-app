import { spawnSync } from "node:child_process";
import path from "node:path";

function detectTarget() {
  const explicitTarget = process.env.PRISMA_TARGET?.trim().toLowerCase();

  if (explicitTarget === "sqlite" || explicitTarget === "postgres") {
    return explicitTarget;
  }

  const databaseUrl = process.env.DATABASE_URL?.trim().toLowerCase() ?? "";

  if (databaseUrl.startsWith("file:")) {
    return "sqlite";
  }

  if (
    databaseUrl.startsWith("postgresql:") ||
    databaseUrl.startsWith("postgres:") ||
    databaseUrl.startsWith("prisma+postgres:")
  ) {
    return "postgres";
  }

  return "sqlite";
}

const target = detectTarget();
const schemaPath =
  target === "postgres"
    ? path.join("prisma", "schema.postgres.prisma")
    : path.join("prisma", "schema.prisma");

const inputArgs = process.argv.slice(2);
const hasSchemaArg = inputArgs.includes("--schema");
const prismaArgs = ["prisma", ...inputArgs];

if (!hasSchemaArg) {
  prismaArgs.push("--schema", schemaPath);
}

console.log(
  `Running Prisma with the ${target} schema: ${hasSchemaArg ? "(custom --schema)" : schemaPath}`,
);

const result =
  process.platform === "win32"
    ? spawnSync(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", "npx", ...prismaArgs], {
        stdio: "inherit",
        env: process.env,
      })
    : spawnSync("npx", prismaArgs, {
        stdio: "inherit",
        env: process.env,
      });

if (result.error) {
  console.error("Failed to execute Prisma.", result.error);
}

if (typeof result.status === "number") {
  process.exit(result.status);
}

process.exit(1);
