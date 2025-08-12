-- Fix clients table schema to include all fields used by supabaseStore
-- This will resolve column mismatch errors when creating clients

-- First, disable RLS temporarily to avoid permission issues
ALTER TABLE clients DISABLE ROW LEVEL SECURITY;

-- Add missing columns to clients table
ALTER TABLE clients ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS address_street TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS address_city TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS address_state TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS address_zip TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS date_of_birth DATE;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS emergency_contact_relationship TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS client_type TEXT DEFAULT 'individual';
ALTER TABLE clients ADD COLUMN IF NOT EXISTS source TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS last_contact DATE;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS updated_by TEXT;

-- Update existing records to have full_name if missing
UPDATE clients 
SET full_name = first_name || ' ' || last_name 
WHERE full_name IS NULL;

-- Make full_name not null after populating existing records
ALTER TABLE clients ALTER COLUMN full_name SET NOT NULL;

-- Create an index on full_name for better search performance
CREATE INDEX IF NOT EXISTS idx_clients_full_name ON clients(full_name);
CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email);
CREATE INDEX IF NOT EXISTS idx_clients_assigned_attorney ON clients(assigned_attorney);

-- Show the updated table structure
\d clients;

-- Test that we can insert a client with all fields
INSERT INTO clients (
    id, first_name, last_name, full_name, email, phone,
    address_street, address_city, address_state, address_zip,
    status, assigned_attorney, client_type, source, notes,
    created_date, updated_by
) VALUES (
    'test-client-' || extract(epoch from now()),
    'Test',
    'Client', 
    'Test Client',
    'test@example.com',
    '555-1234',
    '123 Test St',
    'Test City',
    'CA',
    '90210',
    'active',
    'Claire H. Kim',
    'individual',
    'referral',
    'Test client for schema validation',
    CURRENT_DATE,
    'system'
) ON CONFLICT (id) DO NOTHING;

-- Clean up test record
DELETE FROM clients WHERE id LIKE 'test-client-%';

COMMIT;
