-- Add client_address column to cases table
-- This fixes the error: "Could not find the 'clientAddress' column of 'cases' in the schema cache"

-- Add the column if it doesn't exist
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_address TEXT;

-- Verify the column was added
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'cases' 
AND column_name = 'client_address';

-- Optional: Update existing cases with client address from clients table
-- Uncomment the following lines if you want to populate existing cases:
/*
UPDATE cases 
SET client_address = COALESCE(
    clients.address_street || ', ' || 
    clients.address_city || ', ' || 
    clients.address_state || ' ' || 
    clients.address_zip, 
    'Address not available'
)
FROM clients 
WHERE cases.client_id = clients.id 
AND cases.client_address IS NULL;
*/
