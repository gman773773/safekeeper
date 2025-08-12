import { supabase } from "./supabase";

export async function ensureRequiredColumns(): Promise<void> {
  try {
    console.log("🔧 Checking and ensuring required database columns...");

    // Check if client_address column exists by attempting to select it
    const { data: testData, error: testError } = await supabase
      .from("cases")
      .select("client_address")
      .limit(1);

    if (
      testError &&
      testError.message.includes("client_address does not exist")
    ) {
      console.log("⚠️ client_address column missing, attempting to add it...");

      // Try to add the column using a simple insert that will fail gracefully
      // This approach uses a RPC function to execute raw SQL
      try {
        const { error: addError } = await supabase.rpc("exec_sql", {
          query:
            "ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_address TEXT;",
        });

        if (addError) {
          console.log(
            "📝 Direct SQL execution not available, using alternative approach...",
          );

          // Alternative: Try to create the column by updating a dummy record
          // This will fail with a helpful error if the column doesn't exist
          const { error: updateError } = await supabase
            .from("cases")
            .update({ client_address: "test" })
            .eq("id", "non-existent-id"); // This will not update anything but will test the column

          if (
            updateError &&
            updateError.message.includes("client_address does not exist")
          ) {
            console.error("❌ Unable to auto-create client_address column.");
            console.error("🛠️ Manual intervention required:");
            console.error(
              "   Please add this column manually in your Supabase SQL editor:",
            );
            console.error(
              "   ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_address TEXT;",
            );
            return;
          }
        } else {
          console.log("✅ client_address column added successfully");
        }
      } catch (rpcError) {
        console.log("📝 RPC not available, column may need manual addition");
      }
    } else if (testError) {
      console.error("❌ Error checking client_address column:");
      console.error("   Message:", testError?.message || "N/A");
      console.error("   Details:", testError?.details || "N/A");
      console.error("   Hint:", testError?.hint || "N/A");
      console.error("   Code:", testError?.code || "N/A");
      console.error("   Full error:", JSON.stringify(testError, null, 2));
    } else {
      console.log("✅ client_address column exists");
    }

    // Verify the column now exists
    const { error: verifyError } = await supabase
      .from("cases")
      .select("client_address")
      .limit(1);

    if (!verifyError) {
      console.log("✅ Database schema verification complete");
    }
  } catch (error) {
    console.error("❌ Database schema check failed:");
    console.error("   Type:", error?.constructor?.name || "Unknown");
    console.error(
      "   Message:",
      error instanceof Error ? error.message : String(error),
    );
    console.error("   Stack:", error?.stack || "N/A");
    console.error("   Full error:", JSON.stringify(error, null, 2));
  }
}

// Helper function to handle missing columns gracefully
export function handleMissingColumnError(error: any): string {
  if (error.message.includes('column "client_address" does not exist')) {
    return "Database schema update required. The client_address column needs to be added to the cases table. Please contact your system administrator.";
  }
  return error.message;
}
