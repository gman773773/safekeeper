-- Simple diagnostic and fix for document ID generation issue

-- 1. First, let's check if uuid extension is enabled
SELECT * FROM pg_extension WHERE extname = 'uuid-ossp';

-- 2. Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 3. Check the current documents table structure
SELECT column_name, data_type, column_default, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'documents' 
ORDER BY ordinal_position;

-- 4. Update the documents table to ensure UUID default is set correctly
ALTER TABLE documents ALTER COLUMN id SET DEFAULT uuid_generate_v4();

-- 5. Test that the function works
SELECT uuid_generate_v4() as test_uuid;

-- 6. Simple test insert (remove this part after testing)
-- INSERT INTO documents (title, type, file_name, file_size, mime_type, uploaded_by) 
-- VALUES ('Test Doc', 'other', 'test.pdf', 1024, 'application/pdf', 'Test User');

-- 7. Check if any triggers are interfering
SELECT tgname, tgenabled, tgtype 
FROM pg_trigger 
WHERE tgrelid = 'documents'::regclass;

-- 8. If there are problematic triggers, you can disable them:
-- DROP TRIGGER IF EXISTS trigger_ensure_document_id ON documents;
