-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Evaluation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "evaluateeId" INTEGER,
    "evaluateeName" TEXT NOT NULL DEFAULT '',
    "departmentId" INTEGER NOT NULL DEFAULT 1,
    "evaluatorName" TEXT NOT NULL,
    "evaluatorType" TEXT NOT NULL,
    "evaluatorRole" TEXT NOT NULL DEFAULT '',
    "evaluateeRole" TEXT NOT NULL DEFAULT '',
    "division" TEXT NOT NULL DEFAULT '',
    "quarter" TEXT NOT NULL DEFAULT '',
    "totalScore" REAL NOT NULL,
    "percentile" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Evaluation_evaluateeId_fkey" FOREIGN KEY ("evaluateeId") REFERENCES "Employee" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Evaluation_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Evaluation" ("createdAt", "departmentId", "evaluateeId", "evaluateeName", "evaluateeRole", "evaluatorName", "evaluatorRole", "evaluatorType", "id", "percentile", "quarter", "totalScore") SELECT "createdAt", "departmentId", "evaluateeId", "evaluateeName", "evaluateeRole", "evaluatorName", "evaluatorRole", "evaluatorType", "id", "percentile", "quarter", "totalScore" FROM "Evaluation";
DROP TABLE "Evaluation";
ALTER TABLE "new_Evaluation" RENAME TO "Evaluation";
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
