import { supabase } from "./supabase";

export async function ensureClientAddressColumn(): Promise<boolean> {
  try {
    console.log(
      "🔍 Checking if client_address column exists in cases table...",
    );

    // Try to select the column to see if it exists
    const { data, error } = await supabase
      .from("cases")
      .select("client_address")
      .limit(1);

    if (error) {
      // Get error message safely
      const errorMessage =
        error?.message || error?.toString() || "Unknown error";

      if (errorMessage.includes("client_address does not exist")) {
        console.log(
          "❌ client_address column does not exist in the cases table",
        );
        console.log(
          "🔧 To fix this, please run the following SQL in your Supabase SQL editor:",
        );
        console.log(
          "   ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_address TEXT;",
        );
        console.log("📄 Or use the SQL script: add-client-address-column.sql");
        return false;
      } else {
        // Check if this is a connectivity issue
        if (errorMessage.includes("Failed to fetch")) {
          console.error(
            "❌ Cannot check client_address column due to connectivity issues",
          );
          console.error(
            "🔄 Assuming column doesn't exist to allow app to continue",
          );
          return false;
        }

        // Enhanced error logging
        console.error("❌ Error checking client_address column:");
        console.error("   Message:", errorMessage);
        console.error("   Details:", error?.details || "N/A");
        console.error("   Hint:", error?.hint || "N/A");
        console.error("   Code:", error?.code || "N/A");
        console.error("   Full error:", JSON.stringify(error, null, 2));
        return false;
      }
    }

    console.log("✅ client_address column exists");
    return true;
  } catch (error) {
    console.error("❌ Exception checking client_address column:");
    console.error("   Type:", error?.constructor?.name || "Unknown");
    console.error(
      "   Message:",
      error instanceof Error ? error.message : String(error),
    );
    console.error("   Stack:", error?.stack || "N/A");
    console.error("   Full error:", JSON.stringify(error, null, 2));
    return false;
  }
}

// Function to test if we can update a case with client address
export async function testClientAddressUpdate(
  caseId: string,
  address: string,
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("cases")
      .update({ client_address: address })
      .eq("id", caseId);

    if (error) {
      console.error("❌ Cannot update client_address:");
      console.error("   Message:", error?.message || "N/A");
      console.error("   Details:", error?.details || "N/A");
      console.error("   Hint:", error?.hint || "N/A");
      console.error("   Code:", error?.code || "N/A");
      console.error("   Full error:", JSON.stringify(error, null, 2));
      return false;
    }

    console.log("✅ client_address update test successful");
    return true;
  } catch (error) {
    console.error("❌ Exception testing client_address update:");
    console.error("   Type:", error?.constructor?.name || "Unknown");
    console.error(
      "   Message:",
      error instanceof Error ? error.message : String(error),
    );
    console.error("   Stack:", error?.stack || "N/A");
    console.error("   Full error:", JSON.stringify(error, null, 2));
    return false;
  }
}
