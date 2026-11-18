CREATE TABLE "SurveyAnalysis" (
 "id" TEXT NOT NULL, "userId" TEXT NOT NULL, "fingerprint" TEXT NOT NULL,
 "jsonData" JSONB NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "SurveyAnalysis_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "SurveyAnalysis_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "SurveyAnalysis_userId_fingerprint_key" ON "SurveyAnalysis"("userId", "fingerprint");
CREATE INDEX "SurveyAnalysis_userId_createdAt_idx" ON "SurveyAnalysis"("userId", "createdAt");
CREATE TABLE "SavedPlan" (
 "id" TEXT NOT NULL, "userId" TEXT NOT NULL, "sourceId" TEXT NOT NULL, "title" TEXT NOT NULL,
 "career" JSONB NOT NULL, "completed" INTEGER[] DEFAULT ARRAY[]::INTEGER[], "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "SavedPlan_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "SavedPlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "SavedPlan_userId_sourceId_key" ON "SavedPlan"("userId", "sourceId");
CREATE INDEX "SavedPlan_userId_createdAt_idx" ON "SavedPlan"("userId", "createdAt");
