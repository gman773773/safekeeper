# Fix Contact Information Saving

## The Problem

Contact updates don't save because the database is missing required columns. The system silently removes missing fields to prevent errors.

## The Solution

Run this SQL script in your Supabase SQL editor to add the missing columns:

```sql
-- Add missing client contact fields to the cases table
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_address TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_email TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_phone TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_date_of_birth DATE;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_notes TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS emergency_contact TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS preferred_language TEXT;
```

## Steps to Fix:

1. **Go to your Supabase dashboard** at https://app.supabase.com
2. **Select your project** (gltooeymlxotkkavrteq)
3. **Go to SQL Editor** (left sidebar)
4. **Copy and paste the SQL above**
5. **Click "Run"**

## Verify it Worked:

Run this query to check the columns were added:

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'cases'
AND column_name IN ('client_address', 'client_email', 'client_phone', 'client_date_of_birth', 'client_notes', 'emergency_contact', 'preferred_language')
ORDER BY column_name;
```

You should see all 7 columns listed.

## What Will Happen After:

- ✅ Contact information will save properly
- ✅ Address, email, phone will be stored in the database
- ✅ Date of birth, notes, emergency contact, language preferences will work
- ✅ No more silent removal of contact fields

## Why This Happened:

The frontend was trying to save contact information to database columns that didn't exist. To prevent errors, the system automatically removes any fields for missing columns and shows warnings in the console like:

```
⚠️ client_phone column doesn't exist, removing from update
📋 Run: ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_phone TEXT;
```

Once you add the columns, all contact information will save normally!
