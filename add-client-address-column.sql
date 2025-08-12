-- Add client contact columns to the cases table
-- This fixes the errors:
--   "column cases.client_address does not exist"
--   "column cases.client_email does not exist"
--   "column cases.client_phone does not exist"

-- Step 1: Add the columns
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_address TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_email TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_phone TEXT;

-- Step 2: Verify the columns were added successfully
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'cases'
AND column_name IN ('client_address', 'client_email', 'client_phone')
ORDER BY column_name;

-- Step 3: (Optional) Populate existing cases with client contact data from clients table
-- Uncomment the following lines if you want to copy contact data from clients:
/*
UPDATE cases
SET client_address = COALESCE(
    CONCAT_WS(', ',
        NULLIF(clients.address_street, ''),
        NULLIF(clients.address_city, ''),
        CONCAT_WS(' ', NULLIF(clients.address_state, ''), NULLIF(clients.address_zip, ''))
    ),
    'No address on file'
),
client_email = COALESCE(clients.email, 'No email on file'),
client_phone = COALESCE(clients.phone, 'No phone on file')
FROM clients
WHERE cases.client_id = clients.id
AND (cases.client_address IS NULL OR cases.client_address = ''
     OR cases.client_email IS NULL OR cases.client_email = ''
     OR cases.client_phone IS NULL OR cases.client_phone = '');
*/

-- Verification query to check if everything worked
SELECT
    COUNT(*) as total_cases,
    COUNT(client_address) as cases_with_address,
    COUNT(client_email) as cases_with_email,
    COUNT(client_phone) as cases_with_phone,
    COUNT(*) - COUNT(client_address) as cases_without_address,
    COUNT(*) - COUNT(client_email) as cases_without_email,
    COUNT(*) - COUNT(client_phone) as cases_without_phone
FROM cases;
