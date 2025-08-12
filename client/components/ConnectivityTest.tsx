import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { testSupabaseConnection } from "../lib/supabase";
import { checkSupabaseConnectivity } from "../lib/simpleConnectivityCheck";

export const ConnectivityTest: React.FC = () => {
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionResults, setConnectionResults] = useState<string[]>([]);
  const [lastTest, setLastTest] = useState<Date | null>(null);

  const runConnectivityTest = async () => {
    setIsTestingConnection(true);
    setConnectionResults([]);

    const results: string[] = [];

    try {
      results.push("🔍 Starting connectivity tests...");

      // Test 1: Simple connectivity check
      results.push("");
      results.push("📋 Test 1: Simple connectivity check...");
      const simpleCheck = await checkSupabaseConnectivity();
      if (simpleCheck.success) {
        results.push("✅ Simple connectivity: PASSED");
      } else {
        results.push(`❌ Simple connectivity: FAILED - ${simpleCheck.message}`);
      }

      // Test 2: Full Supabase connection test
      results.push("");
      results.push("📋 Test 2: Full Supabase connection test...");
      const fullTest = await testSupabaseConnection();
      if (fullTest) {
        results.push("✅ Full Supabase test: PASSED");
      } else {
        results.push("❌ Full Supabase test: FAILED");
      }

      results.push("");
      results.push("🔍 Check console for detailed logs");
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      results.push(`❌ Test failed: ${errorMsg}`);
    }

    setConnectionResults(results);
    setLastTest(new Date());
    setIsTestingConnection(false);
  };

  return (
    <div className="p-4 border rounded-lg bg-card text-card-foreground">
      <h3 className="font-semibold mb-4">Supabase Connectivity Test</h3>

      <div className="flex items-center gap-4 mb-4">
        <Button
          onClick={runConnectivityTest}
          disabled={isTestingConnection}
          variant="outline"
        >
          {isTestingConnection ? "Testing..." : "Run Connectivity Test"}
        </Button>

        {lastTest && (
          <span className="text-sm text-muted-foreground">
            Last test: {lastTest.toLocaleTimeString()}
          </span>
        )}
      </div>

      {connectionResults.length > 0 && (
        <div className="bg-muted p-3 rounded font-mono text-sm whitespace-pre-line max-h-96 overflow-y-auto">
          {connectionResults.join("\n")}
        </div>
      )}

      <div className="mt-4 text-sm text-muted-foreground">
        <p>This test checks:</p>
        <ul className="list-disc list-inside ml-2">
          <li>Basic network connectivity to Supabase</li>
          <li>Database authentication</li>
          <li>Table accessibility</li>
          <li>Query execution</li>
        </ul>
      </div>
    </div>
  );
};
