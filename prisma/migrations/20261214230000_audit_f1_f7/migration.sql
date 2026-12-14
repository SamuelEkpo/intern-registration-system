-- Audit findings F-1..F-7: additive-only and idempotent (IF NOT EXISTS),
-- following the audit-remediation baseline pattern. No drops, no data loss:
-- existing interns keep a NULL reference/consent (new applications get both),
-- and the reset-token table starts empty.
ALTER TABLE "Intern" ADD COLUMN IF NOT EXISTS "reference" TEXT;
ALTER TABLE "Intern" ADD COLUMN IF NOT EXISTS "consentPrivacyAt" TIMESTAMP(3);
ALTER TABLE "Intern" ADD COLUMN IF NOT EXISTS "consentTermsAt" TIMESTAMP(3);
CREATE UNIQUE INDEX IF NOT EXISTS "Intern_reference_key" ON "Intern"("reference");
CREATE TABLE IF NOT EXISTS "PasswordResetToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "PasswordResetToken_tokenHash_key" ON "PasswordResetToken"("tokenHash");
CREATE INDEX IF NOT EXISTS "PasswordResetToken_userId_idx" ON "PasswordResetToken"("userId");
DO $$ BEGIN
  ALTER TABLE "PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
