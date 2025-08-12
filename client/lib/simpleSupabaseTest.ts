import { supabase } from "./supabase";

export async function simpleSupabaseTest() {
  console.log("🔬 Running simple Supabase test...");

  try {
    console.log("📡 Testing basic query...");

    // Simple test query
    const { data, error, count } = await supabase
      .from("cases")
      .select("id, case_title")
      .limit(1);

    if (error) {
      console.error("❌ Simple test failed:", {
        message: error.message,
        code: error.code || "No code",
        details: error.details || "No details",
        hint: error.hint || "No hint",
      });
      return { success: false, error: error.message };
    }

    console.log("✅ Simple test passed. Results:", {
      dataLength: data?.length || 0,
      sampleData: data?.[0] || "No data",
      count: count,
    });

    return {
      success: true,
      message: "Simple Supabase test passed",
      dataCount: data?.length || 0,
    };
  } catch (exception) {
    console.error("❌ Simple test exception:", {
      message:
        exception instanceof Error ? exception.message : String(exception),
      name: exception instanceof Error ? exception.name : "Unknown",
      stack:
        exception instanceof Error
          ? exception.stack?.split("\n").slice(0, 3).join("\n")
          : "No stack",
    });

    return {
      success: false,
      error: exception instanceof Error ? exception.message : String(exception),
    };
  }
}

// Test with different timeout settings
export async function testWithTimeout() {
  console.log("⏱️ Testing with timeout...");

  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error("Test timeout after 5 seconds")), 5000);
  });

  const queryPromise = supabase.from("cases").select("id").limit(1);

  try {
    const result = await Promise.race([queryPromise, timeoutPromise]);
    console.log("✅ Timeout test passed");
    return { success: true, result };
  } catch (error) {
    console.error("❌ Timeout test failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
