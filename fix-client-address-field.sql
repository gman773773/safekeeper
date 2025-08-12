-- Fix missing clientAddress field in cases table
-- This resolves the error: "Could not find the 'clientAddress' column of 'cases' in the schema cache"

-- Option 1: Add clientAddress field to cases table (quick fix)
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_address TEXT;

-- Option 2: Add all client address fields to cases table (more comprehensive)
-- Uncomment these lines if you want separate address fields:
-- ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_street TEXT;
-- ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_city TEXT;
-- ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_state TEXT;
-- ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_zip TEXT;

-- Verify the column was added
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'cases' 
AND column_name = 'client_address';
