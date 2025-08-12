// Direct HTTP test to diagnose Supabase connectivity issues
export async function directSupabaseTest() {
  console.log("🔍 Running direct Supabase HTTP test...");

  const supabaseUrl = "https://gltooeymlxotkkavrteq.supabase.co";
  const apiKey =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdG9vZXltbHhvdGtrYXZydGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMzU1NDIsImV4cCI6MjA2OTkxMTU0Mn0.tGhw50Edq0NSiGZwDQnNWfj2XSRUlRxEira67b_rsWo";

  const tests = [
    {
      name: "Basic connectivity test",
      url: `${supabaseUrl}/rest/v1/`,
      method: "GET",
    },
    {
      name: "Cases table access test",
      url: `${supabaseUrl}/rest/v1/cases?select=id&limit=1`,
      method: "GET",
    },
    {
      name: "Documents table access test",
      url: `${supabaseUrl}/rest/v1/documents?select=id&limit=1`,
      method: "GET",
    },
  ];

  for (const test of tests) {
    console.log(`\n🧪 ${test.name}...`);
    console.log(`📡 URL: ${test.url}`);

    try {
      const startTime = Date.now();

      const response = await fetch(test.url, {
        method: test.method,
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
      });

      const endTime = Date.now();
      const duration = endTime - startTime;

      console.log(`⏱️ Response time: ${duration}ms`);
      console.log(`📊 Status: ${response.status} ${response.statusText}`);
      console.log(
        `📋 Headers:`,
        Object.fromEntries(response.headers.entries()),
      );

      if (response.ok) {
        try {
          const responseText = await response.text();
          console.log(
            `📄 Response body length: ${responseText.length} characters`,
          );

          if (responseText.length < 1000) {
            console.log(`📄 Response body:`, responseText);
          } else {
            console.log(
              `📄 Response body (first 200 chars):`,
              responseText.substring(0, 200) + "...",
            );
          }

          // Try to parse as JSON
          try {
            const jsonData = JSON.parse(responseText);
            console.log(`✅ ${test.name}: SUCCESS - Valid JSON response`);
            console.log(`📊 Data type:`, typeof jsonData);
            if (Array.isArray(jsonData)) {
              console.log(`📊 Array length:`, jsonData.length);
            }
          } catch (parseError) {
            console.log(
              `⚠️ ${test.name}: Response not JSON:`,
              parseError.message,
            );
          }
        } catch (textError) {
          console.error(`❌ Failed to read response text:`, textError);
        }
      } else {
        console.error(
          `❌ ${test.name}: HTTP ${response.status} - ${response.statusText}`,
        );

        try {
          const errorText = await response.text();
          console.error(`❌ Error response:`, errorText);
        } catch (errorReadError) {
          console.error(`❌ Could not read error response:`, errorReadError);
        }
      }
    } catch (fetchError) {
      console.error(`❌ ${test.name}: Fetch failed`, {
        message: fetchError.message,
        name: fetchError.name,
        stack: fetchError.stack?.split("\n").slice(0, 3).join("\n"),
      });

      // Check specific error types
      if (
        fetchError.name === "TypeError" &&
        fetchError.message.includes("Failed to fetch")
      ) {
        console.error(`🚨 This is a network connectivity issue!`);
        console.error(`🔍 Possible causes:`);
        console.error(`   - No internet connection`);
        console.error(`   - CORS policy blocking the request`);
        console.error(`   - Firewall/proxy blocking Supabase`);
        console.error(`   - DNS resolution failure`);
        console.error(`   - SSL certificate issues`);
      }
    }
  }

  console.log("\n🏁 Direct Supabase test completed");
}

// Test basic network connectivity
export async function testBasicConnectivity() {
  console.log("🌐 Testing basic network connectivity...");

  const testSites = [
    "https://httpbin.org/get",
    "https://jsonplaceholder.typicode.com/posts/1",
    "https://api.github.com/zen",
    "https://www.google.com/favicon.ico",
  ];

  for (const site of testSites) {
    try {
      console.log(`🔗 Testing: ${site}`);
      const response = await fetch(site, {
        method: "HEAD",
        cache: "no-cache",
      });
      console.log(`✅ ${site}: ${response.status} ${response.statusText}`);
    } catch (error) {
      console.error(`❌ ${site}: Failed`, error.message);
    }
  }
}
