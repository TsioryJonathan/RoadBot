ALTER TABLE "SavedPlan" ADD COLUMN "shareToken" TEXT;
CREATE UNIQUE INDEX "SavedPlan_shareToken_key" ON "SavedPlan"("shareToken");
