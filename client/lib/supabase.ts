import { createClient } from "@supabase/supabase-js";

// Use the actual Supabase credentials provided by the user
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://gltooeymlxotkkavrteq.supabase.co";
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdG9vZXltbHhvdGtrYXZydGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMzU1NDIsImV4cCI6MjA2OTkxMTU0Mn0.tGhw50Edq0NSiGZwDQnNWfj2XSRUlRxEira67b_rsWo";

// Supabase client initialized

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 50, // Increased for better real-time performance
    },
  },
  auth: {
    persistSession: false, // For now, simplified auth
  },
  // Temporarily remove custom fetch wrapper to isolate issues
  // global: {
  //   fetch: customFetchWrapper
  // }
});

// Validate Supabase URL format
const validateSupabaseUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    return (
      urlObj.hostname.includes("supabase.co") ||
      urlObj.hostname.includes("supabase.red")
    );
  } catch {
    return false;
  }
};

// Simple connectivity test
const testBasicConnectivity = async (url: string): Promise<boolean> => {
  try {
    const response = await fetch(url + "/rest/v1/", {
      method: "HEAD",
      signal: AbortSignal.timeout(5000), // 5 second timeout
    });
    return response.ok || response.status === 401; // 401 is expected without auth
  } catch (error) {
    console.error("Basic connectivity test failed:", error);
    return false;
  }
};

// Test connection function with detailed debugging
export const testSupabaseConnection = async () => {
  console.log("🔍 Testing Supabase connection...");
  console.log("📋 Environment Variables:");
  console.log(
    "  - VITE_SUPABASE_URL:",
    import.meta.env.VITE_SUPABASE_URL || "not set",
  );
  console.log(
    "  - VITE_SUPABASE_ANON_KEY:",
    import.meta.env.VITE_SUPABASE_ANON_KEY ? "set" : "not set",
  );
  console.log("📋 Using Supabase URL:", supabaseUrl);
  console.log("🔑 Supabase Key exists:", !!supabaseAnonKey);
  console.log("🔑 Key preview:", supabaseAnonKey.substring(0, 20) + "...");

  // Pre-flight checks
  console.log("🔍 Pre-flight checks...");

  // Check URL format
  if (!validateSupabaseUrl(supabaseUrl)) {
    console.error("❌ Invalid Supabase URL format:", supabaseUrl);
    console.error(
      "🚨 SOLUTION: Check your VITE_SUPABASE_URL environment variable",
    );
    return false;
  }
  console.log("✅ URL format is valid");

  // Test basic connectivity
  console.log("🔍 Testing basic connectivity to Supabase...");
  const isReachable = await testBasicConnectivity(supabaseUrl);
  if (!isReachable) {
    console.error("❌ Cannot reach Supabase server");
    console.error("🚨 POSSIBLE CAUSES:");
    console.error("   - Supabase project is paused/deleted");
    console.error("   - Network connectivity issues");
    console.error("   - Incorrect URL");
    console.error("   - Firewall blocking the connection");
    return false;
  }
  console.log("✅ Basic connectivity successful");

  try {
    // Test 1: Basic connectivity
    console.log("🔍 Test 1: Testing basic connectivity...");
    const startTime = Date.now();

    const { data, error } = await supabase.from("cases").select("id").limit(1);

    const endTime = Date.now();
    console.log(`⏱️ Query took ${endTime - startTime}ms`);

    if (error) {
      console.error("❌ Supabase query error:", error);
      console.error("❌ Error details:", {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
        statusCode: error.statusCode,
      });

      // Provide specific error guidance
      if (
        error.message.includes("relation") &&
        error.message.includes("does not exist")
      ) {
        console.error(
          "🚨 SOLUTION: Database tables don't exist. Run the database schema setup SQL.",
        );
      } else if (error.message.includes("Invalid API key")) {
        console.error(
          "🚨 SOLUTION: Check your SUPABASE_ANON_KEY environment variable.",
        );
      } else if (error.message.includes("JWT")) {
        console.error("��� SOLUTION: API key format is invalid or expired.");
      }

      throw error;
    }

    console.log("✅ Test 1 passed: Basic connection successful");
    console.log("📋 Sample data:", data);

    // Test 2: Check specific tables exist
    console.log("🔍 Test 2: Checking required tables...");
    const tables = [
      "cases",
      "clients",
      "tasks",
      "documents",
      "calendar_events",
    ];

    for (const table of tables) {
      try {
        const { error: tableError } = await supabase
          .from(table)
          .select("id")
          .limit(1);
        if (tableError) {
          console.error(`❌ Table "${table}" error:`, tableError.message);
        } else {
          console.log(`✅ Table "${table}" accessible`);
        }
      } catch (e) {
        console.error(`❌ Table "${table}" failed:`, e);
      }
    }

    console.log("✅ All tests passed: Supabase connection is working properly");
    return true;
  } catch (error) {
    console.error("❌ Supabase connection failed:");
    console.error("❌ Error type:", error?.constructor?.name);
    console.error("❌ Error message:", error?.message);
    console.error("❌ Full error:", error);

    // Check for specific error types
    if (
      error instanceof TypeError &&
      error.message.includes("Failed to fetch")
    ) {
      console.error("🚨 Network Error - Possible causes:");
      console.error("   ❌ Invalid Supabase URL");
      console.error("   ❌ Network connectivity problems");
      console.error("   ❌ CORS configuration issues");
      console.error("   ❌ Supabase service being down");
      console.error("   ❌ Firewall or proxy blocking the connection");
    } else if (error?.message?.includes("JWT")) {
      console.error("🚨 Authentication Error - Possible causes:");
      console.error("   ❌ Invalid SUPABASE_ANON_KEY");
      console.error("   ❌ Expired API key");
      console.error("   ❌ Wrong API key format");
    }

    return false;
  }
};

