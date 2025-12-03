/*
  Warnings:

  - You are about to drop the column `evaluatorType` on the `Evaluation` table. All the data in the column will be lost.
  - You are about to drop the column `evaluatorType` on the `QuestionWeight` table. All the data in the column will be lost.
  - Added the required column `employeeCategory` to the `Evaluation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `employeeCategory` to the `QuestionWeight` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Evaluation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "evaluateeId" INTEGER,
    "evaluateeName" TEXT NOT NULL DEFAULT '',
    "departmentId" INTEGER NOT NULL DEFAULT 1,
    "evaluatorName" TEXT NOT NULL,
    "employeeCategory" TEXT NOT NULL,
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
INSERT INTO "new_Evaluation" ("createdAt", "departmentId", "division", "evaluateeId", "evaluateeName", "evaluateeRole", "evaluatorName", "evaluatorRole", "id", "percentile", "quarter", "totalScore") SELECT "createdAt", "departmentId", "division", "evaluateeId", "evaluateeName", "evaluateeRole", "evaluatorName", "evaluatorRole", "id", "percentile", "quarter", "totalScore" FROM "Evaluation";
DROP TABLE "Evaluation";
ALTER TABLE "new_Evaluation" RENAME TO "Evaluation";
CREATE TABLE "new_QuestionWeight" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "questionId" INTEGER NOT NULL,
    "employeeCategory" TEXT NOT NULL,
    "weight" REAL NOT NULL,
    CONSTRAINT "QuestionWeight_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_QuestionWeight" ("id", "questionId", "weight") SELECT "id", "questionId", "weight" FROM "QuestionWeight";
DROP TABLE "QuestionWeight";
ALTER TABLE "new_QuestionWeight" RENAME TO "QuestionWeight";
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
