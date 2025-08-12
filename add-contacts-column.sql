-- Add contacts column to the cases table
ALTER TABLE cases ADD COLUMN contacts TEXT;

-- Update the comment to indicate this stores JSON data
COMMENT ON COLUMN cases.contacts IS 'JSON string containing case-related contacts';
