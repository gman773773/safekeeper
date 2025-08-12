-- Claire H. Kim Law Practice Management System Database Schema
-- Run this in your Supabase SQL editor to create the required tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Cases table
CREATE TABLE IF NOT EXISTS cases (
    id TEXT PRIMARY KEY DEFAULT ('CASE-' || LPAD((EXTRACT(EPOCH FROM NOW()) * 1000)::TEXT, 15, '0')),
    client_id TEXT NOT NULL,
    client_name TEXT NOT NULL,
    case_title TEXT NOT NULL,
    type TEXT CHECK (type IN ('idco', 'private', 'general')) NOT NULL,
    status TEXT NOT NULL,
    priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent')) NOT NULL DEFAULT 'medium',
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
    retainer_amount DECIMAL(10,2),
    hourly_rate DECIMAL(10,2),
    time_logged DECIMAL(10,2),
    total_billed DECIMAL(10,2),
    outstanding_balance DECIMAL(10,2),
    client_tier TEXT CHECK (client_tier IN ('standard', 'premium', 'platinum')),
    satisfaction_score INTEGER CHECK (satisfaction_score >= 1 AND satisfaction_score <= 5),
    referral_source TEXT,
    documents INTEGER DEFAULT 0,
    communications INTEGER DEFAULT 0,
    next_hearing DATE,
    deadline DATE,
    tags TEXT[],
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by TEXT
);

-- Clients table
CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY DEFAULT ('CLIENT-' || LPAD((EXTRACT(EPOCH FROM NOW()) * 1000)::TEXT, 15, '0')),
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    full_name TEXT GENERATED ALWAYS AS (first_name || ' ' || last_name) STORED,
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
    status TEXT CHECK (status IN ('active', 'inactive', 'prospective', 'former')) NOT NULL DEFAULT 'prospective',
    client_type TEXT CHECK (client_type IN ('individual', 'corporate')) NOT NULL DEFAULT 'individual',
    source TEXT NOT NULL,
    assigned_attorney TEXT NOT NULL,
    total_cases INTEGER DEFAULT 0,
    total_billed DECIMAL(10,2) DEFAULT 0,
    outstanding_balance DECIMAL(10,2) DEFAULT 0,
    last_contact DATE NOT NULL DEFAULT CURRENT_DATE,
    created_date DATE NOT NULL DEFAULT CURRENT_DATE,
    notes TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by TEXT
);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY DEFAULT ('TASK-' || LPAD((EXTRACT(EPOCH FROM NOW()) * 1000)::TEXT, 15, '0')),
    title TEXT NOT NULL,
    description TEXT,
    status TEXT CHECK (status IN ('pending', 'in-progress', 'completed', 'cancelled')) NOT NULL DEFAULT 'pending',
    priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent')) NOT NULL DEFAULT 'medium',
    assigned_to TEXT NOT NULL,
    created_by TEXT NOT NULL,
    case_id TEXT REFERENCES cases(id) ON DELETE SET NULL,
    client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
    due_date DATE,
    completed_date DATE,
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    billable BOOLEAN DEFAULT FALSE,
    tags TEXT[],
    created_date DATE NOT NULL DEFAULT CURRENT_DATE,
    last_updated DATE NOT NULL DEFAULT CURRENT_DATE,
    updated_by TEXT
);

