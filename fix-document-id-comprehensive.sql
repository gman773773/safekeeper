-- Comprehensive fix for document ID generation
-- This resolves the error: "null value in column "id" of relation "documents" violates not-null constraint"

-- First, let's check the current table structure
SELECT column_name, data_type, column_default, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'documents' 
AND column_name = 'id';

-- Drop existing functions and triggers if they exist
DROP TRIGGER IF EXISTS trigger_ensure_document_id ON documents;
DROP FUNCTION IF EXISTS ensure_document_id();
DROP FUNCTION IF EXISTS generate_document_id();

-- Create a reliable document ID generation function
CREATE OR REPLACE FUNCTION generate_document_id()
RETURNS TEXT AS $$
DECLARE
    new_id TEXT;
    timestamp_part TEXT;
BEGIN
    -- Generate timestamp-based ID
    timestamp_part := LPAD((EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT::TEXT, 15, '0');
    new_id := 'DOC-' || timestamp_part;
    
    -- Make sure it's unique by adding a small random suffix if needed
    WHILE EXISTS (SELECT 1 FROM documents WHERE id = new_id) LOOP
        new_id := 'DOC-' || timestamp_part || '-' || LPAD((RANDOM() * 999)::INT::TEXT, 3, '0');
    END LOOP;
    
    RETURN new_id;
END;
$$ LANGUAGE plpgsql;

-- Create trigger function to ensure document has an ID
CREATE OR REPLACE FUNCTION ensure_document_id()
RETURNS TRIGGER AS $$
BEGIN
    -- Always generate a new ID if it's null or empty
    IF NEW.id IS NULL OR NEW.id = '' THEN
        NEW.id = generate_document_id();
    END IF;
    
    -- Ensure other required fields have defaults
    IF NEW.uploaded_by IS NULL OR NEW.uploaded_by = '' THEN
        NEW.uploaded_by = 'System';
    END IF;
    
    IF NEW.uploaded_date IS NULL THEN
        NEW.uploaded_date = CURRENT_DATE;
    END IF;
    
    IF NEW.last_modified IS NULL THEN
        NEW.last_modified = CURRENT_DATE;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger
CREATE TRIGGER trigger_ensure_document_id
    BEFORE INSERT ON documents
    FOR EACH ROW
    EXECUTE FUNCTION ensure_document_id();

-- Update the table default to use our function
ALTER TABLE documents ALTER COLUMN id SET DEFAULT generate_document_id();

-- Test the function works
SELECT generate_document_id() as test_id;

-- Verify the trigger was created
SELECT tgname, tgenabled 
FROM pg_trigger 
WHERE tgrelid = 'documents'::regclass 
AND tgname = 'trigger_ensure_document_id';

-- Test inserting a document with minimal data to verify it works
-- (This is just a test - you can remove this if you want)
/*
INSERT INTO documents (title, type, file_name, file_size, mime_type, uploaded_by) 
VALUES ('Test Document', 'other', 'test.pdf', 1024, 'application/pdf', 'Test User');

-- Check if it worked
SELECT id, title FROM documents WHERE title = 'Test Document';

-- Clean up test record
DELETE FROM documents WHERE title = 'Test Document';
*/
