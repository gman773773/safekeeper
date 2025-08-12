-- Fix for UUID document ID generation
-- This resolves the error: column "id" is of type uuid but default expression is of type text

-- Drop existing functions and triggers if they exist
DROP TRIGGER IF EXISTS trigger_ensure_document_id ON documents;
DROP FUNCTION IF EXISTS ensure_document_id();
DROP FUNCTION IF EXISTS generate_document_id();

-- Create UUID generation function specifically for documents
CREATE OR REPLACE FUNCTION generate_document_id()
RETURNS UUID AS $$
BEGIN
    -- Generate a standard UUID
    RETURN uuid_generate_v4();
END;
$$ LANGUAGE plpgsql;

-- Create trigger function to ensure document has an ID
CREATE OR REPLACE FUNCTION ensure_document_id()
RETURNS TRIGGER AS $$
BEGIN
    -- Always generate a new UUID if it's null
    IF NEW.id IS NULL THEN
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

-- Update the table default to use UUID generation
ALTER TABLE documents ALTER COLUMN id SET DEFAULT uuid_generate_v4();

-- Verify the trigger was created
SELECT tgname, tgenabled 
FROM pg_trigger 
WHERE tgrelid = 'documents'::regclass 
AND tgname = 'trigger_ensure_document_id';

-- Check the column type to confirm
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'documents' 
AND column_name = 'id';
