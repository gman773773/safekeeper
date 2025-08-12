import { supabase } from "./supabase";

export class DatabaseMigrations {
  // Check if contacts column exists
  static async checkContactsColumnExists(): Promise<boolean> {
    try {
      // Try to select the contacts column to see if it exists
      const { data, error } = await supabase
        .from("cases")
        .select("contacts")
        .limit(1);

      if (error) {
        // If error mentions column doesn't exist, return false
        if (
          error.message.includes("column") &&
          error.message.includes("does not exist")
        ) {
          console.log("📋 Contacts column does not exist in cases table");
          return false;
        }
        console.warn("⚠️ Error checking contacts column:", error);
        return false;
      }

      console.log("✅ Contacts column exists in cases table");
      return true;
    } catch (error) {
      console.warn("❌ Failed to check contacts column:", error);
      return false;
    }
  }

  // Attempt to add contacts column (this might fail due to permissions)
  static async addContactsColumn(): Promise<boolean> {
    try {
      console.log("🔧 Attempting to add contacts column to cases table...");

      // This might not work with anon key, but worth trying
      const { error } = await supabase.rpc("exec", {
        query: "ALTER TABLE cases ADD COLUMN IF NOT EXISTS contacts TEXT;",
      });

      if (error) {
        console.warn(
          "⚠️ Could not add contacts column via RPC:",
          error.message,
        );
        return false;
      }

      console.log("✅ Successfully added contacts column");
      return true;
    } catch (error) {
      console.warn("❌ Exception adding contacts column:", error);
      return false;
    }
  }

  // Initialize contacts support
  static async initializeContactsSupport(): Promise<"database" | "fallback"> {
    const hasColumn = await this.checkContactsColumnExists();

    if (hasColumn) {
      console.log("✅ Database contacts support available");
      return "database";
    }

    // Try to add the column
    const added = await this.addContactsColumn();
    if (added) {
      console.log("✅ Database contacts support enabled");
      return "database";
    }

    console.log("⚠️ Using fallback contacts storage");
    return "fallback";
  }
}
