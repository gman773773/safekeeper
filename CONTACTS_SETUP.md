# Contacts Feature Setup

## Issue

The contacts feature requires a `contacts` column in the `cases` table, but this column doesn't exist in your current database schema.

## Solution

### Option 1: Run SQL in Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Run this SQL command:

```sql
ALTER TABLE cases ADD COLUMN contacts TEXT;
```

4. Click "Run" to execute the command

### Option 2: Update Your Schema File

If you're recreating your database, update your `supabase-complete-schema.sql` file to include the contacts column. The line has already been added:

```sql
contacts TEXT, -- JSON string for contact data
```

### Option 3: Fallback Mode

If you can't modify the database schema, the contacts feature will automatically use localStorage as a fallback. Contacts will be saved locally but won't persist across devices or browsers.

## Testing

After adding the column:

1. Navigate to any case detail page
2. Go to the "Contacts" tab
3. The status indicator should show "Database contacts support enabled"
4. Try adding a contact to verify it works

## What the Column Stores

The `contacts` column stores a JSON string containing an array of contact objects:

```json
[
  {
    "id": "contact-1234567890",
    "name": "Emergency Contact",
    "type": "Emergency",
    "phone": "555-0123",
    "email": "contact@example.com",
    "notes": "Available 24/7",
    "dateAdded": "2024-01-15T10:30:00.000Z"
  }
]
```

## Verification

You can verify the column was added successfully by running:

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'cases' AND column_name = 'contacts';
```

This should return one row showing the `contacts` column with `text` data type.
