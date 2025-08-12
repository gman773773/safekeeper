import React from "react";
import { useState, useEffect, useCallback } from "react";
import { useStoreOrFallback } from "@/lib/storeContext";
import { Case } from "@/lib/dataStore";

// Global event emitter for case updates
class CaseUpdateEmitter {
  private listeners: Map<string, Function[]> = new Map();

  subscribe(event: string, callback: Function): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  emit(event: string, data: any) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in case update callback for ${event}:`, error);
        }
      });
    }
  }
}

// Singleton instance
export const caseUpdateEmitter = new CaseUpdateEmitter();

// Hook for refreshing case data across components
export function useCaseRefresh() {
  const { currentStore } = useStoreOrFallback();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Force refresh function
  const refreshCases = useCallback(async () => {
    console.log("🔄 Force refreshing all cases...");
    setLoading(true);
    setError(null);

    try {
      const allCases = await currentStore.getCases();
      setCases(allCases || []);
      setLastUpdated(new Date());
      console.log("✅ Cases refreshed:", allCases?.length || 0, "cases loaded");

      // Emit update event for other components
      caseUpdateEmitter.emit("cases_refreshed", {
        cases: allCases,
        timestamp: new Date(),
      });
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to load cases";
      setError(errorMsg);
      console.error("❌ Error refreshing cases:", err);
    } finally {
      setLoading(false);
    }
  }, [currentStore]);

  // Initial load
  useEffect(() => {
    refreshCases();
  }, [refreshCases]);

  // Subscribe to case update events
  useEffect(() => {
    const unsubscribeUpdated = caseUpdateEmitter.subscribe(
      "case_updated",
      (data: any) => {
        console.log("📝 Case updated event received:", data.caseId);

        // Update the specific case in the array
        setCases((prevCases) =>
          prevCases.map((case_) =>
            case_.id === data.caseId
              ? { ...case_, ...data.updatedFields }
              : case_,
          ),
        );
        setLastUpdated(new Date());
      },
    );

    const unsubscribeCreated = caseUpdateEmitter.subscribe(
      "case_created",
      (data: any) => {
        console.log("✨ Case created event received:", data.case?.id);

        // Add new case to the array
        if (data.case) {
          setCases((prevCases) => [data.case, ...prevCases]);
          setLastUpdated(new Date());
        }
      },
    );

    const unsubscribeDeleted = caseUpdateEmitter.subscribe(
      "case_deleted",
      (data: any) => {
        console.log("🗑️ Case deleted event received:", data.caseId);

        // Remove case from the array
        setCases((prevCases) =>
          prevCases.filter((case_) => case_.id !== data.caseId),
        );
        setLastUpdated(new Date());
      },
    );

    const unsubscribeRefresh = caseUpdateEmitter.subscribe(
      "refresh_cases",
      () => {
        console.log("🔄 Manual refresh event received");
        refreshCases();
      },
    );

    return () => {
      unsubscribeUpdated();
      unsubscribeCreated();
      unsubscribeDeleted();
      unsubscribeRefresh();
    };
  }, [refreshCases]);

  // Function to manually trigger a refresh across all components
  const triggerGlobalRefresh = useCallback(() => {
    caseUpdateEmitter.emit("refresh_cases", {});
  }, []);

  // Function to emit case update event
  const notifyCaseUpdate = useCallback(
    (caseId: string, updatedFields: Partial<Case>) => {
      caseUpdateEmitter.emit("case_updated", {
        caseId,
        updatedFields,
        timestamp: new Date(),
      });
    },
    [],
  );

  // Function to emit case creation event
  const notifyCaseCreated = useCallback((newCase: Case) => {
    caseUpdateEmitter.emit("case_created", {
      case: newCase,
      timestamp: new Date(),
    });
  }, []);

  // Function to emit case deletion event
  const notifyCaseDeleted = useCallback((caseId: string) => {
    caseUpdateEmitter.emit("case_deleted", {
      caseId,
      timestamp: new Date(),
    });
  }, []);

  return {
    cases,
    loading,
    error,
    lastUpdated,
    refreshCases,
    triggerGlobalRefresh,
    notifyCaseUpdate,
    notifyCaseCreated,
    notifyCaseDeleted,
  };
}

// Enhanced hook for updating cases with automatic sync
export function useCaseUpdater() {
  const { currentStore } = useStoreOrFallback();
  const {
    notifyCaseUpdate,
    notifyCaseCreated,
    notifyCaseDeleted,
    triggerGlobalRefresh,
  } = useCaseRefresh();

  const updateCase = useCallback(
    async (caseId: string, updates: Partial<Case>) => {
      try {
        console.log("💾 Updating case:", caseId, updates);

        const updatedCase = await currentStore.updateCase(caseId, updates);

        if (updatedCase) {
          console.log("✅ Case updated successfully, broadcasting changes...");

          // Notify all components about the update
          notifyCaseUpdate(caseId, updates);

          // Also trigger a global refresh to ensure consistency
          setTimeout(() => {
            triggerGlobalRefresh();
          }, 500);

          return updatedCase;
        } else {
          throw new Error("Case update returned null");
        }
      } catch (error) {
        console.error("❌ Error updating case:", error);
        throw error;
      }
    },
    [currentStore, notifyCaseUpdate, triggerGlobalRefresh],
  );

  const createCase = useCallback(
    async (caseData: any) => {
      try {
        console.log("✨ Creating new case:", caseData);

        const newCase = await currentStore.addCase(caseData);

        if (newCase) {
          console.log("✅ Case created successfully, broadcasting changes...");

          // Notify all components about the new case
          notifyCaseCreated(newCase);

          return newCase;
        } else {
          throw new Error("Case creation returned null");
        }
      } catch (error) {
        console.error("❌ Error creating case:", error);
        throw error;
      }
    },
    [currentStore, notifyCaseCreated],
  );

  const deleteCase = useCallback(
    async (caseId: string) => {
      try {
        console.log("🗑️ Deleting case:", caseId);

        await currentStore.deleteCase(caseId);

        console.log("✅ Case deleted successfully, broadcasting changes...");

        // Notify all components about the deletion
        notifyCaseDeleted(caseId);
      } catch (error) {
        console.error("❌ Error deleting case:", error);
        throw error;
      }
    },
    [currentStore, notifyCaseDeleted],
  );

  return {
    updateCase,
    createCase,
    deleteCase,
  };
}

export default useCaseRefresh;
