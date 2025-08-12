Build a comprehensive legal practice management platform for Claire H. Kim Law that transforms how growing law firms manage complex caseloads. The platform should be designed for attorneys with limited technical experience who need bulletproof systems to prevent anything from slipping through the cracks.

## Core Requirements

**Target Users:** Growing law firms, motion-to-vacate specialists, criminal defense practices, attorneys managing 50-500+ cases, legal staff with varying technical skill levels.

**Primary Goal:** Seamless case, client, and practice management with real-time global collaboration and intelligent automation.

## Essential Features

### 1. Dashboard & Analytics

- Executive overview with color-coded metrics (red=urgent, yellow=attention needed, green=good)
- Active cases, tasks, clients, and upcoming court dates counters with large, clear numbers
- Visual progress bars and trend indicators
- Team performance and workload distribution charts
- Financial metrics (billable hours, revenue, outstanding balances)
- Critical alerts banner for overdue items with animated pulse effects
- Real-time connection status indicator (Global Mode vs Local Mode)

### 2. Specialized Case Management

- **Case Types:** IDCO (Illinois Department of Corrections), Private, General with distinct workflows
- **Motion to Vacate Hub:** Complete workflows for Brady violations, ineffective counsel, DNA evidence, prosecutorial misconduct
- Visual case tracking with Kanban boards and filterable list views
- Smart deadline calculation based on jurisdiction rules and case type
- Case status progression with automated task generation at each milestone
- Document association and evidence tracking with version control
- Color-coded priority system throughout (urgent=red, high=orange, medium=yellow, low=green)

### 3. Intelligent Client Management

- Smart intake forms that adapt based on case type (IDCO vs Private vs General)
- Complete contact information with emergency contacts and family relationships
- Client communication timeline (calls, emails, meetings, document exchanges)
- Satisfaction scoring and feedback system with automated follow-ups
- Secure client portal for case status updates and document access
- Automated relationship tracking and conflict checking

### 4. Advanced Task & Deadline System

- Automated task creation from case type templates (different tasks for IDCO vs Private cases)
- Smart assignment distribution across team members based on workload and expertise
- Color-coded priority system with visual indicators
- Calendar integration with court dates, filing deadlines, and statute of limitations
- Escalation alerts for overdue items with automatic reassignment options
- Billable hours tracking with automatic time logging suggestions
- Recurring task templates for routine legal procedures

### 5. Document Management

- Smart categorization (motions, evidence, correspondence, court orders, contracts)
- Version control with complete audit trails and approval workflows
- Secure client access with role-based permissions and confidentiality controls
- Template library with auto-population of client/case data
- File preview, annotation, and download functionality
- Attorney-client privilege protection with access logging
- Integration with e-filing systems where available

### 6. Global Real-Time Collaboration

- Anyone worldwide can access and edit data instantly with live sync
- Real-time updates across all users and devices without page refresh
- Conflict prevention when multiple users edit same case with lock indicators
- Activity streams showing live updates of who did what when
- Connection status indicators clearly showing Global Mode vs Local Mode
- Automatic fallback to local storage if connection fails with sync when reconnected
- Multi-office support with location-based access controls

### 7. Calendar & Scheduling Integration

- Deep integration with court systems, Google Calendar, Outlook
- Automatic deadline reminders with escalating notification sequences
- Team scheduling and availability with conflict detection
- Court date tracking with travel time and preparation reminders
- Meeting scheduling with clients and opposing counsel
- Statute of limitations tracking with automatic alerts

## Technical Specifications

### Database Schema

Required tables with proper relationships:

- **cases** (id UUID, client_id, case_title, type, status, priority, assigned_attorney, deadlines, court_name, next_hearing)
- **clients** (id UUID, full_name, contact_info, emergency_contacts, status, assigned_attorney, total_cases, satisfaction_score)
- **tasks** (id UUID, title, case_id, assigned_to, due_date, status, priority, billable, estimated_hours)
- **documents** (id UUID, title, case_id, file_url, type, confidential, version, uploaded_by)
- **calendar_events** (id UUID, title, type, start_date, case_id, attendees, location, reminders)
- **user_activity** (id UUID, user_name, action, entity_type, timestamp, details)

### User Interface Design

- **Mobile-responsive design** that works perfectly on phones, tablets, and desktops
- **Intuitive navigation** with collapsible sidebar menu and breadcrumb navigation
- **Visual status indicators** using colors, icons, and progress bars for non-technical users
- **Global search functionality** across cases, clients, documents, and tasks
- **Real-time notifications** for deadlines, updates, and collaboration activities
- **Clean, professional design** with legal industry-appropriate color scheme
- **Accessibility compliance** for users with disabilities

