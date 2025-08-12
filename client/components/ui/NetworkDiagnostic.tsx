import { useState } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import {
  CheckCircle,
  XCircle,
  Wifi,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

export function NetworkDiagnostic() {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<
    Array<{
      test: string;
      status: "success" | "failed" | "warning";
      message: string;
      details?: any;
    }>
  >([]);

  const runDiagnostics = async () => {
    setIsRunning(true);
    const testResults: typeof results = [];

    try {
      // Test 1: Basic internet connectivity
      testResults.push({
        test: "Internet Connectivity",
        status: "success",
        message: "Testing...",
      });
      setResults([...testResults]);

      try {
        const response = await fetch("https://httpbin.org/get", {
          method: "GET",
          mode: "cors",
        });
        if (response.ok) {
          testResults[testResults.length - 1] = {
            test: "Internet Connectivity",
            status: "success",
            message: "✅ Internet connection working",
          };
        } else {
          testResults[testResults.length - 1] = {
            test: "Internet Connectivity",
            status: "failed",
            message: `❌ Internet test failed: ${response.status}`,
          };
        }
      } catch (error) {
        testResults[testResults.length - 1] = {
          test: "Internet Connectivity",
          status: "failed",
          message: `❌ No internet connection: ${error?.message || error}`,
        };
      }
      setResults([...testResults]);

      // Test 2: Supabase URL reachability
      testResults.push({
        test: "Supabase URL",
        status: "success",
        message: "Testing...",
      });
      setResults([...testResults]);

      const supabaseUrl =
        import.meta.env.VITE_SUPABASE_URL ||
        "https://gltooeymlxotkkavrteq.supabase.co";
      try {
        const response = await fetch(`${supabaseUrl}/rest/v1/`, {
          method: "GET",
          headers: {
            apikey:
              import.meta.env.VITE_SUPABASE_ANON_KEY ||
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdG9vZXltbHhvdGtrYXZydGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMzU1NDIsImV4cCI6MjA2OTkxMTU0Mn0.tGhw50Edq0NSiGZwDQnNWfj2XSRUlRxEira67b_rsWo",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdG9vZXltbHhvdGtrYXZydGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMzU1NDIsImV4cCI6MjA2OTkxMTU0Mn0.tGhw50Edq0NSiGZwDQnNWfj2XSRUlRxEira67b_rsWo"}`,
          },
        });

        testResults[testResults.length - 1] = {
          test: "Supabase URL",
          status: response.ok ? "success" : "failed",
          message: response.ok
            ? `✅ Supabase reachable (${response.status})`
            : `❌ Supabase unreachable (${response.status})`,
          details: { status: response.status, url: supabaseUrl },
        };
      } catch (error) {
        testResults[testResults.length - 1] = {
          test: "Supabase URL",
          status: "failed",
          message: `❌ Cannot reach Supabase: ${error?.message || error}`,
          details: { url: supabaseUrl, error },
        };
      }
      setResults([...testResults]);

      // Test 3: Environment variables
      testResults.push({
        test: "Environment Variables",
        status: "success",
        message: "Checking...",
      });
      setResults([...testResults]);

      const envUrl = import.meta.env.VITE_SUPABASE_URL;
      const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      if (!envUrl || !envKey) {
        testResults[testResults.length - 1] = {
          test: "Environment Variables",
          status: "failed",
          message: `❌ Missing env vars - URL: ${!!envUrl}, Key: ${!!envKey}`,
          details: { hasUrl: !!envUrl, hasKey: !!envKey },
        };
      } else {
        testResults[testResults.length - 1] = {
          test: "Environment Variables",
          status: "success",
          message: "✅ Environment variables loaded",
          details: { url: envUrl, keyLength: envKey.length },
        };
      }
      setResults([...testResults]);

      // Test 4: CORS and browser security
      testResults.push({
        test: "Browser Security",
        status: "success",
        message: "Checking...",
      });
      setResults([...testResults]);

      try {
        // Test if we can make a basic fetch request
        await fetch(`${supabaseUrl}/rest/v1/cases?select=count`, {
          method: "HEAD",
          headers: {
            apikey: envKey,
            Authorization: `Bearer ${envKey}`,
          },
        });

        testResults[testResults.length - 1] = {
          test: "Browser Security",
          status: "success",
          message: "✅ No CORS or security issues",
        };
      } catch (error) {
        if (
          error?.message?.includes("CORS") ||
          error?.message?.includes("cors")
        ) {
          testResults[testResults.length - 1] = {
            test: "Browser Security",
            status: "failed",
            message: "❌ CORS issue detected",
            details: error,
          };
        } else {
          testResults[testResults.length - 1] = {
            test: "Browser Security",
            status: "warning",
            message: `⚠️ Security check inconclusive: ${error?.message}`,
            details: error,
          };
        }
      }
      setResults([...testResults]);

      // Test 5: DNS resolution
      testResults.push({
        test: "DNS Resolution",
        status: "success",
        message: "Testing...",
      });
      setResults([...testResults]);

      try {
        const start = Date.now();
        await fetch(`${supabaseUrl}/health`, {
          method: "HEAD",
          cache: "no-cache",
        });
        const duration = Date.now() - start;

        testResults[testResults.length - 1] = {
          test: "DNS Resolution",
          status: duration < 5000 ? "success" : "warning",
          message:
            duration < 5000
              ? `✅ DNS fast (${duration}ms)`
              : `⚠️ DNS slow (${duration}ms)`,
          details: { duration },
        };
      } catch (error) {
        testResults[testResults.length - 1] = {
          test: "DNS Resolution",
          status: "failed",
          message: `❌ DNS resolution failed: ${error?.message}`,
          details: error,
        };
      }
      setResults([...testResults]);
    } catch (error) {
      testResults.push({
        test: "Diagnostic Error",
        status: "failed",
        message: `❌ Diagnostic failed: ${error?.message || error}`,
        details: error,
      });
      setResults([...testResults]);
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-600" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default:
        return <RefreshCw className="h-4 w-4 animate-spin" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-green-100 text-green-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "warning":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const hasFailures = results.some((r) => r.status === "failed");
  const hasWarnings = results.some((r) => r.status === "warning");

  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-800">
          <Wifi className="h-5 w-5" />
          Network Diagnostics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-white border border-orange-200 rounded">
          <p className="text-sm text-orange-700 mb-2">
            <strong>Issue:</strong> "TypeError: Failed to fetch" indicates
            network connectivity problems.
          </p>
          <p className="text-sm text-orange-600">
            Let's run diagnostics to identify the exact cause.
          </p>
        </div>

        <Button
          onClick={runDiagnostics}
          disabled={isRunning}
          className="w-full"
          size="lg"
        >
          {isRunning ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Running Diagnostics...
            </>
          ) : (
            <>
              <Wifi className="h-4 w-4 mr-2" />
              Run Network Diagnostics
            </>
          )}
        </Button>

        {results.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm font-medium">Test Results:</span>
              {hasFailures && (
                <Badge className="bg-red-100 text-red-800">
                  ❌ Issues Found
                </Badge>
              )}
              {!hasFailures && hasWarnings && (
                <Badge className="bg-yellow-100 text-yellow-800">
                  ⚠️ Warnings
                </Badge>
              )}
              {!hasFailures && !hasWarnings && results.length > 0 && (
                <Badge className="bg-green-100 text-green-800">
                  ✅ All Good
                </Badge>
              )}
            </div>

            {results.map((result, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 border rounded"
              >
                <div className="flex items-center gap-2">
                  {getStatusIcon(result.status)}
                  <span className="text-sm font-medium">{result.test}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">{result.message}</span>
                  {result.details && (
                    <details className="text-xs">
                      <summary className="cursor-pointer">Details</summary>
                      <pre className="mt-1 p-1 bg-gray-100 rounded text-xs overflow-auto">
                        {JSON.stringify(result.details, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {hasFailures && (
          <div className="p-3 bg-red-50 border border-red-200 rounded">
            <p className="text-sm font-medium text-red-800 mb-2">
              Likely Solutions:
            </p>
            <ul className="text-sm text-red-700 space-y-1 list-disc list-inside">
              <li>Check your internet connection</li>
              <li>Verify Supabase project is active and not paused</li>
              <li>Confirm API keys are correct and not expired</li>
              <li>Try disabling VPN or firewall temporarily</li>
              <li>Check if your Supabase project URL is correct</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
