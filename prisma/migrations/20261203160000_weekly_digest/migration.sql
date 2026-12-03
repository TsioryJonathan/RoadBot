ALTER TABLE "user" ADD COLUMN "digestOptOut" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "user" ADD COLUMN "digestSentAt" TIMESTAMP(3);
CREATE INDEX "user_digestSentAt_idx" ON "user"("digestSentAt");
