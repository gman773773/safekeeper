import { useState } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { CheckCircle, Copy, Database } from "lucide-react";

export function FixedSQLScript() {
  const [copied, setCopied] = useState(false);

  // Clean SQL script without any formatting issues
  const sqlScript = `-- COMPLETE SUPABASE SCHEMA FIX
-- Run this in your Supabase SQL Editor

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Add missing columns to existing cases table
ALTER TABLE cases ADD COLUMN IF NOT EXISTS last_activity DATE DEFAULT CURRENT_DATE;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();
ALTER TABLE cases ADD COLUMN IF NOT EXISTS updated_by TEXT;

-- Fix UUID defaults for all tables
ALTER TABLE cases ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE clients ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE tasks ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE calendar_events ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE documents ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE user_activity ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Create a test record to verify everything works
INSERT INTO cases (
    client_id, 
    client_name, 
    case_title, 
    type, 
    status, 
    priority, 
    assigned_attorney,
    description
) VALUES (
    'schema-fix-test-' || extract(epoch from now())::text,
    'Schema Fix Test Client',
    'Schema Fix Verification - ' || current_timestamp,
    'general',
    'active',
    'medium',
    'System Test',
    'Test case created to verify schema fix worked correctly'
);

SELECT 'Schema fix completed successfully! You can now create cases.' as result;`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sqlScript);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = sqlScript;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <Card className="border-2 border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-800">
          <Database className="h-5 w-5" />✅ Clean SQL Fix Script
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-white border border-blue-200 rounded">
          <p className="text-sm text-blue-700 mb-2">
            <strong>Fixed Copy Issue:</strong> This will copy only the SQL
            script, no HTML content.
          </p>
          <p className="text-sm text-blue-600">
            This adds the missing 'last_activity' column and fixes UUID
            defaults.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Clean SQL Script:</p>
            <Button
              onClick={handleCopy}
              className={`${copied ? "bg-green-600 hover:bg-green-700" : "bg-blue-600 hover:bg-blue-700"}`}
              size="lg"
            >
              {copied ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Copied Successfully!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy SQL Script
                </>
              )}
            </Button>
          </div>

          <div className="max-h-60 overflow-y-auto bg-gray-900 text-green-400 p-4 rounded font-mono text-sm border-2 border-gray-700">
            <pre className="whitespace-pre-wrap">{sqlScript}</pre>
          </div>

          <div className="p-3 bg-green-50 border border-green-200 rounded">
            <p className="text-sm font-medium text-green-800 mb-2">
              📋 Steps to fix:
            </p>
            <ol className="text-sm text-green-700 space-y-1 list-decimal list-inside">
              <li>Click "Copy SQL Script" above</li>
              <li>Go to your Supabase dashboard</li>
              <li>Click "SQL Editor" in the sidebar</li>
              <li>Paste the script and click "Run"</li>
              <li>Refresh this page and test case creation</li>
            </ol>
          </div>

          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-sm font-medium text-yellow-800 mb-1">
              ⚠️ What this fixes:
            </p>
            <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
              <li>Adds missing 'last_activity' column to cases table</li>
              <li>Sets UUID defaults for all ID columns</li>
              <li>Creates test record to verify functionality</li>
              <li>No HTML content in copy - just clean SQL</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
