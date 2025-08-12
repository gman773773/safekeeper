import React from "react";

// Comprehensive data store for Claire H. Kim Law Practice Management System

// Local data store implementation

// Team Members
const TEAM_MEMBERS = [
  "Claire",
  "Brad",
  "Kyana",
  "Adrianna",
  "Itzel",
  "Cole",
  "Isi",
  "Grant",
];

export { TEAM_MEMBERS };
interface Case {
  id: string;
  clientId: string;
  clientName: string;
  caseTitle: string;
  caseNumber?: string; // User-editable case number
  type: "idco" | "private" | "general";
  status: string;
  priority: "low" | "medium" | "high" | "urgent";
  createdDate: string;
  lastActivity: string;
  assignedAttorney: string;
  description?: string;

  // Case specific fields
  charges: string[];
  convictionDate?: string;
  sentence?: string;
  jurisdiction?: string;
  courtName?: string;

  // IDCO specific
  idocNumber?: string;
  facility?: string;
  expectedRelease?: string;
  eligibilityStatus?: "eligible" | "ineligible" | "under-review" | "pending";

  // Private specific
  retainerAmount?: number;
  hourlyRate?: number;
  timeLogged?: number;
  totalBilled?: number;
  outstandingBalance?: number;
  clientTier?: "standard" | "premium" | "platinum";
  satisfactionScore?: number;
  referralSource?: string;

  // Immigration specific fields
  countryOfOrigin?: string;
  immigrationStatus?: string;
  aNumber?: string;
  dateOfEntry?: string;
  reliefType?: string;
  currentLocation?: string;
  detentionFacility?: string;
  criminalCharges?: string;
  convictionDetails?: string;
  sentenceLength?: string;
  timeServed?: string;
  releaseDate?: string;
  legalStrategy?: string;
  keyDeadlines?: string;
  evidenceNeeded?: string;
  caseNotes?: string;

  // Metadata
  documents?: number;
  communications?: number;
  nextHearing?: string;
  deadline?: string;
  nextStep?: string;
  tags?: string[];
}

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email?: string;
  phone?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  dateOfBirth?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  status: "active" | "inactive" | "prospective" | "former";
  clientType: "individual" | "corporate";
  source: string;
  assignedAttorney: string;
  totalCases: number;
  totalBilled: number;
  outstandingBalance: number;
  lastContact: string;
  createdDate: string;
  notes?: string;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  status: "pending" | "in-progress" | "completed" | "cancelled";
  priority: "low" | "medium" | "high" | "urgent";
  assignedTo: string;
  createdBy: string;
  caseId?: string;
  clientId?: string;
  dueDate?: string;
  completedDate?: string;
  estimatedHours?: number;
  actualHours?: number;
  billable: boolean;
  tags?: string[];
  createdDate: string;
  lastUpdated: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  type: "meeting" | "court-date" | "deadline" | "consultation" | "other";
  startDate: string;
  endDate?: string;
  isAllDay: boolean;
  location?: string;
  attendees?: string[];
  caseId?: string;
  clientId?: string;
  reminders?: string[];
  createdBy: string;
  createdDate: string;
}

interface Document {
  id: string;
  title: string;
  description?: string;
  type:
    | "motion"
    | "evidence"
    | "correspondence"
    | "court-order"
    | "contract"
    | "other";
  fileName: string;
  fileSize: number;
  mimeType: string;
  caseId?: string;
  clientId?: string;
  uploadedBy: string;
  uploadedDate: string;
  lastModified: string;
  tags?: string[];
  isConfidential: boolean;
  version: number;
  fileUrl?: string; // In a real app, this would be a secure URL
}

class DataStore {
  private cases: Case[] = [];
  private clients: Client[] = [];
  private tasks: Task[] = [];
  private events: CalendarEvent[] = [];
  private documents: Document[] = [];

  private caseListeners: ((cases: Case[]) => void)[] = [];
  private clientListeners: ((clients: Client[]) => void)[] = [];
  private taskListeners: ((tasks: Task[]) => void)[] = [];
  private eventListeners: ((events: CalendarEvent[]) => void)[] = [];
  private documentListeners: ((documents: Document[]) => void)[] = [];

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Initialize with sample data
    this.clients = [
      {
        id: "CLIENT-001",
        firstName: "Michael",
        lastName: "Johnson",
        fullName: "Michael Johnson",
        email: "michael.johnson@email.com",
        phone: "(312) 555-0123",
        status: "active",
        clientType: "individual",
        source: "IDCO Referral",
        assignedAttorney: "Claire H. Kim",
        totalCases: 1,
        totalBilled: 0,
        outstandingBalance: 0,
        lastContact: "2024-01-12",
        createdDate: "2024-01-08",
      },
      {
        id: "CLIENT-002",
        firstName: "David",
        lastName: "Williams",
        fullName: "David Williams",
        email: "david.williams@email.com",
        phone: "(312) 555-0124",
        status: "active",
        clientType: "individual",
        source: "Former Client Referral",
        assignedAttorney: "Brad",
        totalCases: 1,
        totalBilled: 8325,
        outstandingBalance: 175,
        lastContact: "2024-01-12",
        createdDate: "2024-01-10",
      },
    ];

