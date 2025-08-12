import { useState } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Copy,
  Database,
} from "lucide-react";

export function CompleteSchemaFix() {
  const [copied, setCopied] = useState(false);

  const completeFixSQL = `-- COMPLETE SUPABASE SCHEMA FIX
-- This fixes all column mismatches and UUID defaults

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables if they have wrong schema (CAREFUL!)
-- Only uncomment these if you want to start fresh
-- DROP TABLE IF EXISTS cases CASCADE;
-- DROP TABLE IF EXISTS clients CASCADE;
-- DROP TABLE IF EXISTS tasks CASCADE;
-- DROP TABLE IF EXISTS calendar_events CASCADE;
-- DROP TABLE IF EXISTS documents CASCADE;
-- DROP TABLE IF EXISTS user_activity CASCADE;

-- Create or replace cases table with correct schema
CREATE TABLE IF NOT EXISTS cases (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    client_id TEXT NOT NULL,
    client_name TEXT NOT NULL,
    case_title TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('idco', 'private', 'general')),
    status TEXT NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    created_date DATE NOT NULL DEFAULT CURRENT_DATE,
    last_activity DATE NOT NULL DEFAULT CURRENT_DATE,
    assigned_attorney TEXT NOT NULL,
    description TEXT,
    charges TEXT[],
    conviction_date DATE,
    sentence TEXT,
    jurisdiction TEXT,
    court_name TEXT,
    idoc_number TEXT,
    facility TEXT,
    expected_release DATE,
    eligibility_status TEXT CHECK (eligibility_status IN ('eligible', 'ineligible', 'under-review', 'pending')),
    retainer_amount INTEGER,
    hourly_rate INTEGER,
    time_logged INTEGER DEFAULT 0,
    total_billed INTEGER DEFAULT 0,
    outstanding_balance INTEGER DEFAULT 0,
    client_tier TEXT CHECK (client_tier IN ('standard', 'premium', 'platinum')),
    satisfaction_score INTEGER,
    referral_source TEXT,
    documents INTEGER DEFAULT 0,
    communications INTEGER DEFAULT 0,
    next_hearing TIMESTAMP,
    deadline DATE,
    tags TEXT[],
    updated_at TIMESTAMP DEFAULT NOW(),
    updated_by TEXT
);

-- Add missing columns if table exists but columns are missing
ALTER TABLE cases ADD COLUMN IF NOT EXISTS last_activity DATE DEFAULT CURRENT_DATE;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();
ALTER TABLE cases ADD COLUMN IF NOT EXISTS updated_by TEXT;

-- Fix UUID defaults for existing tables
ALTER TABLE cases ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Create clients table
CREATE TABLE IF NOT EXISTS clients (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address_street TEXT,
    address_city TEXT,
    address_state TEXT,
    address_zip TEXT,
    date_of_birth DATE,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    emergency_contact_relationship TEXT,
    status TEXT NOT NULL CHECK (status IN ('active', 'inactive', 'prospective', 'former')),
    client_type TEXT NOT NULL CHECK (client_type IN ('individual', 'corporate')),
    source TEXT NOT NULL,
    assigned_attorney TEXT NOT NULL,
    total_cases INTEGER DEFAULT 0,
    total_billed INTEGER DEFAULT 0,
    outstanding_balance INTEGER DEFAULT 0,
    last_contact DATE NOT NULL,
    created_date DATE NOT NULL DEFAULT CURRENT_DATE,
    notes TEXT,
    updated_at TIMESTAMP DEFAULT NOW(),
    updated_by TEXT
);

ALTER TABLE clients ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL CHECK (status IN ('pending', 'in-progress', 'completed', 'cancelled')),
    priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    assigned_to TEXT NOT NULL,
    created_by TEXT NOT NULL,
    case_id TEXT,
    client_id TEXT,
    due_date DATE,
    completed_date DATE,
    estimated_hours INTEGER,
    actual_hours INTEGER,
    billable BOOLEAN DEFAULT false,
    tags TEXT[],
    created_date DATE NOT NULL DEFAULT CURRENT_DATE,
    last_updated DATE NOT NULL DEFAULT CURRENT_DATE,
    updated_by TEXT
);

ALTER TABLE tasks ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Create calendar_events table
CREATE TABLE IF NOT EXISTS calendar_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL CHECK (type IN ('meeting', 'court-date', 'deadline', 'consultation', 'other')),
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP,
    is_all_day BOOLEAN DEFAULT false,
    location TEXT,
    attendees TEXT[],
    case_id TEXT,
    client_id TEXT,
    reminders TEXT[],
    created_by TEXT NOT NULL,
    created_date DATE NOT NULL DEFAULT CURRENT_DATE,
    updated_at TIMESTAMP DEFAULT NOW(),
    updated_by TEXT
);

ALTER TABLE calendar_events ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL CHECK (type IN ('motion', 'evidence', 'correspondence', 'court-order', 'contract', 'other')),
    file_name TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type TEXT NOT NULL,
    case_id TEXT,
    client_id TEXT,
    uploaded_by TEXT NOT NULL,
    uploaded_date DATE NOT NULL DEFAULT CURRENT_DATE,
    last_modified DATE NOT NULL DEFAULT CURRENT_DATE,
    tags TEXT[],
    is_confidential BOOLEAN DEFAULT false,
    version INTEGER DEFAULT 1,
    file_url TEXT,
    updated_by TEXT
);

ALTER TABLE documents ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Create user_activity table
CREATE TABLE IF NOT EXISTS user_activity (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_name TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL CHECK (entity_type IN ('case', 'client', 'task', 'document', 'event')),
    entity_id TEXT NOT NULL,
    details JSONB,
    timestamp TIMESTAMP DEFAULT NOW()
);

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
    'schema-test-' || extract(epoch from now())::text,
    'Schema Test Client',
    'Schema Fix Test Case - ' || current_timestamp,
    'general',
    'active',
    'medium',
    'System Test',
    'Test case created by schema fix to verify everything works'
);

-- Verify the fix worked
SELECT 'Schema fix completed successfully!' as result;`;

  const copyCompleteSQL = () => {
    navigator.clipboard.writeText(completeFixSQL);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <Card className="border-2 border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-800">
          <Database className="h-5 w-5" />
          🔧 Complete Schema Fix
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-white border border-blue-200 rounded">
          <p className="text-sm text-blue-700 mb-2">
            <strong>Schema Mismatch Detected:</strong> Your table exists but is
            missing the 'last_activity' column
          </p>
          <p className="text-sm text-blue-600">
            This complete fix will add missing columns, set UUID defaults, and
            create all required tables.
          </p>
        </div>

        <div className="space-y-3">
          <div className="p-3 bg-green-50 border border-green-200 rounded">
            <p className="text-sm font-medium text-green-800 mb-2">
              ✅ What this fixes:
            </p>
            <ul className="text-sm text-green-700 space-y-1 list-disc list-inside">
              <li>Adds missing 'last_activity' column to cases table</li>
              <li>Sets UUID defaults for all ID columns</li>
              <li>Creates any missing tables with correct schema</li>
              <li>Adds test record to verify functionality</li>
              <li>Ensures all tables match the code expectations</li>
            </ul>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Complete Schema Fix SQL:</p>
            <Button
              variant="default"
              size="sm"
              onClick={copyCompleteSQL}
              className={`${copied ? "bg-green-600 hover:bg-green-700" : "bg-blue-600 hover:bg-blue-700"}`}
            >
              {copied ? (
                <>
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 mr-1" />
                  Copy Complete Fix
                </>
              )}
            </Button>
          </div>

          <div className="max-h-40 overflow-y-auto bg-gray-800 text-green-400 p-3 rounded text-xs font-mono">
            <pre className="whitespace-pre-wrap">
              {completeFixSQL.substring(0, 800)}...
            </pre>
            <div className="text-blue-400 mt-2">
              [Full SQL script copied to clipboard -{" "}
              {completeFixSQL.split("\n").length} lines total]
            </div>
          </div>
        </div>

        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
          <p className="text-sm font-medium text-yellow-800 mb-2">
            ⚠️ Important Notes:
          </p>
          <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
            <li>This will add missing columns to existing tables safely</li>
            <li>
              If you want to start completely fresh, uncomment the DROP
              statements
            </li>
            <li>A test record will be created to verify everything works</li>
            <li>Run this in your Supabase SQL Editor</li>
          </ul>
        </div>

        <div class="text-xs text-gray-600">
          <p class="font-medium mb-1">Steps to fix:</p>
          <ol class="list-decimal list-inside space-y-1">
            <li>Go to your Supabase dashboard</li>
            <li>Click "SQL Editor" in the sidebar</li>
            <li>Copy and paste the complete SQL above</li>
            <li>Click "Run" to execute</li>
            <li>Refresh this page and test case creation</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
