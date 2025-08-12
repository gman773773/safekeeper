-- CHK Law Practice Management - COMPLETE Database Schema
-- This matches what your application actually expects

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables if they exist
DROP TABLE IF EXISTS user_activity CASCADE;
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS calendar_events CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS cases CASCADE;
DROP TABLE IF EXISTS clients CASCADE;

-- Clients table (COMPLETE with all expected columns)
CREATE TABLE clients (
    id TEXT PRIMARY KEY,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    full_name TEXT, -- Added this
    email TEXT,
    phone TEXT,
    address_street TEXT, -- Added this
    address_city TEXT, -- Added this  
    address_state TEXT, -- Added this
    address_zip TEXT, -- Added this
    date_of_birth TEXT, -- Added this
    emergency_contact_name TEXT, -- Added this
    emergency_contact_phone TEXT, -- Added this
    emergency_contact_relationship TEXT, -- Added this
    status TEXT DEFAULT 'active',
    client_type TEXT DEFAULT 'individual', -- This was missing!
    source TEXT DEFAULT 'Direct Contact', -- Added this
    assigned_attorney TEXT NOT NULL,
    total_cases INTEGER DEFAULT 0,
    total_billed DECIMAL(10,2) DEFAULT 0,
    outstanding_balance DECIMAL(10,2) DEFAULT 0,
    last_contact TEXT, -- Added this
    created_date DATE DEFAULT CURRENT_DATE,
    notes TEXT, -- Added this
    updated_at TIMESTAMP WITH TIME ZONE, -- Added this
    updated_by TEXT -- Added this
);

-- Cases table (COMPLETE with all expected columns)
CREATE TABLE cases (
    id TEXT PRIMARY KEY,
    client_id TEXT NOT NULL REFERENCES clients(id),
    client_name TEXT NOT NULL,
    case_title TEXT NOT NULL,
    case_number TEXT, -- Added this
    type TEXT CHECK (type IN ('idco', 'private', 'general')) NOT NULL,
    status TEXT NOT NULL,
    priority TEXT DEFAULT 'medium',
    assigned_attorney TEXT NOT NULL,
    description TEXT, -- Added this
    charges TEXT[],
    conviction_date DATE,
    sentence TEXT,
    jurisdiction TEXT,
    court_name TEXT, -- Added this
    idoc_number TEXT,
    facility TEXT,
    expected_release DATE,
    eligibility_status TEXT,
    retainer_amount DECIMAL(10,2),
    hourly_rate DECIMAL(10,2),
    time_logged DECIMAL(10,2), -- Added this
    total_billed DECIMAL(10,2), -- Added this
    outstanding_balance DECIMAL(10,2), -- Added this
    client_tier TEXT, -- Added this
    satisfaction_score INTEGER, -- Added this
    referral_source TEXT, -- Added this
    documents INTEGER DEFAULT 0,
    communications INTEGER DEFAULT 0,
    next_hearing DATE,
    deadline TEXT, -- Added this
    next_step TEXT, -- Added this
    tags TEXT[], -- Added this
    contacts TEXT, -- JSON string for contact data
    created_date DATE DEFAULT CURRENT_DATE,
    updated_at TIMESTAMP WITH TIME ZONE, -- Added this
    updated_by TEXT -- Added this
);

-- Tasks table (COMPLETE)
CREATE TABLE tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'pending',
    priority TEXT DEFAULT 'medium',
    assigned_to TEXT NOT NULL,
    created_by TEXT NOT NULL,
    case_id TEXT REFERENCES cases(id),
    client_id TEXT REFERENCES clients(id),
    due_date DATE,
    completed_date DATE, -- Added this
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    billable BOOLEAN DEFAULT FALSE,
    tags TEXT[], -- Added this
    created_date DATE DEFAULT CURRENT_DATE,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(), -- Added this
    updated_by TEXT -- Added this
);

-- Calendar events table (COMPLETE)
CREATE TABLE calendar_events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    is_all_day BOOLEAN DEFAULT FALSE,
    location TEXT,
    attendees TEXT[], -- Added this
    case_id TEXT REFERENCES cases(id),
    client_id TEXT REFERENCES clients(id),
    reminders TEXT[], -- Added this
    created_by TEXT NOT NULL,
    created_date DATE DEFAULT CURRENT_DATE,
    updated_at TIMESTAMP WITH TIME ZONE, -- Added this
    updated_by TEXT -- Added this
);