    this.cases = [
      {
        id: "IDCO-001",
        clientId: "CLIENT-001",
        clientName: "Michael Johnson",
        caseTitle: "Johnson v. State of Illinois",
        type: "idco",
        status: "motion-filed",
        priority: "high",
        createdDate: "2024-01-08",
        lastActivity: "2024-01-12",
        assignedAttorney: "Claire H. Kim",
        charges: ["Class X Drug Manufacturing", "Drug Possession"],
        convictionDate: "2018-03-15",
        sentence: "12 years",
        jurisdiction: "Cook County",
        idocNumber: "K45821",
        facility: "Stateville Correctional Center",
        expectedRelease: "2030-03-15",
        eligibilityStatus: "eligible",
        documents: 8,
        communications: 23,
        nextHearing: "2024-02-15",
      },
      {
        id: "PVT-001",
        clientId: "CLIENT-002",
        clientName: "David Williams",
        caseTitle: "Williams v. State of Illinois",
        type: "private",
        status: "document-preparation",
        priority: "medium",
        createdDate: "2024-01-10",
        lastActivity: "2024-01-12",
        assignedAttorney: "Kyana",
        charges: ["Theft", "Burglary"],
        convictionDate: "2019-07-22",
        retainerAmount: 8500,
        hourlyRate: 450,
        timeLogged: 18.5,
        totalBilled: 8325,
        outstandingBalance: 175,
        clientTier: "premium",
        satisfactionScore: 5,
        referralSource: "Former Client",
        documents: 12,
        communications: 15,
      },
    ];

    this.tasks = [
      {
        id: "TASK-001",
        title: "File Motion to Vacate for Johnson case",
        description:
          "Prepare and file motion documents with Cook County Circuit Court",
        status: "in-progress",
        priority: "high",
        assignedTo: "Itzel",
        createdBy: "Claire H. Kim",
        caseId: "IDCO-001",
        clientId: "CLIENT-001",
        dueDate: "2024-01-25",
        estimatedHours: 8,
        actualHours: 3.5,
        billable: false,
        createdDate: "2024-01-08",
        lastUpdated: "2024-01-12",
      },
      {
        id: "TASK-002",
        title: "Client consultation for Williams case",
        description: "Review documents and discuss case strategy",
        status: "completed",
        priority: "medium",
        assignedTo: "Adrianna",
        createdBy: "Claire H. Kim",
        caseId: "PVT-001",
        clientId: "CLIENT-002",
        dueDate: "2024-01-15",
        completedDate: "2024-01-12",
        estimatedHours: 2,
        actualHours: 2.5,
        billable: true,
        createdDate: "2024-01-10",
        lastUpdated: "2024-01-12",
      },
    ];