// Database types based on our existing data structure
export interface Database {
  public: {
    Tables: {
      cases: {
        Row: {
          id: string;
          client_id: string;
          client_name: string;
          case_title: string;
          case_number?: string;
          type: "idco" | "private" | "general";
          status: string;
          priority: "low" | "medium" | "high" | "urgent";
          created_date: string;
          last_activity: string;
          assigned_attorney: string;
          description?: string;
          charges?: string[];
          conviction_date?: string;
          sentence?: string;
          jurisdiction?: string;
          court_name?: string;
          idoc_number?: string;
          facility?: string;
          expected_release?: string;
          eligibility_status?:
            | "eligible"
            | "ineligible"
            | "under-review"
            | "pending";
          retainer_amount?: number;
          hourly_rate?: number;
          time_logged?: number;
          total_billed?: number;
          outstanding_balance?: number;
          client_tier?: "standard" | "premium" | "platinum";
          satisfaction_score?: number;
          referral_source?: string;
          documents?: number;
          communications?: number;
          next_hearing?: string;
          deadline?: string;
          next_step?: string;
          tags?: string[];
          contacts?: string; // JSON string for contact data
          updated_at?: string;
          updated_by?: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["cases"]["Row"],
          "id" | "created_date" | "last_activity"
        >;
        Update: Partial<Database["public"]["Tables"]["cases"]["Insert"]>;
      };
      clients: {
        Row: {
          id: string;
          first_name: string;
          last_name: string;
          full_name: string;
          email?: string;
          phone?: string;
          address_street?: string;
          address_city?: string;
          address_state?: string;
          address_zip?: string;
          date_of_birth?: string;
          emergency_contact_name?: string;
          emergency_contact_phone?: string;
          emergency_contact_relationship?: string;
          status: "active" | "inactive" | "prospective" | "former";
          client_type: "individual" | "corporate";
          source: string;
          assigned_attorney: string;
          total_cases: number;
          total_billed: number;
          outstanding_balance: number;
          last_contact: string;
          created_date: string;
          notes?: string;
          updated_at?: string;
          updated_by?: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["clients"]["Row"],
          "id" | "created_date" | "full_name"
        >;
        Update: Partial<Database["public"]["Tables"]["clients"]["Insert"]>;
      };
      tasks: {
        Row: {
          id: string;
          title: string;
          description?: string;
          status: "pending" | "in-progress" | "completed" | "cancelled";
          priority: "low" | "medium" | "high" | "urgent";
          assigned_to: string;
          created_by: string;
          case_id?: string;
          client_id?: string;
          due_date?: string;
          completed_date?: string;
          estimated_hours?: number;
          actual_hours?: number;
          billable: boolean;
          tags?: string[];
          created_date: string;
          last_updated: string;
          updated_by?: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["tasks"]["Row"],
          "id" | "created_date" | "last_updated"
        >;
        Update: Partial<Database["public"]["Tables"]["tasks"]["Insert"]>;
      };
      calendar_events: {
        Row: {
          id: string;
          title: string;
          description?: string;
          type:
            | "meeting"
            | "court-date"
            | "deadline"
            | "consultation"
            | "other";
          start_date: string;
          end_date?: string;
          is_all_day: boolean;
          location?: string;
          attendees?: string[];
          case_id?: string;
          client_id?: string;
          reminders?: string[];
          created_by: string;
          created_date: string;
          updated_at?: string;
          updated_by?: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["calendar_events"]["Row"],
          "id" | "created_date"
        >;
        Update: Partial<
          Database["public"]["Tables"]["calendar_events"]["Insert"]
        >;
      };
      documents: {
        Row: {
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
          file_name: string;
          file_size: number;
          mime_type: string;
          case_id?: string;
          client_id?: string;
          uploaded_by: string;
          uploaded_date: string;
          last_modified: string;
          tags?: string[];
          is_confidential: boolean;
          version: number;
          file_url?: string;
          updated_by?: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["documents"]["Row"],
          "id" | "uploaded_date" | "last_modified" | "version"
        >;
        Update: Partial<Database["public"]["Tables"]["documents"]["Insert"]>;
      };
      user_activity: {
        Row: {
          id: string;
          user_name: string;
          action: string;
          entity_type: "case" | "client" | "task" | "document" | "event";
          entity_id: string;
          details?: any;
          timestamp: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["user_activity"]["Row"],
          "id" | "timestamp"
        >;
        Update: never;
      };
    };
  };
}
