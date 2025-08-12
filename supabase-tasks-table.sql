CREATE TABLE tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT CHECK (status IN ('pending', 'in-progress', 'completed', 'cancelled')) DEFAULT 'pending',
    priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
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
