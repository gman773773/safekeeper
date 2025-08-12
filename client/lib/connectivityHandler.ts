import { checkSupabaseConnectivity } from "./simpleConnectivityCheck";

class ConnectivityHandler {
  private isOnline = true;
  private consecutiveFailures = 0;
  private maxRetries = 3;
  private retryDelay = 1000; // Start with 1 second
  private listeners: Array<(isOnline: boolean) => void> = [];

  constructor() {
    // Listen for browser online/offline events
    window.addEventListener("online", () => {
      console.log("🌐 Browser is back online");
      this.isOnline = true;
      this.consecutiveFailures = 0;
      this.notifyListeners(true);
    });

    window.addEventListener("offline", () => {
      console.log("📵 Browser is offline");
      this.isOnline = false;
      this.notifyListeners(false);
    });

    // Check initial connectivity
    this.checkConnectivity();
  }

  private notifyListeners(isOnline: boolean) {
    this.listeners.forEach((listener) => {
      try {
        listener(isOnline);
      } catch (error) {
        console.error("Error in connectivity listener:", error);
      }
    });
  }

  // Subscribe to connectivity changes
  subscribe(listener: (isOnline: boolean) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  // Check Supabase connectivity
  private async checkConnectivity() {
    try {
      const result = await checkSupabaseConnectivity();
      this.isOnline = result.success;
      if (result.success) {
        this.consecutiveFailures = 0;
      } else {
        this.consecutiveFailures++;
      }
      this.notifyListeners(this.isOnline);
    } catch (error) {
      this.consecutiveFailures++;
      this.isOnline = false;
      this.notifyListeners(false);
    }
  }

  // Wrap any async operation with retry logic
  async withRetry<T>(
    operation: () => Promise<T>,
    operationName: string = "operation",
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        console.log(
          `🔄 Attempt ${attempt}/${this.maxRetries} for ${operationName}`,
        );
        const result = await operation();

        // Success - reset failure count
        if (this.consecutiveFailures > 0) {
          console.log(
            `✅ ${operationName} succeeded after ${attempt} attempts`,
          );
          this.consecutiveFailures = 0;
          this.isOnline = true;
          this.notifyListeners(true);
        }

        return result;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        // Better error logging with full details
        const errorInfo = {
          message: lastError.message || "No message",
          name: lastError.name || "Unknown",
          stack:
            lastError.stack?.split("\n").slice(0, 3).join("\n") || "No stack",
        };
        console.error(
          `❌ Attempt ${attempt} failed for ${operationName}:`,
          errorInfo,
        );
        console.error(`❌ Original error for ${operationName}:`, lastError);

        this.consecutiveFailures++;

        // If this is a fetch failure, mark as offline
        if (
          lastError.message.includes("Failed to fetch") ||
          lastError.message.includes("timeout") ||
          lastError.name === "AbortError"
        ) {
          this.isOnline = false;
          this.notifyListeners(false);
        }

        // Don't retry on the last attempt
        if (attempt === this.maxRetries) {
          break;
        }

        // Wait before retry with exponential backoff
        const delay = this.retryDelay * Math.pow(2, attempt - 1);
        console.log(`⏳ Waiting ${delay}ms before retry...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    // All retries failed
    console.error(
      `❌ ${operationName} failed after ${this.maxRetries} attempts`,
    );
    throw (
      lastError ||
      new Error(`${operationName} failed after ${this.maxRetries} attempts`)
    );
  }

  // Get safe error message for display
  getSafeErrorMessage(error: any): string {
    if (!error) return "Unknown error occurred";

    if (typeof error === "string") return error;

    if (error instanceof Error) {
      if (error.message.includes("Failed to fetch")) {
        return "Network connection failed. Please check your internet connection and try again.";
      }
      if (error.message.includes("timeout")) {
        return "Request timed out. The server might be busy or unavailable.";
      }
      return error.message;
    }

    if (typeof error === "object") {
      // Handle Supabase error objects specifically
      console.log("🔍 Processing error object:", {
        hasMessage: !!error.message,
        hasError: !!error.error,
        hasDetails: !!error.details,
        hasHint: !!error.hint,
        hasCode: !!error.code,
        keys: Object.keys(error),
      });

      if (error.message) {
        console.log("🔍 Using error.message:", error.message);
        return error.message;
      }
      if (error.error) {
        console.log("🔍 Using error.error:", error.error);
        return error.error;
      }
      if (error.details) {
        console.log("🔍 Using error.details:", error.details);
        return error.details;
      }
      if (error.hint) {
        console.log("🔍 Using error.hint:", error.hint);
        return error.hint;
      }

      // Try to extract useful information from the error object
      const extractedInfo = [];
      if (error.code) extractedInfo.push(`Code: ${error.code}`);
      if (error.status) extractedInfo.push(`Status: ${error.status}`);
      if (error.statusText)
        extractedInfo.push(`Status Text: ${error.statusText}`);

      if (extractedInfo.length > 0) {
        return extractedInfo.join(", ");
      }

      // Last resort - try to serialize the object
      try {
        // Get all enumerable properties
        const keys = Object.keys(error);
        if (keys.length > 0) {
          const simpleObj = {};
          keys.forEach((key) => {
            const value = error[key];
            if (
              typeof value === "string" ||
              typeof value === "number" ||
              typeof value === "boolean"
            ) {
              simpleObj[key] = value;
            }
          });
          return `Error object: ${JSON.stringify(simpleObj)}`;
        }
      } catch (serialError) {
        // If JSON.stringify fails, try toString
        if (error.toString && typeof error.toString === "function") {
          const stringified = error.toString();
          if (stringified !== "[object Object]") {
            return stringified;
          }
        }
      }

      return `Complex error object (could not serialize)`;
    }

    return String(error);
  }

  // Check if currently online
  get online() {
    return this.isOnline;
  }

  // Get failure count
  get failureCount() {
    return this.consecutiveFailures;
  }

  // Force connectivity recheck
  async recheckConnectivity() {
    await this.checkConnectivity();
    return this.isOnline;
  }
}

// Export singleton instance
export const connectivityHandler = new ConnectivityHandler();
