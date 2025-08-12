-- Add missing client contact fields to the cases table
-- Run this in your Supabase SQL editor to fix contact information saving

ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_address TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_email TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_phone TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_date_of_birth DATE;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_notes TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS emergency_contact TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS preferred_language TEXT;

-- Verify columns were added
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'cases'
AND column_name IN ('client_address', 'client_email', 'client_phone', 'client_date_of_birth', 'client_notes', 'emergency_contact', 'preferred_language')
ORDER BY column_name;
