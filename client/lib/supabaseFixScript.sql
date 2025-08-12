-- Fix the ID column to have proper UUID default
-- This will fix the "null value in column id" error

-- First, enable the UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Fix the cases table
ALTER TABLE cases ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- If the above doesn't work, try this alternative:
-- ALTER TABLE cases ALTER COLUMN id SET DEFAULT uuid_generate_v4();

-- Fix all other tables to ensure they have proper UUID defaults
ALTER TABLE clients ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE tasks ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE calendar_events ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE documents ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE user_activity ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Verify the changes (these are just for checking, don't run in production)
-- SELECT column_name, column_default 
-- FROM information_schema.columns 
-- WHERE table_name = 'cases' AND column_name = 'id';
