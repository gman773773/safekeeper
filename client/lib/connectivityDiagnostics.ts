// Simple connectivity diagnostics for debugging Supabase issues

export function logSupabaseConfig() {
  const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL ||
    "https://gltooeymlxotkkavrteq.supabase.co";
  const hasCustomUrl = !!import.meta.env.VITE_SUPABASE_URL;
  const hasCustomKey = !!import.meta.env.VITE_SUPABASE_ANON_KEY;

  console.log("🔧 Supabase Configuration Check:");
  console.log("   URL:", supabaseUrl);
  console.log(
    "   Custom URL set:",
    hasCustomUrl ? "✅ Yes" : "❌ No (using fallback)",
  );
  console.log(
    "   Custom Key set:",
    hasCustomKey ? "✅ Yes" : "❌ No (using fallback)",
  );

  // Test if URL looks valid
  try {
    const url = new URL(supabaseUrl);
    console.log("   URL Format:", "��� Valid");
    console.log("   Host:", url.hostname);
  } catch (e) {
    console.log("   URL Format:", "❌ Invalid");
  }
}

export async function testBasicConnectivity(url: string): Promise<boolean> {
  try {
    console.log("🌐 Testing basic connectivity to:", url);

    const response = await fetch(url + "/rest/v1/", {
      method: "HEAD",
      headers: {
        apikey:
          import.meta.env.VITE_SUPABASE_ANON_KEY ||
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdG9vZXltbHhvdGtrYXZydGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMzU1NDIsImV4cCI6MjA2OTkxMTU0Mn0.tGhw50Edq0NSiGZwDQnNWfj2XSRUlRxEira67b_rsWo",
      },
      signal: AbortSignal.timeout(5000),
    });

    console.log("   Status:", response.status);
    console.log("   Status Text:", response.statusText);
    console.log("   Connectivity:", response.ok ? "✅ Success" : "❌ Failed");

    return response.ok;
  } catch (error) {
    console.log("   Connectivity:", "❌ Failed");
    console.log("   Error:", error.message);
    return false;
  }
}

export function runDiagnostics() {
  console.log("🔍 Running Supabase connectivity diagnostics...");
  logSupabaseConfig();

  const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL ||
    "https://gltooeymlxotkkavrteq.supabase.co";
  testBasicConnectivity(supabaseUrl);
}
