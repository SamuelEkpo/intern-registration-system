ALTER TABLE "Intern" ADD COLUMN IF NOT EXISTS "retentionRecommendation" TEXT;
ALTER TABLE "TaskSubmission" ADD COLUMN IF NOT EXISTS "feedback" TEXT;
ALTER TABLE "TaskSubmission" ADD COLUMN IF NOT EXISTS "score" INTEGER;
ALTER TABLE "TaskSubmission" ADD COLUMN IF NOT EXISTS "reviewedBy" TEXT;
ALTER TABLE "TaskSubmission" ADD COLUMN IF NOT EXISTS "reviewedAt" TIMESTAMP(3);
CREATE TABLE IF NOT EXISTS "WeeklyTask" ("id" TEXT NOT NULL,"internId" TEXT NOT NULL,"title" TEXT NOT NULL,"description" TEXT NOT NULL,"dueDate" TIMESTAMP(3),"status" TEXT NOT NULL DEFAULT 'ASSIGNED',"assignedBy" TEXT,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "WeeklyTask_pkey" PRIMARY KEY ("id"));
CREATE INDEX IF NOT EXISTS "WeeklyTask_internId_createdAt_idx" ON "WeeklyTask"("internId","createdAt");
DO $$ BEGIN ALTER TABLE "WeeklyTask" ADD CONSTRAINT "WeeklyTask_internId_fkey" FOREIGN KEY ("internId") REFERENCES "Intern"("id") ON DELETE RESTRICT ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