    this.events = [
      {
        id: "EVENT-001",
        title: "Johnson Motion Hearing",
        description: "Motion to Vacate hearing for Johnson v. State",
        type: "court-date",
        startDate: "2024-02-15T09:00:00",
        endDate: "2024-02-15T11:00:00",
        isAllDay: false,
        location: "Cook County Circuit Court, Room 101",
        attendees: ["Claire H. Kim", "Michael Johnson"],
        caseId: "IDCO-001",
        clientId: "CLIENT-001",
        reminders: ["1 week", "1 day", "1 hour"],
        createdBy: "Claire H. Kim",
        createdDate: "2024-01-08",
      },
      {
        id: "EVENT-002",
        title: "Williams Case Review",
        description: "Review case documents and prepare strategy",
        type: "meeting",
        startDate: "2024-01-20T14:00:00",
        endDate: "2024-01-20T16:00:00",
        isAllDay: false,
        location: "Conference Room A",
        attendees: ["Kyana", "David Williams"],
        caseId: "PVT-001",
        clientId: "CLIENT-002",
        createdBy: "Kyana",
        createdDate: "2024-01-10",
      },
    ];
  }

  // Cases
  getCases(): Case[] {
    return [...this.cases];
  }
  getCasesByType(type: Case["type"]): Case[] {
    return this.cases.filter((c) => c.type === type);
  }
  getCase(id: string): Case | undefined {
    return this.cases.find((c) => c.id === id);
  }

  addCase(caseData: Omit<Case, "id" | "createdDate" | "lastActivity">): Case {
    const newCase: Case = {
      ...caseData,
      id: this.generateId(caseData.type.toUpperCase()),
      createdDate: new Date().toISOString().split("T")[0],
      lastActivity: new Date().toISOString().split("T")[0],
    };
    this.cases.unshift(newCase);
    this.notifyListeners("cases");
    return newCase;
  }

  updateCase(id: string, updates: Partial<Case>): Case | null {
    const index = this.cases.findIndex((c) => c.id === id);
    if (index === -1) return null;
    this.cases[index] = {
      ...this.cases[index],
      ...updates,
      lastActivity: new Date().toISOString().split("T")[0],
    };
    this.notifyListeners("cases");
    return this.cases[index];
  }

  deleteCase(id: string): boolean {
    const index = this.cases.findIndex((c) => c.id === id);
    if (index === -1) return false;
    this.cases.splice(index, 1);
    this.notifyListeners("cases");
    return true;
  }

  // Clients
  getClients(): Client[] {
    return [...this.clients];
  }
  getClient(id: string): Client | undefined {
    return this.clients.find((c) => c.id === id);
  }

  addClient(
    clientData: Omit<Client, "id" | "createdDate" | "fullName">,
  ): Client {
    const newClient: Client = {
      ...clientData,
      id: this.generateId("CLIENT"),
      fullName: `${clientData.firstName} ${clientData.lastName}`,
      createdDate: new Date().toISOString().split("T")[0],
    };
    this.clients.unshift(newClient);
    this.notifyListeners("clients");
    return newClient;
  }

  updateClient(id: string, updates: Partial<Client>): Client | null {
    const index = this.clients.findIndex((c) => c.id === id);
    if (index === -1) return null;
    const updated = { ...this.clients[index], ...updates };
    if (updates.firstName || updates.lastName) {
      updated.fullName = `${updated.firstName} ${updated.lastName}`;
    }
    this.clients[index] = updated;
    this.notifyListeners("clients");
    return this.clients[index];
  }

  // Tasks
  getTasks(): Task[] {
    return [...this.tasks];
  }
  getTasksForCase(caseId: string): Task[] {
    return this.tasks.filter((t) => t.caseId === caseId);
  }
  getTask(id: string): Task | undefined {
    return this.tasks.find((t) => t.id === id);
  }

  addTask(taskData: Omit<Task, "id" | "createdDate" | "lastUpdated">): Task {
    const newTask: Task = {
      ...taskData,
      id: this.generateId("TASK"),
      createdDate: new Date().toISOString().split("T")[0],
      lastUpdated: new Date().toISOString().split("T")[0],
    };
    this.tasks.unshift(newTask);
    this.notifyListeners("tasks");
    return newTask;
  }

  updateTask(id: string, updates: Partial<Task>): Task | null {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index === -1) return null;
    this.tasks[index] = {
      ...this.tasks[index],
      ...updates,
      lastUpdated: new Date().toISOString().split("T")[0],
    };
    this.notifyListeners("tasks");
    return this.tasks[index];
  }

  // Calendar Events
  getEvents(): CalendarEvent[] {
    return [...this.events];
  }
  getEventsForDate(date: string): CalendarEvent[] {
    return this.events.filter((e) => e.startDate.startsWith(date));
  }
  getEvent(id: string): CalendarEvent | undefined {
    return this.events.find((e) => e.id === id);
  }

  addEvent(
    eventData: Omit<CalendarEvent, "id" | "createdDate">,
  ): CalendarEvent {
    const newEvent: CalendarEvent = {
      ...eventData,
      id: this.generateId("EVENT"),
      createdDate: new Date().toISOString().split("T")[0],
    };
    this.events.unshift(newEvent);
    this.notifyListeners("events");
    return newEvent;
  }

  deleteEvent(id: string): boolean {
    const index = this.events.findIndex((event) => event.id === id);
    if (index !== -1) {
      this.events.splice(index, 1);
      this.notifyListeners("events");
      return true;
    }
    return false;
  }

  // Documents
  getDocuments(): Document[] {
    return [...this.documents];
  }
  getDocumentsForCase(caseId: string): Document[] {
    return this.documents.filter((d) => d.caseId === caseId);
  }
  getDocument(id: string): Document | undefined {
    return this.documents.find((d) => d.id === id);
  }

  addDocument(
    documentData: Omit<
      Document,
      "id" | "uploadedDate" | "lastModified" | "version"
    >,
  ): Document {
    const newDocument: Document = {
      ...documentData,
      id: this.generateId("DOC"),
      uploadedDate: new Date().toISOString().split("T")[0],
      lastModified: new Date().toISOString().split("T")[0],
      version: 1,
    };
    this.documents.unshift(newDocument);
    this.notifyListeners("documents");

    // Update case document count
    if (newDocument.caseId) {
      const caseToUpdate = this.cases.find((c) => c.id === newDocument.caseId);
      if (caseToUpdate) {
        caseToUpdate.documents = (caseToUpdate.documents || 0) + 1;
        this.notifyListeners("cases");
      }
    }

    return newDocument;
  }

  updateDocument(id: string, updates: Partial<Document>): Document | null {
    const index = this.documents.findIndex((d) => d.id === id);
    if (index === -1) return null;
    this.documents[index] = {
      ...this.documents[index],
      ...updates,
      lastModified: new Date().toISOString().split("T")[0],
      version: this.documents[index].version + 1,
    };
    this.notifyListeners("documents");
    return this.documents[index];
  }

  deleteDocument(id: string): boolean {
    const index = this.documents.findIndex((d) => d.id === id);
    if (index === -1) return false;

    const document = this.documents[index];
    this.documents.splice(index, 1);
    this.notifyListeners("documents");

    // Update case document count
    if (document.caseId) {
      const caseToUpdate = this.cases.find((c) => c.id === document.caseId);
      if (
        caseToUpdate &&
        caseToUpdate.documents &&
        caseToUpdate.documents > 0
      ) {
        caseToUpdate.documents = caseToUpdate.documents - 1;
        this.notifyListeners("cases");
      }
    }

    return true;
  }

  // Utility methods
  private generateId(prefix: string): string {
    const existing = this.getExistingIds(prefix);
    const nextNumber = Math.max(0, ...existing) + 1;
    return `${prefix}-${nextNumber.toString().padStart(3, "0")}`;
  }

  private getExistingIds(prefix: string): number[] {
    const allIds = [
      ...this.cases.map((c) => c.id),
      ...this.clients.map((c) => c.id),
      ...this.tasks.map((t) => t.id),
      ...this.events.map((e) => e.id),
    ];
    return allIds
      .filter((id) => id.startsWith(prefix))
      .map((id) => parseInt(id.split("-")[1]) || 0);
  }

  private notifyListeners(
    type: "cases" | "clients" | "tasks" | "events" | "documents",
  ) {
    switch (type) {
      case "cases":
        this.caseListeners.forEach((listener) => listener([...this.cases]));
        break;
      case "clients":
        this.clientListeners.forEach((listener) => listener([...this.clients]));
        break;
      case "tasks":
        this.taskListeners.forEach((listener) => listener([...this.tasks]));
        break;
      case "events":
        this.eventListeners.forEach((listener) => listener([...this.events]));
        break;
      case "documents":
        this.documentListeners.forEach((listener) =>
          listener([...this.documents]),
        );
        break;
    }
  }

  // Subscription methods
  subscribeToCases(listener: (cases: Case[]) => void): () => void {
    this.caseListeners.push(listener);
    return () => {
      const index = this.caseListeners.indexOf(listener);
      if (index > -1) this.caseListeners.splice(index, 1);
    };
  }

  subscribeToClients(listener: (clients: Client[]) => void): () => void {
    this.clientListeners.push(listener);
    return () => {
      const index = this.clientListeners.indexOf(listener);
      if (index > -1) this.clientListeners.splice(index, 1);
    };
  }

  subscribeToTasks(listener: (tasks: Task[]) => void): () => void {
    this.taskListeners.push(listener);
    return () => {
      const index = this.taskListeners.indexOf(listener);
      if (index > -1) this.taskListeners.splice(index, 1);
    };
  }

  subscribeToEvents(listener: (events: CalendarEvent[]) => void): () => void {
    this.eventListeners.push(listener);
    return () => {
      const index = this.eventListeners.indexOf(listener);
      if (index > -1) this.eventListeners.splice(index, 1);
    };
  }

  subscribeToDocuments(listener: (documents: Document[]) => void): () => void {
    this.documentListeners.push(listener);
    return () => {
      const index = this.documentListeners.indexOf(listener);
      if (index > -1) this.documentListeners.splice(index, 1);
    };
  }
}

export const dataStore = new DataStore();
export type { Case, Client, Task, CalendarEvent, Document };
