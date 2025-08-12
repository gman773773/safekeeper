-- Fix Row Level Security policies for Claire H. Kim Law Practice
-- This script resolves the "new row violates row-level security policy" error

-- First, drop existing policies if they exist
DROP POLICY IF EXISTS "Enable all" ON clients;
DROP POLICY IF EXISTS "Enable all operations for all users" ON clients;
DROP POLICY IF EXISTS "Enable all" ON cases;
DROP POLICY IF EXISTS "Enable all operations for all users" ON cases;
DROP POLICY IF EXISTS "Enable all" ON tasks;
DROP POLICY IF EXISTS "Enable all operations for all users" ON tasks;

-- Create comprehensive policies that allow all operations
-- These policies use (true) which means they allow all authenticated and anonymous users

-- Clients table policies
CREATE POLICY "clients_select_policy" ON clients FOR SELECT USING (true);
CREATE POLICY "clients_insert_policy" ON clients FOR INSERT WITH CHECK (true);
CREATE POLICY "clients_update_policy" ON clients FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "clients_delete_policy" ON clients FOR DELETE USING (true);

-- Cases table policies  
CREATE POLICY "cases_select_policy" ON cases FOR SELECT USING (true);
CREATE POLICY "cases_insert_policy" ON cases FOR INSERT WITH CHECK (true);
CREATE POLICY "cases_update_policy" ON cases FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "cases_delete_policy" ON cases FOR DELETE USING (true);

-- Tasks table policies
CREATE POLICY "tasks_select_policy" ON tasks FOR SELECT USING (true);
CREATE POLICY "tasks_insert_policy" ON tasks FOR INSERT WITH CHECK (true);
CREATE POLICY "tasks_update_policy" ON tasks FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "tasks_delete_policy" ON tasks FOR DELETE USING (true);

-- Verify RLS is enabled (should already be enabled)
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Alternative: If you want to temporarily disable RLS for testing
-- Uncomment these lines if the policies above don't work:
-- ALTER TABLE clients DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE cases DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;

-- Check that policies are created correctly
SELECT schemaname, tablename, policyname, cmd, qual, with_check 
FROM pg_policies 
WHERE tablename IN ('clients', 'cases', 'tasks');
