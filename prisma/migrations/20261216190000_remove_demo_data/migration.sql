-- Live platform: remove seeded demo intern, convert demo cohort to real cohort
-- (real applicants in that cohort are preserved).
DELETE FROM "Application" WHERE "internId" IN (SELECT id FROM "Intern" WHERE email='demo.intern@example.com');
DELETE FROM "Intern" WHERE email='demo.intern@example.com';
UPDATE "Cohort" SET name='2026 Cohort', "isDemo"=false WHERE id='demo-cohort' OR "isDemo"=true;
