-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Evaluation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "evaluateeId" INTEGER NOT NULL,
    "evaluatorName" TEXT NOT NULL,
    "evaluatorType" TEXT NOT NULL,
    "totalScore" REAL NOT NULL,
    "percentile" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Evaluation_evaluateeId_fkey" FOREIGN KEY ("evaluateeId") REFERENCES "Employee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Evaluation" ("createdAt", "evaluateeId", "evaluatorName", "evaluatorType", "id", "totalScore") SELECT "createdAt", "evaluateeId", "evaluatorName", "evaluatorType", "id", "totalScore" FROM "Evaluation";
DROP TABLE "Evaluation";
ALTER TABLE "new_Evaluation" RENAME TO "Evaluation";
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
