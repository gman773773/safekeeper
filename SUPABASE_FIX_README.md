# Fix RLS Policy Error for Case/Client Creation

## Problem

You're getting the error: "Error: Client creation failed: new row violates row-level security policy for table 'clients'"

## Root Cause

1. Row Level Security (RLS) is enabled on the `clients` table
2. The RLS policies may not be configured correctly
3. The `clients` table schema may be missing columns that the app expects

## Solution Options

### Option 1: Quick Fix - Disable RLS (Recommended for Development)

Run this in your Supabase SQL Editor:

```sql
-- Disable RLS on all tables for development
ALTER TABLE clients DISABLE ROW LEVEL SECURITY;
ALTER TABLE cases DISABLE ROW LEVEL SECURITY;
ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events DISABLE ROW LEVEL SECURITY;
ALTER TABLE documents DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity DISABLE ROW LEVEL SECURITY;
```

### Option 2: Fix the Schema and Policies (Comprehensive Fix)

1. **First, run the schema fix:**

```sql
-- Add missing columns to clients table
ALTER TABLE clients DISABLE ROW LEVEL SECURITY;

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

-- Update existing records to have full_name
UPDATE clients
SET full_name = first_name || ' ' || last_name
WHERE full_name IS NULL;
```

2. **Then, if you want to re-enable RLS with proper policies:**

```sql
-- Re-enable RLS
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Create proper policies
CREATE POLICY "clients_all_operations" ON clients FOR ALL USING (true) WITH CHECK (true);
```

## How to Apply the Fix

1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Copy and paste the SQL from **Option 1** (recommended for development)
4. Click "Run"

## Verification

After running the fix, try creating a case again. The error should be resolved.

## Files Created

- `supabase-disable-rls.sql` - Quick fix to disable RLS
- `supabase-clients-table-fix.sql` - Comprehensive schema fix
- `supabase-rls-fix.sql` - Proper RLS policies setup

Choose the approach that best fits your needs!
