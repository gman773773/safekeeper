import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { dataStore } from "./dataStore";
import { supabaseStore } from "./supabaseStore";
import { supabase } from "./supabase";
import { collaborationService } from "./collaborationService";

type ConnectionStatus = "connecting" | "connected" | "failed" | "local";

type StoreContextType = {
  isSupabaseMode: boolean;
  currentStore: typeof dataStore | typeof supabaseStore;
  toggleMode: () => void;
  setSupabaseMode: (enabled: boolean) => void;
  connectionStatus: ConnectionStatus;
  collaborationEnabled: boolean;
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  // Start with Global/Supabase mode by default for worldwide collaboration
  const [isSupabaseMode, setIsSupabaseModeState] = useState(true);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("connecting");
  const [isInitialized, setIsInitialized] = useState(false);
  const [collaborationEnabled, setCollaborationEnabled] = useState(false);

  // Ensure stores are available before proceeding
  if (!dataStore) {
    console.error("DataStore not available");
    throw new Error("DataStore not available");
  }
  if (!supabaseStore) {
    console.error("SupabaseStore not available");
    throw new Error("SupabaseStore not available");
  }

  useEffect(() => {
    let isMounted = true;

    const testConnection = async () => {
      if (!isMounted) return;

      try {
        console.log(
          "🔄 Testing Supabase connection for global collaboration...",
        );
        setConnectionStatus("connecting");

        // Try to perform a simple query to test connection
        // Try a direct connection test first
        console.log(
          "🔄 Testing Supabase connection with current credentials...",
        );
        const { error: connectionError } = await supabase
          .from("cases")
          .select("count", { count: "exact", head: true });

        if (connectionError) {
          console.error("Direct connection failed:");
          console.error("Error details:", {
            message: connectionError.message,
            details: connectionError.details,
            hint: connectionError.hint,
            code: connectionError.code,
          });
          console.error("Full error object:", {
            message: connectionError.message,
            details: connectionError.details,
            hint: connectionError.hint,
            code: connectionError.code,
            stack: connectionError.stack,
          });

          // Determine the specific error type and provide actionable solutions
          if (connectionError.message?.includes("Failed to fetch")) {
            console.error("🚨 NETWORK CONNECTIVITY ERROR");
            console.error(
              "This is a 'Failed to fetch' error. Possible causes:",
            );
            console.error("   1. ❌ Supabase project is paused or deleted");
            console.error(
              "   2. ❌ Invalid Supabase URL in environment variables",
            );
            console.error("   3. ❌ Network/firewall blocking the connection");
            console.error("   4. ❌ CORS configuration issues");
            console.error("");
            console.error("🔧 SOLUTIONS TO TRY:");
            console.error(
              "   1. Check if your Supabase project is active at https://app.supabase.com",
            );
            console.error(
              "   2. Verify your VITE_SUPABASE_URL environment variable",
            );
            console.error(
              "   3. Try accessing your Supabase URL directly in browser",
            );

            // Fall back to local mode with helpful message
            console.warn(
              "🔄 Falling back to local storage mode due to connectivity issues",
            );
            setConnectionStatus("failed");
            setIsSupabaseMode(false);
            return;
          } else if (
            connectionError.message?.includes("relation") &&
            connectionError.message?.includes("does not exist")
          ) {
            throw new Error(
              "Supabase tables do not exist. Please create the required database tables using the setup SQL.",
            );
          } else if (connectionError.message?.includes("Invalid API key")) {
            throw new Error(
              "Invalid Supabase API key. Please check your VITE_SUPABASE_ANON_KEY environment variable.",
            );
          } else if (connectionError.message?.includes("JWT")) {
            throw new Error(
              "Authentication error: Invalid or expired JWT token. Please check your Supabase API key format.",
            );
          } else {
            console.error("🚨 UNKNOWN SUPABASE ERROR");
            console.error("Error:", connectionError.message || "Unknown error");
            console.error("🔄 Falling back to local storage mode");
            setConnectionStatus("failed");
            setIsSupabaseMode(false);
            return;
          }
        }

        console.log(
          "✅ Basic Supabase connection successful, testing store methods...",
        );

        // Now test the store methods
        try {
          await supabaseStore.getCases();
          console.log("✅ Store methods working correctly");
        } catch (storeError) {
          console.error("Store method failed:", storeError);
          throw storeError;
        }

        if (!isMounted) return;

        setConnectionStatus("connected");
        setIsInitialized(true);

        // Note: Collaboration will be initialized by AuthenticatedApp when user logs in
        setCollaborationEnabled(true);
        console.log("🤝 Ready for real-time collaboration!");

        console.log(
          "✅ Global collaboration ACTIVE - Anyone worldwide can edit this data live!",
        );
      } catch (error) {
        if (!isMounted) return;

        const errorMsg =
          typeof error === "object"
            ? error.message || JSON.stringify(error)
            : String(error);

        // Provide specific guidance based on error type
        if (
          errorMsg.includes("Failed to fetch") ||
          errorMsg.includes("TypeError")
        ) {
          console.warn(
            "⚠️ Network connectivity issue - check internet connection and Supabase status:",
            errorMsg,
          );
        } else if (errorMsg.includes("Invalid API key")) {
          console.warn(
            "⚠️ Authentication issue - check Supabase API key:",
            errorMsg,
          );
        } else if (
          errorMsg.includes("relation") &&
          errorMsg.includes("does not exist")
        ) {
          console.warn(
            "⚠️ Database tables missing - run table creation SQL:",
            errorMsg,
          );
        } else {
          console.warn(
            "⚠️ Global collaboration failed, falling back to local mode:",
            errorMsg,
          );
        }

        setConnectionStatus("failed");
        setIsSupabaseModeState(false);
        setIsInitialized(true);
      }
    };

    if (isSupabaseMode) {
      testConnection();
    } else {
      setConnectionStatus("local");
      setIsInitialized(true);
    }

    return () => {
      isMounted = false;
    };
  }, [isSupabaseMode]);

  const currentStore = isSupabaseMode ? supabaseStore : dataStore;

  // Ensure currentStore is valid
  if (!currentStore) {
    console.error("CurrentStore is null/undefined", {
      isSupabaseMode,
      hasDataStore: !!dataStore,
      hasSupabaseStore: !!supabaseStore,
    });
    throw new Error("CurrentStore is not available");
  }

  const toggleMode = () => {
    const newMode = !isSupabaseMode;
    setIsSupabaseModeState(newMode);
    setIsInitialized(false);

    console.log(
      `🔄 Switching to ${newMode ? "Global (Supabase)" : "Local"} mode...`,
    );

    if (newMode) {
      setConnectionStatus("connecting");
    } else {
      setConnectionStatus("local");
      setIsInitialized(true);
    }
  };

  const setSupabaseMode = (enabled: boolean) => {
    setIsSupabaseModeState(enabled);
    setIsInitialized(false);

    if (enabled) {
      setConnectionStatus("connecting");
    } else {
      setConnectionStatus("local");
      setIsInitialized(true);
    }
  };

  const value: StoreContextType = {
    isSupabaseMode,
    currentStore,
    toggleMode,
    setSupabaseMode,
    connectionStatus,
    collaborationEnabled,
  };

  // Validate the value object before providing it
  if (!value.currentStore) {
    console.error("Value.currentStore is invalid:", value);
    throw new Error("Store context value is invalid");
  }

  // Always render children, even during initialization
  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextType {
  const context = useContext(StoreContext);
  if (context === undefined) {
    // Better error message for debugging
    const errorMessage =
      "useStore must be used within a StoreProvider. " +
      "Make sure your component is wrapped with <StoreProvider>. " +
      "Check your App.tsx file structure.";

    console.error("Store Context Error:", errorMessage);
    console.error("Context value:", context);
    console.error("StoreContext:", StoreContext);

    const error = new Error(errorMessage);
    throw error;
  }
  return context;
}

export function useDataStore() {
  const { currentStore } = useStore();
  return currentStore;
}

// Safe hook that won't crash if store isn't available (for fallback scenarios)
export function useStoreOrFallback(): StoreContextType {
  try {
    const context = useContext(StoreContext);
    if (context === undefined) {
      console.warn("StoreContext not available, using local fallback");
      throw new Error("StoreContext not available");
    }
    return context;
  } catch (error) {
    console.warn(
      "Store not available, using local fallback:",
      error?.message || "Unknown error",
    );

    // Return safe fallback values
    return {
      isSupabaseMode: false,
      currentStore: dataStore,
      toggleMode: () => {
        console.warn("Store not available - toggle ignored");
      },
      setSupabaseMode: () => {
        console.warn("Store not available - setSupabaseMode ignored");
      },
      connectionStatus: "local",
      collaborationEnabled: false,
    };
  }
}

// Debug function to check if store is properly initialized
export function debugStoreContext() {
  try {
    const context = useContext(StoreContext);
    console.log("Store Context Debug:", {
      hasContext: !!context,
      isSupabaseMode: context?.isSupabaseMode,
      connectionStatus: context?.connectionStatus,
      currentStore: context?.currentStore?.constructor?.name,
    });
    return context;
  } catch (error) {
    console.error("Store Context Debug Error:", error);
    return null;
  }
}
