-- Temporary fix: Disable Row Level Security for development
-- This allows all operations on these tables without authentication restrictions
-- WARNING: Only use this in development environments

-- Disable RLS on main tables
ALTER TABLE clients DISABLE ROW LEVEL SECURITY;
ALTER TABLE cases DISABLE ROW LEVEL SECURITY;
ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events DISABLE ROW LEVEL SECURITY;
ALTER TABLE documents DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity DISABLE ROW LEVEL SECURITY;

-- Verify RLS is disabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('clients', 'cases', 'tasks', 'calendar_events', 'documents', 'user_activity');

-- The output should show rowsecurity = false for all tables
