// Contacts service with fallback storage for cases where database doesn't support contacts column
export interface Contact {
  id: string;
  name: string;
  type: string;
  phone?: string;
  email?: string;
  notes?: string;
  dateAdded: string;
}

class ContactsService {
  private fallbackStorage = new Map<string, Contact[]>();

  // Get contacts for a case
  getContactsForCase(caseId: string, caseContacts?: string): Contact[] {
    try {
      // First try to get from case data
      if (caseContacts) {
        const parsed =
          typeof caseContacts === "string"
            ? JSON.parse(caseContacts)
            : caseContacts;
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {
      console.warn("Failed to parse case contacts, using fallback:", error);
    }

    // Fallback to local storage
    return this.fallbackStorage.get(caseId) || [];
  }

  // Add contact to case
  async addContactToCase(
    caseId: string,
    contact: Omit<Contact, "id" | "dateAdded">,
    updateCaseFunction: (id: string, updates: any) => Promise<any>,
  ): Promise<Contact[]> {
    const newContact: Contact = {
      ...contact,
      id: `contact-${Date.now()}`,
      dateAdded: new Date().toISOString(),
    };

    const existingContacts = this.getContactsForCase(caseId);
    const updatedContacts = [...existingContacts, newContact];

    try {
      // Try to update the case in the database
      await updateCaseFunction(caseId, {
        contacts: JSON.stringify(updatedContacts),
      });

      console.log("✅ Contact saved to database successfully");
      return updatedContacts;
    } catch (error) {
      console.warn("Database update failed, using fallback storage:", error);

      // If database update fails, store in fallback
      this.fallbackStorage.set(caseId, updatedContacts);

      // Also try to store in localStorage for persistence
      try {
        const storageKey = `case-contacts-${caseId}`;
        localStorage.setItem(storageKey, JSON.stringify(updatedContacts));
      } catch (storageError) {
        console.warn("LocalStorage backup also failed:", storageError);
      }

      return updatedContacts;
    }
  }

  // Remove contact from case
  async removeContactFromCase(
    caseId: string,
    contactId: string,
    caseContacts?: string,
    updateCaseFunction?: (id: string, updates: any) => Promise<any>,
  ): Promise<Contact[]> {
    const existingContacts = this.getContactsForCase(caseId, caseContacts);
    const updatedContacts = existingContacts.filter((c) => c.id !== contactId);

    if (updateCaseFunction) {
      try {
        await updateCaseFunction(caseId, {
          contacts: JSON.stringify(updatedContacts),
        });
      } catch (error) {
        console.warn("Database update failed, using fallback storage:", error);
        this.fallbackStorage.set(caseId, updatedContacts);

        try {
          const storageKey = `case-contacts-${caseId}`;
          localStorage.setItem(storageKey, JSON.stringify(updatedContacts));
        } catch (storageError) {
          console.warn("LocalStorage backup also failed:", storageError);
        }
      }
    }

    return updatedContacts;
  }

  // Load contacts from localStorage on startup
  loadContactsFromStorage(caseId: string): Contact[] {
    try {
      const storageKey = `case-contacts-${caseId}`;
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          this.fallbackStorage.set(caseId, parsed);
          return parsed;
        }
      }
    } catch (error) {
      console.warn("Failed to load contacts from localStorage:", error);
    }
    return [];
  }
}

export const contactsService = new ContactsService();