-- Calendar Events table
CREATE TABLE IF NOT EXISTS calendar_events (
    id TEXT PRIMARY KEY DEFAULT ('EVENT-' || LPAD((EXTRACT(EPOCH FROM NOW()) * 1000)::TEXT, 15, '0')),
    title TEXT NOT NULL,
    description TEXT,
    type TEXT CHECK (type IN ('meeting', 'court-date', 'deadline', 'consultation', 'other')) NOT NULL,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    is_all_day BOOLEAN DEFAULT FALSE,
    location TEXT,
    attendees TEXT[],
    case_id TEXT REFERENCES cases(id) ON DELETE SET NULL,
    client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
    reminders TEXT[],
    created_by TEXT NOT NULL,
    created_date DATE NOT NULL DEFAULT CURRENT_DATE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by TEXT
);

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY DEFAULT ('DOC-' || LPAD((EXTRACT(EPOCH FROM NOW()) * 1000)::TEXT, 15, '0')),
    title TEXT NOT NULL,
    description TEXT,
    type TEXT CHECK (type IN ('motion', 'evidence', 'correspondence', 'court-order', 'contract', 'other')) NOT NULL,
    file_name TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type TEXT NOT NULL,
    case_id TEXT REFERENCES cases(id) ON DELETE SET NULL,
    client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
    uploaded_by TEXT NOT NULL,
    uploaded_date DATE NOT NULL DEFAULT CURRENT_DATE,
    last_modified DATE NOT NULL DEFAULT CURRENT_DATE,
    tags TEXT[],
    is_confidential BOOLEAN DEFAULT FALSE,
    version INTEGER DEFAULT 1,
    file_url TEXT,
    updated_by TEXT
);

-- User Activity table for audit log and collaboration tracking
CREATE TABLE IF NOT EXISTS user_activity (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_name TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT CHECK (entity_type IN ('case', 'client', 'task', 'document', 'event')) NOT NULL,
    entity_id TEXT NOT NULL,
    details JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_cases_type ON cases(type);
CREATE INDEX IF NOT EXISTS idx_cases_status ON cases(status);
CREATE INDEX IF NOT EXISTS idx_cases_assigned_attorney ON cases(assigned_attorney);
CREATE INDEX IF NOT EXISTS idx_cases_client_id ON cases(client_id);
CREATE INDEX IF NOT EXISTS idx_cases_created_date ON cases(created_date);

CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status);
CREATE INDEX IF NOT EXISTS idx_clients_assigned_attorney ON clients(assigned_attorney);
CREATE INDEX IF NOT EXISTS idx_clients_created_date ON clients(created_date);

CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_case_id ON tasks(case_id);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);

