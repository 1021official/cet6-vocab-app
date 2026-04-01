import { mkdir } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

async function main() {
  const prismaDir = path.join(process.cwd(), "prisma");
  const databasePath = path.join(prismaDir, "dev.db");

  await mkdir(prismaDir, { recursive: true });

  const db = new DatabaseSync(databasePath);

  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS "User" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "name" TEXT,
      "email" TEXT NOT NULL,
      "passwordHash" TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");

    CREATE TABLE IF NOT EXISTS "Session" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "sessionToken" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "expires" DATETIME NOT NULL,
      CONSTRAINT "Session_userId_fkey"
        FOREIGN KEY ("userId")
        REFERENCES "User" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "Session_sessionToken_key" ON "Session"("sessionToken");

    CREATE TABLE IF NOT EXISTS "Account" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "type" TEXT NOT NULL,
      "provider" TEXT NOT NULL,
      "providerAccountId" TEXT NOT NULL,
      "refresh_token" TEXT,
      "access_token" TEXT,
      "expires_at" INTEGER,
      "token_type" TEXT,
      "scope" TEXT,
      "id_token" TEXT,
      "session_state" TEXT,
      CONSTRAINT "Account_userId_fkey"
        FOREIGN KEY ("userId")
        REFERENCES "User" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "Account_provider_providerAccountId_key"
      ON "Account"("provider", "providerAccountId");

    CREATE TABLE IF NOT EXISTS "VerificationToken" (
      "identifier" TEXT NOT NULL,
      "token" TEXT NOT NULL,
      "expires" DATETIME NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "VerificationToken_token_key"
      ON "VerificationToken"("token");
    CREATE UNIQUE INDEX IF NOT EXISTS "VerificationToken_identifier_token_key"
      ON "VerificationToken"("identifier", "token");

    CREATE TABLE IF NOT EXISTS "Unit" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "title" TEXT NOT NULL,
      "order" INTEGER NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "Unit_order_key" ON "Unit"("order");

    CREATE TABLE IF NOT EXISTS "Word" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "word" TEXT NOT NULL,
      "rank" INTEGER NOT NULL,
      "orderInUnit" INTEGER NOT NULL,
      "exampleEn" TEXT NOT NULL,
      "exampleZh" TEXT NOT NULL,
      "unitId" TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Word_unitId_fkey"
        FOREIGN KEY ("unitId")
        REFERENCES "Unit" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "Word_rank_key" ON "Word"("rank");
    CREATE UNIQUE INDEX IF NOT EXISTS "Word_unitId_orderInUnit_key"
      ON "Word"("unitId", "orderInUnit");

    CREATE TABLE IF NOT EXISTS "WordMeaning" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "order" INTEGER NOT NULL,
      "text" TEXT NOT NULL,
      "wordId" TEXT NOT NULL,
      CONSTRAINT "WordMeaning_wordId_fkey"
        FOREIGN KEY ("wordId")
        REFERENCES "Word" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "WordMeaning_wordId_order_key"
      ON "WordMeaning"("wordId", "order");

    CREATE TABLE IF NOT EXISTS "UserWordStatus" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "wordId" TEXT NOT NULL,
      "studied" BOOLEAN NOT NULL DEFAULT false,
      "inMistakeBook" BOOLEAN NOT NULL DEFAULT false,
      "mastery" TEXT NOT NULL DEFAULT 'UNSEEN',
      "lastStudiedAt" DATETIME,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "UserWordStatus_userId_fkey"
        FOREIGN KEY ("userId")
        REFERENCES "User" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE,
      CONSTRAINT "UserWordStatus_wordId_fkey"
        FOREIGN KEY ("wordId")
        REFERENCES "Word" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "UserWordStatus_userId_wordId_key"
      ON "UserWordStatus"("userId", "wordId");
  `);

  db.close();

  console.log(`SQLite schema is ready at ${databasePath}`);
}

main().catch((error) => {
  console.error("Failed to prepare SQLite schema.", error);
  process.exit(1);
});
