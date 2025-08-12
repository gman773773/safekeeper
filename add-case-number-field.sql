-- Add case_number field to the cases table
-- This field will be optional and editable by users

ALTER TABLE cases 
ADD COLUMN case_number TEXT;

-- Add an index for better performance when searching by case number
CREATE INDEX IF NOT EXISTS idx_cases_case_number ON cases(case_number);

-- Add a comment to document the field
COMMENT ON COLUMN cases.case_number IS 'User-editable case number or court case number';
