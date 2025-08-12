# CHK Law Practice Management - Production Implementation Guide

## 🗃️ Database Setup (Supabase)

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create account
2. Create new project: "CHK Law Practice Management"
3. Choose region closest to your team
4. Note your Project URL and API Key

### Step 2: Create Database Schema

Copy and run this SQL in your Supabase SQL Editor:

```sql
-- CHK Law Practice Management Database Schema
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables if they exist
DROP TABLE IF EXISTS user_activity CASCADE;
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS calendar_events CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS cases CASCADE;
DROP TABLE IF EXISTS clients CASCADE;

-- Clients table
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

-- Cases table (with contacts column)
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

-- Tasks table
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

-- Calendar events table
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

-- Documents table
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

-- User activity table
CREATE TABLE user_activity (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_name TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (optional for now)
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity ENABLE ROW LEVEL SECURITY;

-- Create permissive policies (allow all operations)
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
```

### Step 3: Seed Initial Data (Optional)

```sql
-- Sample clients
INSERT INTO clients (id, first_name, last_name, email, phone, assigned_attorney) VALUES
('CLIENT-001', 'Michael', 'Johnson', 'michael.johnson@email.com', '(312) 555-0123', 'Claire'),
('CLIENT-002', 'David', 'Williams', 'david.williams@email.com', '(312) 555-0124', 'Brad');

-- Sample cases
INSERT INTO cases (id, client_id, client_name, case_title, type, status, assigned_attorney, charges, conviction_date, sentence, jurisdiction, idoc_number, facility, expected_release, eligibility_status, documents, communications, next_hearing) VALUES
('IDCO-001', 'CLIENT-001', 'Michael Johnson', 'Johnson v. State of Illinois', 'idco', 'motion-filed', 'Claire', ARRAY['Class X Drug Manufacturing', 'Drug Possession'], '2018-03-15', '12 years', 'Cook County', 'K45821', 'Stateville Correctional Center', '2030-03-15', 'eligible', 8, 23, '2024-02-15'),
('PVT-001', 'CLIENT-002', 'David Williams', 'Williams v. State of Illinois', 'private', 'document-preparation', 'Kyana', ARRAY['Theft', 'Burglary'], '2019-07-22', NULL, NULL, NULL, NULL, NULL, NULL, 12, 15, NULL);
```

## 🔐 Environment Configuration

### Step 4: Update Environment Variables

Create a `.env.production` file:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# App Configuration
VITE_APP_NAME="CHK Law Practice Management"
VITE_APP_URL=https://your-domain.com
```

## 🚀 Deployment Options

### Option A: Vercel (Recommended - Easy)

1. Connect GitHub repo to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push

### Option B: Netlify

1. Connect GitHub repo to Netlify
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Add environment variables

### Option C: Your Own Server

1. Build: `npm run build`
2. Serve `dist` folder with nginx/apache
3. Configure SSL certificate

## 👥 Team Onboarding

### Your Current Team Members:

- **Grant** (Admin) - grantrothman7@gmail.com
- **Claire** (Admin) - claire@chklaw.com
- **Brad** - brad@chklaw.com
- **Kyana** - kyana@chklaw.com
- **Adrianna** - adrianna@chklaw.com
- **Itzel** - itzel@chklaw.com
- **Cole** - collerroller@gmail.com
- **Isi** - isi@chklaw.com

### Team Setup Process:

1. Share production URL with team
2. Each person uses "Quick Login" with their email
3. Grant/Claire can manage admin functions
4. All users can collaborate in real-time

## 🔒 Security Considerations

### For Production:

1. **Row Level Security**: Currently disabled for ease of use
2. **Authentication**: Currently uses simple email-based login
3. **Data Backup**: Supabase handles automatic backups
4. **SSL**: Ensure HTTPS is enabled

### Future Enhancements:

- Implement proper Supabase Auth
- Add role-based permissions
- Enable audit logging
- Add data export features

## ✅ Testing Checklist

Before going live:

- [ ] Database schema created successfully
- [ ] Environment variables configured
- [ ] Application builds without errors
- [ ] Team members can login
- [ ] Real-time collaboration working
- [ ] Case/task creation working
- [ ] Document upload working (if needed)

## 📞 Support

If you need help with any step:

1. Check Supabase docs: https://supabase.com/docs
2. Check deployment platform docs
3. Test in development first
4. Monitor error logs in production

## 🎯 Next Steps After Implementation

1. **Data Migration**: Import existing case data
2. **Training**: Train team on new system
3. **Workflow Setup**: Establish team processes
4. **Monitoring**: Set up error tracking
5. **Backups**: Verify backup procedures
