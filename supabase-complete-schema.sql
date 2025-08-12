CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DROP TABLE IF EXISTS user_activity CASCADE;
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS calendar_events CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS cases CASCADE;
DROP TABLE IF EXISTS clients CASCADE;

CREATE TABLE clients (
    id TEXT PRIMARY KEY,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    status TEXT DEFAULT 'active',
    assigned_attorney TEXT NOT NULL,
    total_cases INTEGER DEFAULT 0,
    total_billed DECIMAL(10,2) DEFAULT 0,
    outstanding_balance DECIMAL(10,2) DEFAULT 0,
    created_date DATE DEFAULT CURRENT_DATE
);

CREATE TABLE cases (
    id TEXT PRIMARY KEY,
    client_id TEXT NOT NULL REFERENCES clients(id),
    client_name TEXT NOT NULL,
    case_title TEXT NOT NULL,
    type TEXT CHECK (type IN ('idco', 'private', 'general')) NOT NULL,
    status TEXT NOT NULL,
    priority TEXT DEFAULT 'medium',
    assigned_attorney TEXT NOT NULL,
    charges TEXT[],
    conviction_date DATE,
    sentence TEXT,
    jurisdiction TEXT,
    idoc_number TEXT,
    facility TEXT,
    expected_release DATE,
    eligibility_status TEXT,
    retainer_amount DECIMAL(10,2),
    hourly_rate DECIMAL(10,2),
    documents INTEGER DEFAULT 0,
    communications INTEGER DEFAULT 0,
    next_hearing DATE,
    contacts TEXT, -- JSON string for contact data
    created_date DATE DEFAULT CURRENT_DATE
);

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
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    billable BOOLEAN DEFAULT FALSE,
    created_date DATE DEFAULT CURRENT_DATE
);

CREATE TABLE calendar_events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    is_all_day BOOLEAN DEFAULT FALSE,
    location TEXT,
    case_id TEXT REFERENCES cases(id),
    client_id TEXT REFERENCES clients(id),
    created_by TEXT NOT NULL,
    created_date DATE DEFAULT CURRENT_DATE
);

CREATE TABLE documents (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type TEXT NOT NULL,
    case_id TEXT REFERENCES cases(id),
    uploaded_by TEXT NOT NULL,
    uploaded_date DATE DEFAULT CURRENT_DATE,
    is_confidential BOOLEAN DEFAULT FALSE
);

CREATE TABLE user_activity (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_name TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable all" ON cases FOR ALL USING (true);
CREATE POLICY "Enable all" ON clients FOR ALL USING (true);
CREATE POLICY "Enable all" ON tasks FOR ALL USING (true);
CREATE POLICY "Enable all" ON calendar_events FOR ALL USING (true);
CREATE POLICY "Enable all" ON documents FOR ALL USING (true);
CREATE POLICY "Enable all" ON user_activity FOR ALL USING (true);

INSERT INTO clients (id, first_name, last_name, email, phone, assigned_attorney) VALUES
('CLIENT-001', 'Michael', 'Johnson', 'michael.johnson@email.com', '(312) 555-0123', 'Claire H. Kim'),
('CLIENT-002', 'David', 'Williams', 'david.williams@email.com', '(312) 555-0124', 'Brad');

INSERT INTO cases (id, client_id, client_name, case_title, type, status, assigned_attorney, charges, conviction_date, sentence, jurisdiction, idoc_number, facility, expected_release, eligibility_status, documents, communications, next_hearing) VALUES
('IDCO-001', 'CLIENT-001', 'Michael Johnson', 'Johnson v. State of Illinois', 'idco', 'motion-filed', 'Claire H. Kim', ARRAY['Class X Drug Manufacturing', 'Drug Possession'], '2018-03-15', '12 years', 'Cook County', 'K45821', 'Stateville Correctional Center', '2030-03-15', 'eligible', 8, 23, '2024-02-15'),
('PVT-001', 'CLIENT-002', 'David Williams', 'Williams v. State of Illinois', 'private', 'document-preparation', 'Kyana', ARRAY['Theft', 'Burglary'], '2019-07-22', NULL, NULL, NULL, NULL, NULL, NULL, 12, 15, NULL);

INSERT INTO tasks (id, title, description, status, priority, assigned_to, created_by, case_id, client_id, due_date, estimated_hours, actual_hours, billable) VALUES
('TASK-001', 'File Motion to Vacate for Johnson case', 'Prepare and file motion documents with Cook County Circuit Court', 'in-progress', 'high', 'Itzel', 'Claire H. Kim', 'IDCO-001', 'CLIENT-001', '2024-01-25', 8, 3.5, false),
('TASK-002', 'Client consultation for Williams case', 'Review documents and discuss case strategy', 'completed', 'medium', 'Adrianna', 'Claire H. Kim', 'PVT-001', 'CLIENT-002', '2024-01-15', 2, 2.5, true);

INSERT INTO calendar_events (id, title, description, type, start_date, end_date, is_all_day, location, case_id, client_id, created_by) VALUES
('EVENT-001', 'Johnson Motion Hearing', 'Motion to Vacate hearing for Johnson v. State', 'court-date', '2024-02-15 09:00:00-06', '2024-02-15 11:00:00-06', false, 'Cook County Circuit Court, Room 101', 'IDCO-001', 'CLIENT-001', 'Claire H. Kim'),
('EVENT-002', 'Williams Case Review', 'Review case documents and prepare strategy', 'meeting', '2024-01-20 14:00:00-06', '2024-01-20 16:00:00-06', false, 'Conference Room A', 'PVT-001', 'CLIENT-002', 'Kyana');

ALTER PUBLICATION supabase_realtime ADD TABLE cases;
ALTER PUBLICATION supabase_realtime ADD TABLE clients;
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE calendar_events;
ALTER PUBLICATION supabase_realtime ADD TABLE documents;
ALTER PUBLICATION supabase_realtime ADD TABLE user_activity;
