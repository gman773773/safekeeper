-- Final comprehensive fix for document ID generation

-- 1. Ensure uuid-ossp extension is enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Check current documents table structure
SELECT column_name, data_type, column_default, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'documents' 
AND column_name = 'id';

-- 3. Set the default for the id column to generate UUIDs
ALTER TABLE documents ALTER COLUMN id SET DEFAULT uuid_generate_v4();

-- 4. Make sure the column is NOT NULL
ALTER TABLE documents ALTER COLUMN id SET NOT NULL;

-- 5. Remove any problematic triggers that might interfere
DROP TRIGGER IF EXISTS trigger_ensure_document_id ON documents;

-- 6. Test that UUID generation works
SELECT uuid_generate_v4() as test_uuid;

-- 7. Test insertion without providing ID (this should work now)
INSERT INTO documents (title, type, file_name, file_size, mime_type, uploaded_by) 
VALUES ('Test Document', 'other', 'test.pdf', 1024, 'application/pdf', 'Test User');

-- 8. Verify the test record was created with auto-generated ID
SELECT id, title FROM documents WHERE title = 'Test Document';

-- 9. Clean up test record
DELETE FROM documents WHERE title = 'Test Document';

-- 10. Final verification - check the table is ready
SELECT column_name, data_type, column_default, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'documents' 
AND column_name = 'id';