CREATE INDEX IF NOT EXISTS idx_calendar_events_start_date ON calendar_events(start_date);
CREATE INDEX IF NOT EXISTS idx_calendar_events_case_id ON calendar_events(case_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_type ON calendar_events(type);

CREATE INDEX IF NOT EXISTS idx_documents_case_id ON documents(case_id);
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_date ON documents(uploaded_date);
CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(type);

CREATE INDEX IF NOT EXISTS idx_user_activity_timestamp ON user_activity(timestamp);
CREATE INDEX IF NOT EXISTS idx_user_activity_entity ON user_activity(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_user_name ON user_activity(user_name);

-- Enable Row Level Security (RLS)
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity ENABLE ROW LEVEL SECURITY;

-- RLS Policies (Initially allow all - customize based on your authentication needs)
CREATE POLICY "Enable all operations for all users" ON cases FOR ALL USING (true);
CREATE POLICY "Enable all operations for all users" ON clients FOR ALL USING (true);
CREATE POLICY "Enable all operations for all users" ON tasks FOR ALL USING (true);
CREATE POLICY "Enable all operations for all users" ON calendar_events FOR ALL USING (true);
CREATE POLICY "Enable all operations for all users" ON documents FOR ALL USING (true);
CREATE POLICY "Enable all operations for all users" ON user_activity FOR ALL USING (true);

-- Create function to update document count in cases table
CREATE OR REPLACE FUNCTION update_case_document_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.case_id IS NOT NULL THEN
            UPDATE cases 
            SET documents = documents + 1 
            WHERE id = NEW.case_id;
        END IF;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        IF OLD.case_id IS NOT NULL THEN
            UPDATE cases 
            SET documents = GREATEST(documents - 1, 0)
            WHERE id = OLD.case_id;
        END IF;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update document count
CREATE TRIGGER trigger_update_case_document_count
    AFTER INSERT OR DELETE ON documents
    FOR EACH ROW
    EXECUTE FUNCTION update_case_document_count();

-- Insert sample data (matching your current test data)
INSERT INTO clients (id, first_name, last_name, email, phone, status, client_type, source, assigned_attorney, total_cases, total_billed, outstanding_balance, last_contact) VALUES
('CLIENT-001', 'Michael', 'Johnson', 'michael.johnson@email.com', '(312) 555-0123', 'active', 'individual', 'IDCO Referral', 'Claire H. Kim', 1, 0, 0, '2024-01-12'),
('CLIENT-002', 'David', 'Williams', 'david.williams@email.com', '(312) 555-0124', 'active', 'individual', 'Former Client Referral', 'Brad', 1, 8325, 175, '2024-01-12');

INSERT INTO cases (id, client_id, client_name, case_title, type, status, priority, assigned_attorney, charges, conviction_date, sentence, jurisdiction, idoc_number, facility, expected_release, eligibility_status, documents, communications, next_hearing) VALUES
('IDCO-001', 'CLIENT-001', 'Michael Johnson', 'Johnson v. State of Illinois', 'idco', 'motion-filed', 'high', 'Claire H. Kim', ARRAY['Class X Drug Manufacturing', 'Drug Possession'], '2018-03-15', '12 years', 'Cook County', 'K45821', 'Stateville Correctional Center', '2030-03-15', 'eligible', 8, 23, '2024-02-15'),
('PVT-001', 'CLIENT-002', 'David Williams', 'Williams v. State of Illinois', 'private', 'document-preparation', 'medium', 'Kyana', ARRAY['Theft', 'Burglary'], '2019-07-22', NULL, NULL, retainer_amount, hourly_rate, time_logged, total_billed, outstanding_balance, client_tier, satisfaction_score, referral_source, documents, communications) VALUES
(8500, 450, 18.5, 8325, 175, 'premium', 5, 'Former Client', 12, 15);

INSERT INTO tasks (id, title, description, status, priority, assigned_to, created_by, case_id, client_id, due_date, estimated_hours, actual_hours, billable) VALUES
('TASK-001', 'File Motion to Vacate for Johnson case', 'Prepare and file motion documents with Cook County Circuit Court', 'in-progress', 'high', 'Itzel', 'Claire H. Kim', 'IDCO-001', 'CLIENT-001', '2024-01-25', 8, 3.5, false),
('TASK-002', 'Client consultation for Williams case', 'Review documents and discuss case strategy', 'completed', 'medium', 'Adrianna', 'Claire H. Kim', 'PVT-001', 'CLIENT-002', '2024-01-15', 2, 2.5, true);

INSERT INTO calendar_events (id, title, description, type, start_date, end_date, is_all_day, location, attendees, case_id, client_id, reminders, created_by) VALUES
('EVENT-001', 'Johnson Motion Hearing', 'Motion to Vacate hearing for Johnson v. State', 'court-date', '2024-02-15 09:00:00-06', '2024-02-15 11:00:00-06', false, 'Cook County Circuit Court, Room 101', ARRAY['Claire H. Kim', 'Michael Johnson'], 'IDCO-001', 'CLIENT-001', ARRAY['1 week', '1 day', '1 hour'], 'Claire H. Kim'),
('EVENT-002', 'Williams Case Review', 'Review case documents and prepare strategy', 'meeting', '2024-01-20 14:00:00-06', '2024-01-20 16:00:00-06', false, 'Conference Room A', ARRAY['Kyana', 'David Williams'], 'PVT-001', 'CLIENT-002', NULL, 'Kyana');

-- Enable realtime for all tables
ALTER publication supabase_realtime ADD TABLE cases;
ALTER publication supabase_realtime ADD TABLE clients;
ALTER publication supabase_realtime ADD TABLE tasks;
ALTER publication supabase_realtime ADD TABLE calendar_events;
ALTER publication supabase_realtime ADD TABLE documents;
ALTER publication supabase_realtime ADD TABLE user_activity;
