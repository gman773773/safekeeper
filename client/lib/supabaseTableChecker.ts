import { supabase } from "./supabase";

export interface TableCheckResult {
  name: string;
  exists: boolean;
  error?: string;
  needsCreation?: boolean;
}

export async function checkSupabaseTables(): Promise<TableCheckResult[]> {
  const tables = [
    "cases",
    "clients",
    "tasks",
    "calendar_events",
    "documents",
    "user_activity",
  ];
  const results: TableCheckResult[] = [];

  for (const tableName of tables) {
    try {
      const { error } = await supabase
        .from(tableName)
        .select("count", { count: "exact", head: true });

      if (error) {
        // Check if it's a "relation does not exist" error (table missing)
        if (
          error.message.includes("relation") &&
          error.message.includes("does not exist")
        ) {
          results.push({
            name: tableName,
            exists: false,
            needsCreation: true,
            error: `Table '${tableName}' does not exist`,
          });
        } else {
          results.push({
            name: tableName,
            exists: false,
            error: error.message,
          });
        }
      } else {
        results.push({
          name: tableName,
          exists: true,
        });
      }
    } catch (err) {
      results.push({
        name: tableName,
        exists: false,
        error: err?.message || "Unknown error",
      });
    }
  }

  return results;
}

export function getTableCreationSQL(): string {
  return `
-- Create cases table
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

-- Enable Row Level Security (optional, for multi-tenant setups)
-- ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE user_activity ENABLE ROW LEVEL SECURITY;
`;
}
