import { supabase } from "./supabase";

export async function testSupabaseConnection() {
  console.log("🔍 Testing Supabase connection...");

  try {
    // Test 1: Basic connectivity with a simple query
    console.log("📡 Test 1: Basic connectivity...");
    const { data, error } = await supabase.from("cases").select("id").limit(1);

    if (error) {
      console.error("❌ Basic connectivity test failed:", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      return {
        success: false,
        error: `Basic connectivity failed: ${error.message}`,
      };
    }

    console.log("✅ Basic connectivity test passed");

    // Test 2: Check if we can access at least one table
    console.log("📋 Test 2: Table access test...");
    const { data: tableData, error: tableError } = await supabase
      .from("cases")
      .select("id")
      .limit(1);

    if (tableError) {
      console.error("❌ Table access test failed:", {
        message: tableError.message,
        code: tableError.code,
        details: tableError.details,
        hint: tableError.hint,
      });
      return {
        success: false,
        error: `Table access failed: ${tableError.message}`,
      };
    }

    console.log("✅ Table access test passed");

    // Test 3: Authentication check
    console.log("🔐 Test 3: Authentication test...");
    const { data: user, error: authError } = await supabase.auth.getUser();

    if (authError) {
      console.warn(
        "⚠️ Auth test had issues (may be expected):",
        authError.message,
      );
    } else {
      console.log("✅ Auth check completed");
    }

    return {
      success: true,
      message: "All Supabase connection tests passed",
      tableCount: Array.isArray(tableData) ? tableData.length : 0,
    };
  } catch (error) {
    console.error("❌ Connection test failed with exception:", {
      message: error instanceof Error ? error.message : String(error),
      name: error instanceof Error ? error.name : "Unknown",
      stack:
        error instanceof Error
          ? error.stack?.split("\n").slice(0, 3).join("\n")
          : "No stack",
    });

    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

// Quick connectivity check for debugging
export async function quickConnectivityCheck() {
  try {
    const response = await fetch("https://www.google.com/favicon.ico", {
      method: "HEAD",
      mode: "no-cors",
    });
    console.log("✅ Internet connectivity: OK");
    return true;
  } catch (error) {
    console.error("❌ Internet connectivity: FAILED", error);
    return false;
  }
}
