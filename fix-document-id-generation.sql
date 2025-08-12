-- Fix document ID generation to prevent null constraint violations
-- This resolves the error: "null value in column "id" of relation "documents" violates not-null constraint"

-- Create function to generate document IDs
CREATE OR REPLACE FUNCTION generate_document_id()
RETURNS TEXT AS $$
BEGIN
    RETURN 'DOC-' || LPAD((EXTRACT(EPOCH FROM NOW()) * 1000)::TEXT, 15, '0');
END;
$$ LANGUAGE plpgsql;

-- Create function to ensure document has an ID before insert
CREATE OR REPLACE FUNCTION ensure_document_id()
RETURNS TRIGGER AS $$
BEGIN
    -- If ID is null or empty, generate a new one
    IF NEW.id IS NULL OR NEW.id = '' THEN
        NEW.id = generate_document_id();
    END IF;
    
    -- Ensure uploaded_by is set if not provided
    IF NEW.uploaded_by IS NULL OR NEW.uploaded_by = '' THEN
        NEW.uploaded_by = 'System';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-generate document IDs
DROP TRIGGER IF EXISTS trigger_ensure_document_id ON documents;
CREATE TRIGGER trigger_ensure_document_id
    BEFORE INSERT ON documents
    FOR EACH ROW
    EXECUTE FUNCTION ensure_document_id();

-- Verify the trigger was created
SELECT tgname, tgenabled 
FROM pg_trigger 
WHERE tgrelid = 'documents'::regclass 
AND tgname = 'trigger_ensure_document_id';
