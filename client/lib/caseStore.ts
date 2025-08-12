// Simple in-memory store for cases (in production this would be a proper state management solution)
interface Case {
  id: string;
  clientName: string;
  caseTitle: string;
  type: 'idco' | 'private' | 'general';
  status: string;
  priority: string;
  createdDate: string;
  lastActivity: string;
  assignedAttorney: string;
  [key: string]: any;
}

class CaseStore {
  private cases: Case[] = [];
  private listeners: ((cases: Case[]) => void)[] = [];

  constructor() {
    // Initialize with some sample data
    this.cases = [
      {
        id: 'IDCO-001',
        clientName: 'Michael Johnson',
        caseTitle: 'Johnson v. State of Illinois',
        type: 'idco' as const,
        status: 'motion-filed',
        priority: 'high',
        createdDate: '2024-01-08',
        lastActivity: '2024-01-12',
        assignedAttorney: 'Sarah Martinez',
        idocNumber: 'K45821',
        facility: 'Stateville Correctional Center',
        convictionDate: '2018-03-15',
        charges: ['Class X Drug Manufacturing', 'Drug Possession'],
        sentence: '12 years',
        eligibilityStatus: 'eligible',
        filingDate: '2024-01-08',
        nextHearing: '2024-02-15',
        expectedRelease: '2030-03-15',
        documents: 8,
        communications: 23
      },
      {
        id: 'PVT-001',
        clientName: 'David Williams',
        caseTitle: 'Williams v. State of Illinois',
        type: 'private' as const,
        status: 'eligibility-review',
        priority: 'medium',
        createdDate: '2024-01-10',
        lastActivity: '2024-01-12',
        assignedAttorney: 'John Anderson',
        retainerAmount: 8500,
        hourlyRate: 450,
        timeLogged: 18.5,
        totalBilled: 8325,
        outstandingBalance: 175,
        clientTier: 'premium',
        convictionDate: '2019-07-22',
        charges: ['Theft', 'Burglary'],
        satisfactionScore: 5,
        referralSource: 'Former Client'
      },
      {
        id: 'IDCO-002',
        clientName: 'Robert Davis',
        caseTitle: 'Davis v. State of Illinois',
        type: 'idco' as const,
        status: 'conviction-analysis',
        priority: 'high',
        createdDate: '2024-01-11',
        lastActivity: '2024-01-12',
        assignedAttorney: 'Maria Garcia',
        idocNumber: 'M67432',
        facility: 'Menard Correctional Center',
        convictionDate: '2017-11-08',
        charges: ['Class 1 Drug Manufacturing'],
        sentence: '15 years',
        eligibilityStatus: 'eligible',
        expectedRelease: '2032-11-08',
        documents: 6,
        communications: 15
      },
      {
        id: 'PVT-002',
        clientName: 'Lisa Thompson',
        caseTitle: 'Thompson v. State of Illinois',
        type: 'private' as const,
        status: 'document-preparation',
        priority: 'low',
        createdDate: '2024-01-05',
        lastActivity: '2024-01-11',
        assignedAttorney: 'John Anderson',
        retainerAmount: 12000,
        hourlyRate: 500,
        timeLogged: 24.0,
        totalBilled: 12000,
        outstandingBalance: 0,
        clientTier: 'platinum',
        convictionDate: '2020-02-14',
        charges: ['Fraud'],
        satisfactionScore: 5,
        referralSource: 'Attorney Network'
      }
    ];
  }

  getCases(): Case[] {
    return [...this.cases];
  }

  getCasesByType(type: 'idco' | 'private'): Case[] {
    return this.cases.filter(case_ => case_.type === type);
  }

  getCase(id: string): Case | undefined {
    return this.cases.find(case_ => case_.id === id);
  }

  addCase(caseData: Omit<Case, 'id' | 'createdDate' | 'lastActivity'>): Case {
    const newCase: Case = {
      ...caseData,
      id: this.generateId(caseData.type),
      createdDate: new Date().toISOString().split('T')[0],
      lastActivity: new Date().toISOString().split('T')[0]
    };

    this.cases.unshift(newCase); // Add to beginning
    this.notifyListeners();
    return newCase;
  }

  updateCase(id: string, updates: Partial<Case>): Case | null {
    const index = this.cases.findIndex(case_ => case_.id === id);
    if (index === -1) return null;

    this.cases[index] = {
      ...this.cases[index],
      ...updates,
      lastActivity: new Date().toISOString().split('T')[0]
    };

    this.notifyListeners();
    return this.cases[index];
  }

  deleteCase(id: string): boolean {
    const index = this.cases.findIndex(case_ => case_.id === id);
    if (index === -1) return false;

    this.cases.splice(index, 1);
    this.notifyListeners();
    return true;
  }

  subscribe(listener: (cases: Case[]) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private generateId(type: 'idco' | 'private' | 'general'): string {
    const prefix = type === 'idco' ? 'IDCO' : type === 'private' ? 'PVT' : 'GEN';
    const existingIds = this.cases
      .filter(case_ => case_.id.startsWith(prefix))
      .map(case_ => parseInt(case_.id.split('-')[1]) || 0);
    
    const nextNumber = Math.max(0, ...existingIds) + 1;
    return `${prefix}-${nextNumber.toString().padStart(3, '0')}`;
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener([...this.cases]));
  }
}

export const caseStore = new CaseStore();
export type { Case };