### Security & Compliance

- Role-based authentication with attorney, paralegal, and admin levels
- Attorney-client privilege protection with granular access controls
- Complete audit trails for all data changes and access
- Secure document storage with encryption at rest and in transit
- Automatic backup and point-in-time recovery systems
- Compliance with legal industry standards and bar association requirements

## Key Workflows

### Motion to Vacate Specialized Workflows

1. **IDCO Dashboard:** Specialized interface for Illinois Department of Corrections cases with facility tracking, IDOC numbers, expected release dates
2. **Private Dashboard:** For privately retained motion to vacate cases with retainer tracking and billing integration
3. **Eligibility Assessment:** Built-in checklist for Brady violations, ineffective assistance of counsel, new DNA evidence, prosecutorial misconduct
4. **Document Generation:** Auto-populate legal templates with case-specific information
5. **Court Filing Integration:** Track filing deadlines, requirements, and electronic filing where available

### Complete Case Lifecycle Management

1. **Intake Process:** Client information gathering with case type determination and eligibility assessment
2. **Case Setup:** Automatic task generation, deadline calculation, and team assignment based on case type
3. **Progress Tracking:** Visual indicators of case status, milestones, and next steps
4. **Document Management:** Organize all case-related files, correspondence, and evidence with smart categorization
5. **Billing Integration:** Track billable hours, generate invoices, and manage retainer accounts

### Team Collaboration Features

1. **Task Assignment:** Intelligent distribution based on workload, expertise, and availability
2. **Communication Hub:** Internal messaging, case notes, and collaboration tools
3. **Activity Tracking:** Complete transparency of who did what when for accountability
4. **Workload Balancing:** Visual indicators of team member capacity and assignment distribution

## Integration Requirements

- **Calendar Systems:** Bidirectional sync with Google Calendar, Outlook, and court scheduling systems
- **Email Integration:** Track client communication and automatically associate with cases
- **Accounting Software:** Connect with QuickBooks, Clio, and other legal billing platforms
- **Court Systems:** Electronic filing integration where available with automatic deadline tracking
- **Document Storage:** Secure cloud storage with legal industry compliance standards

## Motion to Vacate Specific Features

- **IDCO Case Management:** Special fields for IDOC numbers, facilities, conviction details, sentence information
- **Private Case Billing:** Retainer tracking, hourly rate management, billing milestones
- **Eligibility Workflows:** Guided assessment for Brady material violations, ineffective assistance claims
- **Evidence Tracking:** Organize new evidence, DNA results, witness statements with chain of custody
- **Court Filing Assistance:** Templates and checklists for motion filing requirements by jurisdiction

## Success Criteria

- **Zero Learning Curve:** Interface so intuitive that attorneys with limited tech experience can use immediately
- **Never Miss Deadlines:** Automated reminders, escalation, and fail-safes prevent any missed deadlines
- **Complete Transparency:** Real-time visibility into all case activities and team performance
- **Scalable Growth:** Handle 10 cases to 10,000+ cases seamlessly with consistent performance
- **Global Access:** Work from anywhere with real-time collaboration and automatic sync
- **Professional Appearance:** Client-facing features that enhance firm reputation and trust

## Special Legal Industry Requirements

- **Confidentiality Controls:** Secure handling of privileged attorney-client information
- **Compliance Reporting:** Automated reports for bar association and court requirements
- **Trust Account Management:** Client funds tracking and compliance with legal accounting rules
- **Conflict Checking:** Automated conflict of interest detection across all clients and cases
- **Statute of Limitations:** Automatic deadline tracking for legal timeframes with multiple alert levels
- **Court Rule Compliance:** Built-in knowledge of filing requirements and deadlines by jurisdiction

## Visual Design Specifications

- **Color Coding System:** Red for urgent/overdue, Orange for high priority, Yellow for medium priority, Green for completed/good status
- **Status Indicators:** Clear visual progress bars, completion percentages, and milestone tracking
- **Dashboard Layout:** Large metric cards with trend indicators and quick action buttons
- **Mobile Optimization:** Full functionality on smartphones with touch-friendly interface
- **Professional Branding:** Clean, trustworthy design appropriate for legal professionals and clients

Build this as a modern, cloud-based web application with real-time collaboration capabilities, intuitive design optimized for non-technical users, and powerful automation that transforms how law firms operate while maintaining the highest standards of legal practice and client service. Focus on making complex legal workflows simple and ensuring nothing ever falls through the cracks through intelligent automation and clear visual indicators.
