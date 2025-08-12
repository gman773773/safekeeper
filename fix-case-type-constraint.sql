-- Fix the case type constraint to allow all case types used by the application
-- This resolves the error: "new row for relation "cases" violates check constraint "cases_type_check""

-- First, drop the existing constraint
ALTER TABLE cases DROP CONSTRAINT IF EXISTS cases_type_check;

-- Add the new constraint with all the case types used in the application
ALTER TABLE cases ADD CONSTRAINT cases_type_check 
CHECK (type IN (
  'idco', 
  'private', 
  'general',
  'motion-to-vacate',
  'motion-to-reopen', 
  'removal-proceedings',
  'u-visa',
  'uscis-filings',
  'asylum',
  'adjustment',
  't-visa'
));

-- Verify the constraint was applied correctly
SELECT conname, consrc 
FROM pg_constraint 
WHERE conname = 'cases_type_check';
