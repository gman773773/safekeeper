import { useState } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Zap,
} from "lucide-react";

export function SupabaseFixer() {
  const [isRunning, setIsRunning] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    details: string[];
    solution?: string;
  } | null>(null);

  const runFullTest = async () => {
    setIsRunning(true);
    setTestResult(null);
    const details: string[] = [];

    try {
      const supabaseUrl = "https://gltooeymlxotkkavrteq.supabase.co";
      const supabaseKey =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdG9vZXltbHhvdGtrYXZydGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMzU1NDIsImV4cCI6MjA2OTkxMTU0Mn0.tGhw50Edq0NSiGZwDQnNWfj2XSRUlRxEira67b_rsWo";

      details.push("📋 Testing with credentials:");
      details.push(`URL: ${supabaseUrl}`);
      details.push(`Key: ${supabaseKey.substring(0, 50)}...`);

      // Test 1: Basic fetch to main URL
      details.push("\n🔄 Step 1: Testing basic connectivity...");
      try {
        const response = await fetch(supabaseUrl);
        details.push(
          `✅ Basic fetch: ${response.status} ${response.statusText}`,
        );
      } catch (error) {
        details.push(`❌ Basic fetch failed: ${error.message}`);
        throw new Error("Basic connectivity failed");
      }

      // Test 2: Test REST API endpoint
      details.push("\n🔄 Step 2: Testing REST API...");
      try {
        const response = await fetch(`${supabaseUrl}/rest/v1/`, {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
        });
        details.push(`REST API: ${response.status} ${response.statusText}`);

        if (response.status === 401) {
          throw new Error(
            "API key authentication failed - your Supabase project may be paused or API key is invalid",
          );
        }
        if (response.status === 404) {
          throw new Error("REST API not found - check your Supabase URL");
        }
        if (!response.ok) {
          throw new Error(
            `REST API error: ${response.status} ${response.statusText}`,
          );
        }
      } catch (error) {
        details.push(`❌ REST API failed: ${error.message}`);
        throw error;
      }

      // Test 3: Test cases table access
      details.push("\n🔄 Step 3: Testing cases table...");
      try {
        const response = await fetch(
          `${supabaseUrl}/rest/v1/cases?select=count&limit=1`,
          {
            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${supabaseKey}`,
              "Content-Type": "application/json",
              Prefer: "count=exact",
            },
          },
        );

        details.push(`Cases table: ${response.status} ${response.statusText}`);

        if (response.status === 401) {
          throw new Error(
            "Authentication failed - check API key or project status",
          );
        }
        if (response.status === 404) {
          throw new Error("Cases table not found - run table creation SQL");
        }
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `Table access failed: ${response.status} - ${errorText}`,
          );
        }

        const data = await response.json();
        details.push(
          `✅ Cases table accessible, found ${data.length || 0} records`,
        );
      } catch (error) {
        details.push(`❌ Cases table failed: ${error.message}`);
        throw error;
      }

      // Test 4: Test creating a record
      details.push("\n🔄 Step 4: Testing record creation...");
      try {
        const testRecord = {
          client_id: `test-${Date.now()}`,
          client_name: "Test Client",
          case_title: `Connectivity Test ${new Date().toLocaleTimeString()}`,
          type: "general",
          status: "active",
          priority: "medium",
          assigned_attorney: "Test Attorney",
        };

        const response = await fetch(`${supabaseUrl}/rest/v1/cases`, {
          method: "POST",
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
          body: JSON.stringify(testRecord),
        });

        details.push(
          `Create record: ${response.status} ${response.statusText}`,
        );

        if (!response.ok) {
          const errorText = await response.text();
          details.push(`❌ Creation failed: ${errorText}`);

          if (errorText.includes('null value in column "id"')) {
            throw new Error(
              "ID column needs UUID default - run the ID fix SQL",
            );
          }
          throw new Error(
            `Record creation failed: ${response.status} - ${errorText}`,
          );
        }

        const newRecord = await response.json();
        details.push(
          `✅ Record created successfully: ${newRecord[0]?.case_title}`,
        );
      } catch (error) {
        details.push(`❌ Record creation failed: ${error.message}`);
        throw error;
      }

      // Success!
      setTestResult({
        success: true,
        message:
          "🎉 SUPABASE IS WORKING! Global collaboration should work now!",
        details,
      });
    } catch (error) {
      let solution = "";

      if (
        error.message.includes("authentication") ||
        error.message.includes("401")
      ) {
        solution =
          "Your Supabase project may be paused or the API key is invalid. Check your Supabase dashboard.";
      } else if (
        error.message.includes("table not found") ||
        error.message.includes("404")
      ) {
        solution =
          "Database tables don't exist. Use the table creation SQL in the components below.";
      } else if (error.message.includes("ID column")) {
        solution =
          "ID column needs UUID defaults. Use the ID fix SQL in the components below.";
      } else if (error.message.includes("connectivity")) {
        solution =
          "Network connectivity issue. Check your internet connection and firewall.";
      } else {
        solution =
          "Unexpected error. Check the details below for more information.";
      }

      setTestResult({
        success: false,
        message: `❌ Supabase connection failed: ${error.message}`,
        details,
        solution,
      });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <Card className="border-2 border-red-200 bg-red-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-800">
          <Zap className="h-5 w-5" />
          🚨 Supabase Connection Fixer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-white border border-red-200 rounded">
          <p className="text-sm text-red-700 mb-2">
            <strong>Issues Detected:</strong> Failed to fetch errors and 401
            authentication failures
          </p>
          <p className="text-sm text-red-600">
            This will test and fix your Supabase connection step by step.
          </p>
        </div>

        <Button
          onClick={runFullTest}
          disabled={isRunning}
          className="w-full bg-red-600 hover:bg-red-700"
          size="lg"
        >
          {isRunning ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Running Diagnostics...
            </>
          ) : (
            <>
              <Zap className="h-4 w-4 mr-2" />
              Fix Supabase Connection
            </>
          )}
        </Button>

        {testResult && (
          <div
            className={`p-4 rounded-lg border-2 ${
              testResult.success
                ? "bg-green-50 border-green-200"
                : "bg-red-50 border-red-200"
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              {testResult.success ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-600" />
              )}
              <Badge
                className={
                  testResult.success
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }
              >
                {testResult.success ? "SUCCESS" : "FAILED"}
              </Badge>
            </div>

            <p
              className={`text-sm font-medium mb-3 ${
                testResult.success ? "text-green-800" : "text-red-800"
              }`}
            >
              {testResult.message}
            </p>

            {testResult.solution && (
              <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                <p className="text-sm font-medium text-yellow-800 mb-1">
                  💡 Solution:
                </p>
                <p className="text-sm text-yellow-700">{testResult.solution}</p>
              </div>
            )}

            <details className="text-xs">
              <summary className="cursor-pointer font-medium mb-2">
                View Detailed Test Results
              </summary>
              <div className="p-3 bg-gray-100 rounded font-mono text-xs overflow-auto max-h-40">
                {testResult.details.map((detail, index) => (
                  <div key={index} className="mb-1">
                    {detail}
                  </div>
                ))}
              </div>
            </details>
          </div>
        )}

        <div className="text-xs text-gray-600 bg-gray-50 p-3 rounded">
          <p>
            <strong>What this does:</strong>
          </p>
          <ol className="list-decimal list-inside space-y-1 mt-1">
            <li>Tests basic connectivity to Supabase</li>
            <li>Verifies REST API authentication</li>
            <li>Checks if database tables exist</li>
            <li>Tests creating a new record</li>
            <li>Provides specific solutions for each issue</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
