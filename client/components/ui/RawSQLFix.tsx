import { useState } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { CheckCircle, Copy, Database } from "lucide-react";

export function RawSQLFix() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const sqlText = document.getElementById("raw-sql-text")?.textContent;
    if (sqlText) {
      navigator.clipboard.writeText(sqlText.trim()).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      });
    }
  };

  return (
    <Card className="border-2 border-green-200 bg-green-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-800">
          <Database className="h-5 w-5" />
          📋 Raw SQL Script (Copy This!)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-white border border-green-200 rounded">
          <p className="text-sm text-green-700 mb-2">
            <strong>Safe SQL Script:</strong> Select all the text below and copy
            it manually to avoid any formatting issues.
          </p>
        </div>

        <Button
          onClick={handleCopy}
          className={`w-full ${copied ? "bg-green-600 hover:bg-green-700" : "bg-green-600 hover:bg-green-700"}`}
          size="lg"
        >
          {copied ? (
            <>
              <CheckCircle className="h-4 w-4 mr-2" />
              Copied to Clipboard!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 mr-2" />
              Copy SQL Script
            </>
          )}
        </Button>

        <div className="bg-gray-900 text-green-400 p-4 rounded font-mono text-sm border-2 border-gray-700 max-h-80 overflow-y-auto">
          <div id="raw-sql-text" className="whitespace-pre-wrap select-all">
            {`-- SUPABASE SCHEMA FIX - ADD ALL MISSING COLUMNS
-- Copy this entire script and paste in Supabase SQL Editor

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Add ALL missing columns to CLIENTS table first
ALTER TABLE clients ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS last_name TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS address_street TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS address_city TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS address_state TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS address_zip TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS date_of_birth DATE;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS emergency_contact_relationship TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';
ALTER TABLE clients ADD COLUMN IF NOT EXISTS client_type TEXT DEFAULT 'individual';
ALTER TABLE clients ADD COLUMN IF NOT EXISTS source TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS assigned_attorney TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS total_cases INTEGER DEFAULT 0;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS total_billed INTEGER DEFAULT 0;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS outstanding_balance INTEGER DEFAULT 0;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS last_contact DATE DEFAULT CURRENT_DATE;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS created_date DATE DEFAULT CURRENT_DATE;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();
ALTER TABLE clients ADD COLUMN IF NOT EXISTS updated_by TEXT;

-- Add ALL missing columns to CASES table
ALTER TABLE cases ADD COLUMN IF NOT EXISTS last_activity DATE DEFAULT CURRENT_DATE;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();
ALTER TABLE cases ADD COLUMN IF NOT EXISTS updated_by TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS charges TEXT[];
ALTER TABLE cases ADD COLUMN IF NOT EXISTS conviction_date DATE;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS sentence TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS jurisdiction TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS court_name TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS idoc_number TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS facility TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS expected_release DATE;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS eligibility_status TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS retainer_amount INTEGER;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS hourly_rate INTEGER;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS time_logged INTEGER DEFAULT 0;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS total_billed INTEGER DEFAULT 0;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS outstanding_balance INTEGER DEFAULT 0;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_tier TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS satisfaction_score INTEGER;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS referral_source TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS documents INTEGER DEFAULT 0;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS communications INTEGER DEFAULT 0;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS next_hearing TIMESTAMP;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS deadline DATE;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS tags TEXT[];

-- Fix UUID defaults for all tables
ALTER TABLE cases ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE clients ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE tasks ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE calendar_events ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE documents ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE user_activity ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Create a test client first (now all columns exist)
INSERT INTO clients (
    first_name,
    last_name,
    full_name,
    status,
    client_type,
    source,
    assigned_attorney,
    total_cases,
    total_billed,
    outstanding_balance,
    last_contact
) VALUES (
    'Schema',
    'Test',
    'Schema Test Client',
    'active',
    'individual',
    'System Test',
    'System',
    0,
    0,
    0,
    CURRENT_DATE
);

-- Get the client ID and create a test case
WITH new_client AS (
    SELECT id FROM clients WHERE full_name = 'Schema Test Client' ORDER BY created_date DESC LIMIT 1
)
INSERT INTO cases (
    client_id,
    client_name,
    case_title,
    type,
    status,
    priority,
    assigned_attorney
)
SELECT
    new_client.id,
    'Schema Test Client',
    'Schema Fix Complete',
    'general',
    'active',
    'medium',
    'System'
FROM new_client;

SELECT 'ALL COLUMNS ADDED! Schema fix completed successfully!' as result;`}
          </div>
        </div>

        <div className="p-3 bg-blue-50 border border-blue-200 rounded">
          <p className="text-sm font-medium text-blue-800 mb-2">
            🔧 Manual Copy Instructions:
          </p>
          <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
            <li>Triple-click in the black box above to select all SQL text</li>
            <li>Press Ctrl+C (or Cmd+C on Mac) to copy</li>
            <li>Go to your Supabase SQL Editor</li>
            <li>Clear any existing content</li>
            <li>Paste and click "Run"</li>
          </ol>
        </div>

        <div className="text-xs text-gray-600">
          <p>
            <strong>What this fixes:</strong> Adds missing 'last_activity'
            column, sets UUID defaults, creates test record
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
