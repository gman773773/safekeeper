import { useState, useEffect, useCallback } from "react";
import { useContactSync } from "./useContactSync";
import { Client, Case } from "../lib/dataStore";

// Safe wrapper for contact sync that prevents crashes
export function useSafeContactSync(
  clientId?: string,
  caseId?: string,
  onContactUpdate?: (contactData: any, source: "client" | "case") => void,
) {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Only enable contact sync when we have valid IDs
  useEffect(() => {
    const hasValidClientId = clientId && clientId !== "";
    const hasValidCaseId = caseId && caseId !== "";

    if (hasValidClientId || hasValidCaseId) {
      setIsReady(true);
      setError(null);
    } else {
      setIsReady(false);
    }
  }, [clientId, caseId]);

  // Wrapped contact update handler with error handling
  const safeOnContactUpdate = useCallback(
    (contactData: any, source: "client" | "case") => {
      try {
        onContactUpdate?.(contactData, source);
      } catch (error) {
        console.error("❌ Error in contact update handler:", error);
        setError(error instanceof Error ? error.message : String(error));
      }
    },
    [onContactUpdate],
  );

  // Use the actual contact sync hook only when ready
  const contactSync = useContactSync(
    isReady ? clientId : undefined,
    isReady ? caseId : undefined,
    isReady ? safeOnContactUpdate : undefined,
  );

  // Safe wrapper functions with error handling
  const safeUpdateContactFromClient = useCallback(
    async (clientData: Partial<Client>) => {
      if (!isReady) {
        console.warn("⚠️ Contact sync not ready, skipping client update");
        return;
      }

      try {
        await contactSync.updateContactFromClient(clientData);
      } catch (error) {
        console.error("❌ Safe contact sync - client update failed:", error);
        setError(error instanceof Error ? error.message : String(error));
        throw error;
      }
    },
    [isReady, contactSync],
  );

  const safeUpdateContactFromCase = useCallback(
    async (caseData: Partial<Case>) => {
      if (!isReady) {
        console.warn("⚠️ Contact sync not ready, skipping case update");
        return;
      }

      try {
        await contactSync.updateContactFromCase(caseData);
      } catch (error) {
        console.error("❌ Safe contact sync - case update failed:", error);
        setError(error instanceof Error ? error.message : String(error));
        throw error;
      }
    },
    [isReady, contactSync],
  );

  const safeGetCurrentContactData = useCallback(async () => {
    if (!isReady) {
      console.warn("⚠️ Contact sync not ready, cannot get contact data");
      return null;
    }

    try {
      return await contactSync.getCurrentContactData();
    } catch (error) {
      console.error("❌ Safe contact sync - get contact data failed:", error);
      setError(error instanceof Error ? error.message : String(error));
      return null;
    }
  }, [isReady, contactSync]);

  return {
    updateContactFromClient: safeUpdateContactFromClient,
    updateContactFromCase: safeUpdateContactFromCase,
    getCurrentContactData: safeGetCurrentContactData,
    isReady,
    error,
  };
}

// Safe versions of the specific hooks
export function useSafeClientContactSync(
  clientId: string,
  onContactUpdate?: (contactData: any) => void,
) {
  return useSafeContactSync(clientId, undefined, (contactData, source) => {
    if (source === "case") {
      onContactUpdate?.(contactData);
    }
  });
}

export function useSafeCaseContactSync(
  caseId: string,
  clientId: string,
  onContactUpdate?: (contactData: any) => void,
) {
  return useSafeContactSync(clientId, caseId, (contactData, source) => {
    if (source === "client") {
      onContactUpdate?.(contactData);
    }
  });
}
