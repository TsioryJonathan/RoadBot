ALTER TABLE "SavedPlan" ADD COLUMN "startedAt" TIMESTAMP(3);
CREATE TABLE "FollowUp" (
 "id" TEXT NOT NULL, "userId" TEXT NOT NULL, "kind" TEXT NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "FollowUp_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "FollowUp_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "FollowUp_userId_createdAt_idx" ON "FollowUp"("userId", "createdAt");
