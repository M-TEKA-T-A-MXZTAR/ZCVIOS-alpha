CREATE TABLE "ProfileCalendar" (
  "ownerId" TEXT NOT NULL PRIMARY KEY,
  "ianaZone" TEXT NOT NULL DEFAULT 'UTC',
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ProfileCalendar_ownerId_fkey"
    FOREIGN KEY ("ownerId") REFERENCES "User" ("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "ProfileCalendar" ("ownerId", "ianaZone", "updatedAt")
SELECT "id", 'UTC', CURRENT_TIMESTAMP
FROM "User";
