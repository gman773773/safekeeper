import { useEffect, useCallback } from "react";
import { contactSyncService } from "../lib/contactSyncService";
import { useStoreOrFallback } from "../lib/storeContext";
import { Client, Case } from "../lib/dataStore";

type ContactData = {
  clientEmail?: string;
  clientPhone?: string;
  clientAddress?: string;
  clientDateOfBirth?: string;
  clientNotes?: string;
  emergencyContact?: string;
  preferredLanguage?: string;
};

export function useContactSync(
  clientId?: string,
  caseId?: string,
  onContactUpdate?: (
    contactData: ContactData,
    source: "client" | "case",
  ) => void,
) {
  const { currentStore } = useStoreOrFallback();

  // Listen for contact changes
  useEffect(() => {
    // Don't initialize if we don't have required IDs
    if (!clientId && !caseId) return;
    if (clientId === "" && caseId === "") return;

    try {
      const unsubscribe = contactSyncService.subscribe((data) => {
        // Only respond to updates for our client/case
        if (clientId && clientId !== "" && data.clientId === clientId) {
          console.log(
            `📱 Client ${clientId}: Received contact update from ${data.source}`,
            data.contactData,
          );
          onContactUpdate?.(data.contactData, data.source);
        } else if (caseId && caseId !== "" && data.caseId === caseId) {
          console.log(
            `📱 Case ${caseId}: Received contact update from ${data.source}`,
            data.contactData,
          );
          onContactUpdate?.(data.contactData, data.source);
        }
      });

      return unsubscribe;
    } catch (error) {
      console.error("❌ Failed to initialize contact sync listener:", error);
      return () => {}; // Return empty cleanup function
    }
  }, [clientId, caseId, onContactUpdate]);

  // Update contact from client page
  const updateContactFromClient = useCallback(
    async (clientData: Partial<Client>) => {
      if (!clientId) {
        console.error("❌ Cannot update contact: No client ID provided");
        return;
      }

      try {
        const contactData =
          contactSyncService.extractClientContactData(clientData);
        console.log("🔄 Updating contact from client page:", contactData);

        await contactSyncService.updateFromClient(
          clientId,
          contactData,
          currentStore,
        );
        console.log("✅ Contact updated successfully from client page");
      } catch (error) {
        console.error("❌ Failed to update contact from client:", error);
        throw error;
      }
    },
    [clientId, currentStore],
  );

  // Update contact from case page
  const updateContactFromCase = useCallback(
    async (caseData: Partial<Case>) => {
      if (!caseId || !clientId) {
        console.error("❌ Cannot update contact: Missing case ID or client ID");
        return;
      }

      try {
        const contactData = contactSyncService.extractCaseContactData(caseData);
        console.log("🔄 Updating contact from case page:", contactData);

        await contactSyncService.updateFromCase(
          caseId,
          clientId,
          contactData,
          currentStore,
        );
        console.log("✅ Contact updated successfully from case page");
      } catch (error) {
        console.error("❌ Failed to update contact from case:", error);
        throw error;
      }
    },
    [caseId, clientId, currentStore],
  );

  // Get current contact data for display
  const getCurrentContactData = useCallback(async () => {
    if (!clientId) return null;

    try {
      const client = await currentStore.getClient(clientId);
      if (client) {
        return contactSyncService.extractClientContactData(client);
      }
      return null;
    } catch (error) {
      console.error("❌ Failed to get current contact data:", error);
      return null;
    }
  }, [clientId, currentStore]);

  return {
    updateContactFromClient,
    updateContactFromCase,
    getCurrentContactData,
  };
}

// Hook specifically for client pages
export function useClientContactSync(
  clientId: string,
  onContactUpdate?: (contactData: ContactData) => void,
) {
  return useContactSync(clientId, undefined, (contactData, source) => {
    // Only notify if the update came from a case (not from this client page)
    if (source === "case") {
      onContactUpdate?.(contactData);
    }
  });
}

// Hook specifically for case pages
export function useCaseContactSync(
  caseId: string,
  clientId: string,
  onContactUpdate?: (contactData: ContactData) => void,
) {
  return useContactSync(clientId, caseId, (contactData, source) => {
    // Only notify if the update came from the client page (not from this case page)
    if (source === "client") {
      onContactUpdate?.(contactData);
    }
  });
}
