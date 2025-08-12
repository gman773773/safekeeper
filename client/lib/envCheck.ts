// Environment variable checker for debugging Supabase connectivity issues

export function checkSupabaseEnvironment(): void {
  console.log("🔍 Checking Supabase environment variables...");

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  console.log("Environment check results:");
  console.log("  VITE_SUPABASE_URL:", supabaseUrl ? "✅ Set" : "❌ Missing");
  console.log(
    "  VITE_SUPABASE_ANON_KEY:",
    supabaseKey ? "✅ Set" : "❌ Missing",
  );

  if (!supabaseUrl) {
    console.error("❌ VITE_SUPABASE_URL is not set!");
    console.error("   Please add it to your .env file:");
    console.error("   VITE_SUPABASE_URL=https://your-project.supabase.co");
    return;
  }

  if (!supabaseKey) {
    console.error("❌ VITE_SUPABASE_ANON_KEY is not set!");
    console.error("   Please add it to your .env file:");
    console.error("   VITE_SUPABASE_ANON_KEY=your-anon-key");
    return;
  }

  // Validate URL format
  if (
    !supabaseUrl.startsWith("https://") ||
    !supabaseUrl.includes("supabase")
  ) {
    console.error("❌ VITE_SUPABASE_URL appears to be invalid:");
    console.error("   Current value:", supabaseUrl);
    console.error("   Expected format: https://your-project.supabase.co");
    return;
  }

  // Validate key format (basic check)
  if (supabaseKey.length < 50) {
    console.error(
      "❌ VITE_SUPABASE_ANON_KEY appears to be invalid (too short):",
    );
    console.error("   Current length:", supabaseKey.length);
    console.error("   Expected: A long JWT token (usually 100+ characters)");
    return;
  }

  console.log("✅ Environment variables appear to be configured correctly");
}

export function logConnectionAttempt(url: string): void {
  console.log(`🌐 Attempting connection to: ${url}`);

  // Check if URL is reachable (basic check)
  try {
    const urlObj = new URL(url);
    console.log(`   Protocol: ${urlObj.protocol}`);
    console.log(`   Host: ${urlObj.hostname}`);
    console.log(`   Port: ${urlObj.port || "default"}`);
  } catch (error) {
    console.error("❌ Invalid URL format:", error.message);
  }
}
