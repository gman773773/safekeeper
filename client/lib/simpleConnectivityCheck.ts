// Simple connectivity check to help diagnose Supabase issues

export async function checkSupabaseConnectivity(): Promise<{
  success: boolean;
  message: string;
  details?: any;
}> {
  const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL ||
    "https://gltooeymlxotkkavrteq.supabase.co";
  const supabaseKey =
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdG9vZXltbHhvdGtrYXZydGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMzU1NDIsImV4cCI6MjA2OTkxMTU0Mn0.tGhw50Edq0NSiGZwDQnNWfj2XSRUlRxEira67b_rsWo";

  try {
    console.log("🔍 Testing Supabase connectivity...");
    console.log("   URL:", supabaseUrl);
    console.log("   Key:", supabaseKey ? "Present" : "Missing");

    // Test basic HTTP connectivity to Supabase
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: "HEAD",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
      signal: AbortSignal.timeout(5000),
    });

    if (response.ok) {
      return {
        success: true,
        message: "✅ Supabase connectivity successful",
      };
    } else {
      return {
        success: false,
        message: `❌ Supabase server error: ${response.status} ${response.statusText}`,
        details: {
          status: response.status,
          statusText: response.statusText,
          url: supabaseUrl,
        },
      };
    }
  } catch (error) {
    let message = "❌ Supabase connectivity failed";
    let details: any = { url: supabaseUrl };

    if (error instanceof Error) {
      if (error.message.includes("Failed to fetch")) {
        message = "❌ Network error - Cannot reach Supabase server";
        details.cause = "Network connectivity issue";
        details.solutions = [
          "Check your internet connection",
          "Verify Supabase project is active at https://app.supabase.com",
          "Check if firewall/proxy is blocking requests",
          "Try accessing " + supabaseUrl + " directly in browser",
        ];
      } else if (
        error.name === "AbortError" ||
        error.message.includes("timeout")
      ) {
        message = "❌ Request timeout - Supabase server not responding";
        details.cause = "Server timeout";
        details.solutions = [
          "Check Supabase project status",
          "Try again in a few moments",
          "Verify project isn't paused",
        ];
      } else {
        message = `❌ Connection error: ${error.message}`;
        details.error = error.message;
      }
    }

    return {
      success: false,
      message,
      details,
    };
  }
}

export function logConnectivityResult(result: {
  success: boolean;
  message: string;
  details?: any;
}) {
  console.log(result.message);

  if (!result.success && result.details) {
    console.log("📋 Details:", result.details);

    if (result.details.solutions) {
      console.log("🔧 Try these solutions:");
      result.details.solutions.forEach((solution: string, index: number) => {
        console.log(`   ${index + 1}. ${solution}`);
      });
    }
  }
}
