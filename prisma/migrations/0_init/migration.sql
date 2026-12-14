-- Baseline migration representing the full current schema.
-- On the pre-existing production DB (created via db push) this is marked
-- applied via `prisma migrate resolve --applied 0_init` by scripts/migrate.mjs
-- and never executed against existing data.
CREATE TYPE "Role" AS ENUM ('HR_ADMIN', 'MENTOR', 'INTERN', 'IT');
CREATE TYPE "InternStatus" AS ENUM ('APPLIED', 'APPROVED', 'ONBOARDED', 'ACTIVE', 'COMPLETED', 'TERMINATED', 'REJECTED');
CREATE TYPE "Decision" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "AgreementType" AS ENUM ('INTERNSHIP_AGREEMENT', 'NDA', 'IP_ASSIGNMENT');
CREATE TYPE "AccessSystem" AS ENUM ('EMAIL', 'GITHUB', 'SLACK', 'VPN', 'EQUIPMENT', 'WIKI');
CREATE TYPE "EvalType" AS ENUM ('MIDPOINT', 'FINAL');

CREATE TABLE "User" (
    "id" TEXT NOT NULL, "name" TEXT NOT NULL, "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL, "googleId" TEXT, "githubId" TEXT,
    "role" "Role" NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Cohort" (
    "id" TEXT NOT NULL, "name" TEXT NOT NULL,
    "intakeStart" TIMESTAMP(3) NOT NULL, "intakeEnd" TIMESTAMP(3) NOT NULL,
    "tracks" TEXT[], "isDemo" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Cohort_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Intern" (
    "id" TEXT NOT NULL, "userId" TEXT, "name" TEXT NOT NULL, "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL, "university" TEXT NOT NULL, "course" TEXT NOT NULL,
    "graduationYear" INTEGER NOT NULL, "resumeUrl" TEXT, "portfolioUrl" TEXT,
    "track" TEXT NOT NULL, "cohortId" TEXT NOT NULL,
    "status" "InternStatus" NOT NULL DEFAULT 'APPLIED',
    "durationMonths" INTEGER NOT NULL DEFAULT 3,
    "startDate" TIMESTAMP(3), "endDate" TIMESTAMP(3), "eligibilityNotes" TEXT,
    "conversionFlag" BOOLEAN NOT NULL DEFAULT false, "exitSurvey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Intern_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Application" (
    "id" TEXT NOT NULL, "internId" TEXT NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "mentorDecision" "Decision" NOT NULL DEFAULT 'PENDING',
    "mentorDecidedBy" TEXT, "mentorDecidedAt" TIMESTAMP(3),
    "hrDecision" "Decision" NOT NULL DEFAULT 'PENDING',
    "hrDecidedBy" TEXT, "hrDecidedAt" TIMESTAMP(3), "notes" TEXT,
    CONSTRAINT "Application_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Agreement" (
    "id" TEXT NOT NULL, "internId" TEXT NOT NULL, "type" "AgreementType" NOT NULL,
    "body" TEXT NOT NULL, "signedAt" TIMESTAMP(3), "signatureName" TEXT,
    CONSTRAINT "Agreement_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "AccessGrant" (
    "id" TEXT NOT NULL, "internId" TEXT NOT NULL, "system" "AccessSystem" NOT NULL,
    "grantedAt" TIMESTAMP(3), "grantedBy" TEXT, "revokedAt" TIMESTAMP(3), "revokedBy" TEXT,
    CONSTRAINT "AccessGrant_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "MentorAssignment" (
    "id" TEXT NOT NULL, "internId" TEXT NOT NULL, "mentorId" TEXT NOT NULL,
    "team" TEXT NOT NULL, "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MentorAssignment_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Evaluation" (
    "id" TEXT NOT NULL, "internId" TEXT NOT NULL, "type" "EvalType" NOT NULL,
    "submittedById" TEXT NOT NULL, "score" INTEGER NOT NULL, "notes" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Evaluation_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "AttendanceEntry" (
    "id" TEXT NOT NULL, "internId" TEXT NOT NULL, "date" TIMESTAMP(3) NOT NULL,
    "type" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'RECORDED',
    CONSTRAINT "AttendanceEntry_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "WeeklyCheckIn" (
    "id" TEXT NOT NULL, "internId" TEXT NOT NULL, "weekOf" TIMESTAMP(3) NOT NULL,
    "notes" TEXT NOT NULL, "projectUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WeeklyCheckIn_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL, "actorId" TEXT, "action" TEXT NOT NULL, "entity" TEXT NOT NULL,
    "entityId" TEXT NOT NULL, "detail" TEXT, "ipAddress" TEXT, "userAgent" TEXT,
    "metadata" JSONB, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL, "toEmail" TEXT NOT NULL, "subject" TEXT NOT NULL, "body" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'QUEUED', "attempts" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT, "nextRetryAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "sentAt" TIMESTAMP(3),
    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "ActivationToken" (
    "id" TEXT NOT NULL, "userId" TEXT NOT NULL, "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL, "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ActivationToken_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "LoginAttempt" (
    "id" TEXT NOT NULL, "email" TEXT NOT NULL, "ipAddress" TEXT NOT NULL,
    "success" BOOLEAN NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LoginAttempt_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");
CREATE UNIQUE INDEX "User_githubId_key" ON "User"("githubId");
CREATE UNIQUE INDEX "Intern_userId_key" ON "Intern"("userId");
CREATE UNIQUE INDEX "Intern_email_key" ON "Intern"("email");
CREATE UNIQUE INDEX "Application_internId_key" ON "Application"("internId");
CREATE UNIQUE INDEX "Agreement_internId_type_key" ON "Agreement"("internId", "type");
CREATE UNIQUE INDEX "AccessGrant_internId_system_key" ON "AccessGrant"("internId", "system");
CREATE UNIQUE INDEX "MentorAssignment_internId_key" ON "MentorAssignment"("internId");
CREATE UNIQUE INDEX "ActivationToken_tokenHash_key" ON "ActivationToken"("tokenHash");
CREATE INDEX "ActivationToken_userId_idx" ON "ActivationToken"("userId");
CREATE INDEX "LoginAttempt_email_ipAddress_createdAt_idx" ON "LoginAttempt"("email", "ipAddress", "createdAt");
CREATE INDEX "LoginAttempt_ipAddress_createdAt_idx" ON "LoginAttempt"("ipAddress", "createdAt");
CREATE INDEX "Notification_status_nextRetryAt_idx" ON "Notification"("status", "nextRetryAt");
CREATE INDEX "AuditLog_entity_entityId_createdAt_idx" ON "AuditLog"("entity", "entityId", "createdAt");
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt");

ALTER TABLE "Intern" ADD CONSTRAINT "Intern_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Intern" ADD CONSTRAINT "Intern_cohortId_fkey" FOREIGN KEY ("cohortId") REFERENCES "Cohort"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Application" ADD CONSTRAINT "Application_internId_fkey" FOREIGN KEY ("internId") REFERENCES "Intern"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Agreement" ADD CONSTRAINT "Agreement_internId_fkey" FOREIGN KEY ("internId") REFERENCES "Intern"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AccessGrant" ADD CONSTRAINT "AccessGrant_internId_fkey" FOREIGN KEY ("internId") REFERENCES "Intern"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "MentorAssignment" ADD CONSTRAINT "MentorAssignment_internId_fkey" FOREIGN KEY ("internId") REFERENCES "Intern"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "MentorAssignment" ADD CONSTRAINT "MentorAssignment_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Evaluation" ADD CONSTRAINT "Evaluation_internId_fkey" FOREIGN KEY ("internId") REFERENCES "Intern"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Evaluation" ADD CONSTRAINT "Evaluation_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AttendanceEntry" ADD CONSTRAINT "AttendanceEntry_internId_fkey" FOREIGN KEY ("internId") REFERENCES "Intern"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "WeeklyCheckIn" ADD CONSTRAINT "WeeklyCheckIn_internId_fkey" FOREIGN KEY ("internId") REFERENCES "Intern"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ActivationToken" ADD CONSTRAINT "ActivationToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
