import { Client, Case } from "./dataStore";
import { collaborationService } from "./collaborationService";

type ContactData = {
  clientEmail?: string;
  clientPhone?: string;
  clientAddress?: string;
  clientDateOfBirth?: string;
  clientNotes?: string;
  emergencyContact?: string;
  preferredLanguage?: string;
};

type ContactChangeListener = (data: {
  clientId: string;
  caseId?: string;
  contactData: ContactData;
  source: "client" | "case";
}) => void;

class ContactSyncService {
  private listeners: ContactChangeListener[] = [];
  private isProcessingUpdate = false;

  constructor() {
    console.log("🔄 ContactSyncService initialized");
  }

  // Subscribe to contact changes
  subscribe(listener: ContactChangeListener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  // Notify all listeners of contact changes
  private notifyListeners(data: {
    clientId: string;
    caseId?: string;
    contactData: ContactData;
    source: "client" | "case";
  }) {
    if (this.isProcessingUpdate) {
      console.log("🔄 Skipping notification during update processing");
      return;
    }

    console.log("📢 ContactSync: Broadcasting contact change", data);

    this.listeners.forEach((listener) => {
      try {
        listener(data);
      } catch (error) {
        console.error("❌ Error in contact sync listener:", error);
      }
    });

    // Also broadcast via collaboration service for real-time sync
    collaborationService.broadcastUpdate("contact-change", data);
  }

  // Update contact information from client page
  async updateFromClient(
    clientId: string,
    contactData: ContactData,
    store: any,
  ) {
    console.log("📝 ContactSync: Updating from client page", {
      clientId,
      contactData,
    });

    this.isProcessingUpdate = true;

    try {
      // Update the client record
      await store.updateClient(clientId, contactData);

      // Find all cases for this client and update their contact info
      const allCases = await store.getCases();
      const clientCases = allCases.filter(
        (case_: Case) => case_.clientId === clientId,
      );

      console.log(
        `🔍 Found ${clientCases.length} cases to update for client ${clientId}`,
      );

      for (const case_ of clientCases) {
        try {
          await store.updateCase(case_.id, contactData);
          console.log(`✅ Updated case ${case_.id} with contact data`);
        } catch (error) {
          console.error(`❌ Failed to update case ${case_.id}:`, error);
        }
      }

      // Notify listeners
      this.notifyListeners({
        clientId,
        contactData,
        source: "client",
      });
    } catch (error) {
      console.error("❌ ContactSync: Failed to update from client", error);
      throw error;
    } finally {
      this.isProcessingUpdate = false;
    }
  }

  // Update contact information from case page
  async updateFromCase(
    caseId: string,
    clientId: string,
    contactData: ContactData,
    store: any,
  ) {
    console.log("📝 ContactSync: Updating from case page", {
      caseId,
      clientId,
      contactData,
    });

    this.isProcessingUpdate = true;

    try {
      // Update the case record
      await store.updateCase(caseId, contactData);

      // Update the client record with the same contact info
      await store.updateClient(clientId, {
        email: contactData.clientEmail,
        phone: contactData.clientPhone,
        notes: contactData.clientNotes,
        // Map other fields as appropriate
      });

      // Find all other cases for this client and update them too
      const allCases = await store.getCases();
      const otherClientCases = allCases.filter(
        (case_: Case) => case_.clientId === clientId && case_.id !== caseId,
      );

      console.log(
        `🔍 Found ${otherClientCases.length} other cases to update for client ${clientId}`,
      );

      for (const case_ of otherClientCases) {
        try {
          await store.updateCase(case_.id, contactData);
          console.log(`✅ Updated case ${case_.id} with contact data`);
        } catch (error) {
          console.error(`❌ Failed to update case ${case_.id}:`, error);
        }
      }

      // Notify listeners
      this.notifyListeners({
        clientId,
        caseId,
        contactData,
        source: "case",
      });
    } catch (error) {
      console.error("❌ ContactSync: Failed to update from case", error);
      throw error;
    } finally {
      this.isProcessingUpdate = false;
    }
  }

  // Extract contact data from client object
  extractClientContactData(client: Partial<Client>): ContactData {
    return {
      clientEmail: client.email,
      clientPhone: client.phone,
      clientAddress: client.addressStreet
        ? `${client.addressStreet}, ${client.addressCity || ""} ${client.addressState || ""} ${client.addressZip || ""}`.trim()
        : undefined,
      clientDateOfBirth: client.dateOfBirth,
      clientNotes: client.notes,
      emergencyContact: client.emergencyContactName
        ? `${client.emergencyContactName} (${client.emergencyContactPhone || "No phone"}) - ${client.emergencyContactRelationship || "Unknown relationship"}`
        : undefined,
      preferredLanguage: "English", // Default, could be added to client schema
    };
  }

  // Extract contact data from case object
  extractCaseContactData(case_: Partial<Case>): ContactData {
    return {
      clientEmail: case_.clientEmail,
      clientPhone: case_.clientPhone,
      clientAddress: case_.clientAddress,
      clientDateOfBirth: case_.clientDateOfBirth,
      clientNotes: case_.clientNotes,
      emergencyContact: case_.emergencyContact,
      preferredLanguage: case_.preferredLanguage,
    };
  }

  // Initialize real-time listeners
  initializeRealtimeSync() {
    // Listen for collaboration updates
    collaborationService.subscribe("contact-change", (data: any) => {
      console.log("📡 ContactSync: Received real-time contact update", data);

      // Re-broadcast to local listeners (but skip processing to avoid loops)
      if (!this.isProcessingUpdate) {
        this.listeners.forEach((listener) => {
          try {
            listener(data);
          } catch (error) {
            console.error(
              "❌ Error in real-time contact sync listener:",
              error,
            );
          }
        });
      }
    });
  }
}

// Export singleton instance
export const contactSyncService = new ContactSyncService();

// Initialize real-time sync
contactSyncService.initializeRealtimeSync();