-- Documents table (COMPLETE)
CREATE TABLE documents (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type TEXT NOT NULL,
    case_id TEXT REFERENCES cases(id),
    client_id TEXT REFERENCES clients(id), -- Added this
    uploaded_by TEXT NOT NULL,
    uploaded_date DATE DEFAULT CURRENT_DATE,
    last_modified TIMESTAMP WITH TIME ZONE DEFAULT NOW(), -- Added this
    tags TEXT[], -- Added this
    is_confidential BOOLEAN DEFAULT FALSE,
    version INTEGER DEFAULT 1, -- Added this
    file_url TEXT, -- Added this
    updated_by TEXT -- Added this
);

-- User activity table
CREATE TABLE user_activity (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_name TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    details JSONB, -- Added this for more flexible data
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity ENABLE ROW LEVEL SECURITY;

-- Create permissive policies (allow all operations for now)
CREATE POLICY "Enable all" ON cases FOR ALL USING (true);
CREATE POLICY "Enable all" ON clients FOR ALL USING (true);
CREATE POLICY "Enable all" ON tasks FOR ALL USING (true);
CREATE POLICY "Enable all" ON calendar_events FOR ALL USING (true);
CREATE POLICY "Enable all" ON documents FOR ALL USING (true);
CREATE POLICY "Enable all" ON user_activity FOR ALL USING (true);

-- Enable real-time subscriptions
ALTER PUBLICATION supabase_realtime ADD TABLE cases;
ALTER PUBLICATION supabase_realtime ADD TABLE clients;
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE calendar_events;
ALTER PUBLICATION supabase_realtime ADD TABLE documents;
ALTER PUBLICATION supabase_realtime ADD TABLE user_activity;

-- Sample data
INSERT INTO clients (id, first_name, last_name, full_name, email, phone, client_type, source, assigned_attorney, last_contact) VALUES
('CLIENT-001', 'Michael', 'Johnson', 'Michael Johnson', 'michael.johnson@email.com', '(312) 555-0123', 'individual', 'IDCO Referral', 'Claire', '2024-01-12'),
('CLIENT-002', 'David', 'Williams', 'David Williams', 'david.williams@email.com', '(312) 555-0124', 'individual', 'Former Client Referral', 'Brad', '2024-01-12');

INSERT INTO cases (id, client_id, client_name, case_title, type, status, assigned_attorney, charges, conviction_date, sentence, jurisdiction, idoc_number, facility, expected_release, eligibility_status, documents, communications, next_hearing) VALUES
('IDCO-001', 'CLIENT-001', 'Michael Johnson', 'Johnson v. State of Illinois', 'idco', 'motion-filed', 'Claire', ARRAY['Class X Drug Manufacturing', 'Drug Possession'], '2018-03-15', '12 years', 'Cook County', 'K45821', 'Stateville Correctional Center', '2030-03-15', 'eligible', 8, 23, '2024-02-15'),
('PVT-001', 'CLIENT-002', 'David Williams', 'Williams v. State of Illinois', 'private', 'document-preparation', 'Kyana', ARRAY['Theft', 'Burglary'], '2019-07-22', NULL, NULL, NULL, NULL, NULL, NULL, 12, 15, NULL);

INSERT INTO tasks (id, title, description, status, priority, assigned_to, created_by, case_id, client_id, due_date, estimated_hours, actual_hours, billable) VALUES
('TASK-001', 'File Motion to Vacate for Johnson case', 'Prepare and file motion documents with Cook County Circuit Court', 'in-progress', 'high', 'Itzel', 'Claire', 'IDCO-001', 'CLIENT-001', '2024-01-25', 8, 3.5, false),
('TASK-002', 'Client consultation for Williams case', 'Review documents and discuss case strategy', 'completed', 'medium', 'Adrianna', 'Claire', 'PVT-001', 'CLIENT-002', '2024-01-15', 2, 2.5, true);
