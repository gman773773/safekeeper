export async function checkSupabaseAccessibility() {
  console.log("🔍 Checking basic Supabase accessibility...");

  // Check if we can reach the Supabase REST endpoint at all
  const supabaseUrl = "https://gltooeymlxotkkavrteq.supabase.co";

  try {
    console.log("📡 Testing basic HTTP connectivity to Supabase...");

    // Simple HEAD request to check if the server is reachable
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: "HEAD",
      headers: {
        apikey:
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdG9vZXltbHhvdGtrYXZydGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMzU1NDIsImV4cCI6MjA2OTkxMTU0Mn0.tGhw50Edq0NSiGZwDQnNWfj2XSRUlRxEira67b_rsWo",
      },
    });

    console.log("📊 Response status:", response.status);
    console.log(
      "📋 Response headers:",
      Object.fromEntries(response.headers.entries()),
    );

    if (response.ok) {
      console.log("✅ Basic Supabase connectivity: SUCCESS");
      return {
        success: true,
        status: response.status,
        message: "Supabase is reachable",
      };
    } else {
      console.log(
        "⚠️ Basic Supabase connectivity: Server responded with error",
      );
      return {
        success: false,
        status: response.status,
        message: `Server responded with status ${response.status}`,
      };
    }
  } catch (error) {
    console.error("❌ Basic Supabase connectivity: FAILED", {
      message: error instanceof Error ? error.message : String(error),
      name: error instanceof Error ? error.name : "Unknown",
      stack:
        error instanceof Error
          ? error.stack?.split("\n").slice(0, 3).join("\n")
          : "No stack",
    });

    return {
      success: false,
      message: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function checkInternetConnectivity() {
  console.log("🌐 Checking internet connectivity...");

  try {
    // Check multiple reliable endpoints
    const testUrls = [
      "https://www.google.com/favicon.ico",
      "https://httpbin.org/get",
      "https://jsonplaceholder.typicode.com/posts/1",
    ];

    const results = await Promise.allSettled(
      testUrls.map((url) =>
        fetch(url, {
          method: "HEAD",
          mode: "no-cors",
          cache: "no-cache",
        }),
      ),
    );

    const successful = results.filter((r) => r.status === "fulfilled").length;
    console.log(
      `📊 Internet connectivity: ${successful}/${testUrls.length} endpoints reachable`,
    );

    if (successful > 0) {
      console.log("✅ Internet connectivity: OK");
      return {
        success: true,
        message: `${successful}/${testUrls.length} test endpoints reachable`,
      };
    } else {
      console.log("❌ Internet connectivity: FAILED");
      return { success: false, message: "No test endpoints reachable" };
    }
  } catch (error) {
    console.error("❌ Internet connectivity check failed:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : String(error),
    };
  }
}
