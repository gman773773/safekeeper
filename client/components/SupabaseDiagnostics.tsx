import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Alert, AlertDescription } from "./ui/alert";
import { Badge } from "./ui/badge";
import {
  Wifi,
  Server,
  Key,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Copy,
} from "lucide-react";

interface DiagnosticResult {
  test: string;
  status: "pass" | "fail" | "warning" | "running";
  message: string;
  details?: string;
  action?: string;
}

export const SupabaseDiagnostics: React.FC = () => {
  const [diagnostics, setDiagnostics] = useState<DiagnosticResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const runDiagnostics = async () => {
    setIsRunning(true);
    setDiagnostics([]);

    const results: DiagnosticResult[] = [];

    // Test 1: Environment Variables
    results.push({
      test: "Environment Variables",
      status: "running",
      message: "Checking Supabase configuration...",
    });
    setDiagnostics([...results]);

    const supabaseUrl =
      import.meta.env.VITE_SUPABASE_URL ||
      "https://gltooeymlxotkkavrteq.supabase.co";
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl) {
      results[0] = {
        test: "Environment Variables",
        status: "fail",
        message: "VITE_SUPABASE_URL not found",
        action: "Set VITE_SUPABASE_URL environment variable",
      };
    } else if (!supabaseKey) {
      results[0] = {
        test: "Environment Variables",
        status: "fail",
        message: "VITE_SUPABASE_ANON_KEY not found",
        action: "Set VITE_SUPABASE_ANON_KEY environment variable",
      };
    } else {
      results[0] = {
        test: "Environment Variables",
        status: "pass",
        message: "Supabase URL and API key found",
        details: `URL: ${supabaseUrl}\nKey: ${supabaseKey.substring(0, 20)}...`,
      };
    }
    setDiagnostics([...results]);

    // Test 2: URL Format
    results.push({
      test: "URL Format",
      status: "running",
      message: "Validating Supabase URL format...",
    });
    setDiagnostics([...results]);

    try {
      const urlObj = new URL(supabaseUrl);
      if (
        urlObj.hostname.includes("supabase.co") ||
        urlObj.hostname.includes("supabase.red")
      ) {
        results[1] = {
          test: "URL Format",
          status: "pass",
          message: "URL format is valid",
          details: `Protocol: ${urlObj.protocol}\nHost: ${urlObj.hostname}`,
        };
      } else {
        results[1] = {
          test: "URL Format",
          status: "warning",
          message: "URL might not be a valid Supabase URL",
          details: `Expected: *.supabase.co\nActual: ${urlObj.hostname}`,
        };
      }
    } catch (error) {
      results[1] = {
        test: "URL Format",
        status: "fail",
        message: "Invalid URL format",
        action: "Check VITE_SUPABASE_URL format",
      };
    }
    setDiagnostics([...results]);

    // Test 3: Basic Network Connectivity
    results.push({
      test: "Network Connectivity",
      status: "running",
      message: "Testing basic network connection...",
    });
    setDiagnostics([...results]);

    try {
      const response = await fetch(supabaseUrl + "/rest/v1/", {
        method: "HEAD",
        signal: AbortSignal.timeout(10000),
      });

      if (response.ok || response.status === 401) {
        results[2] = {
          test: "Network Connectivity",
          status: "pass",
          message: "Can reach Supabase server",
          details: `Status: ${response.status} ${response.statusText}`,
        };
      } else {
        results[2] = {
          test: "Network Connectivity",
          status: "fail",
          message: `Server responded with ${response.status}`,
          action: "Check if Supabase project is active",
        };
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        results[2] = {
          test: "Network Connectivity",
          status: "fail",
          message: "Connection timeout (10s)",
          action: "Check internet connection and firewall settings",
        };
      } else {
        results[2] = {
          test: "Network Connectivity",
          status: "fail",
          message: "Cannot reach Supabase server",
          details: error instanceof Error ? error.message : String(error),
          action: "Check internet connection",
        };
      }
    }
    setDiagnostics([...results]);

    // Test 4: API Authentication
    results.push({
      test: "API Authentication",
      status: "running",
      message: "Testing API key authentication...",
    });
    setDiagnostics([...results]);

    try {
      const response = await fetch(supabaseUrl + "/rest/v1/cases?limit=1", {
        headers: {
          apikey: supabaseKey!,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(10000),
      });

      if (response.ok) {
        results[3] = {
          test: "API Authentication",
          status: "pass",
          message: "API key authentication successful",
          details: `Status: ${response.status}`,
        };
      } else if (response.status === 401) {
        results[3] = {
          test: "API Authentication",
          status: "fail",
          message: "API key authentication failed",
          action: "Check VITE_SUPABASE_ANON_KEY is correct",
        };
      } else if (response.status === 404) {
        results[3] = {
          test: "API Authentication",
          status: "warning",
          message: "API key works but table not found",
          details: "Authentication OK, but cases table might not exist",
          action: "Check if database tables are created",
        };
      } else {
        results[3] = {
          test: "API Authentication",
          status: "fail",
          message: `Unexpected response: ${response.status}`,
          details: await response.text().catch(() => "Could not read response"),
        };
      }
    } catch (error) {
      results[3] = {
        test: "API Authentication",
        status: "fail",
        message: "API request failed",
        details: error instanceof Error ? error.message : String(error),
        action: "Check network and API key",
      };
    }
    setDiagnostics([...results]);

    // Test 5: Project Status
    results.push({
      test: "Project Status",
      status: "running",
      message: "Checking Supabase project status...",
    });
    setDiagnostics([...results]);

    try {
      const response = await fetch(
        "https://status.supabase.com/api/v2/status.json",
      );
      const statusData = await response.json();

      if (statusData.status?.indicator === "none") {
        results[4] = {
          test: "Project Status",
          status: "pass",
          message: "Supabase services are operational",
          details: `Status: ${statusData.status.description}`,
        };
      } else {
        results[4] = {
          test: "Project Status",
          status: "warning",
          message: "Supabase may have service issues",
          details: statusData.status?.description || "Unknown status",
          action: "Check https://status.supabase.com",
        };
      }
    } catch (error) {
      results[4] = {
        test: "Project Status",
        status: "warning",
        message: "Could not check Supabase status",
        details: "This is not critical - your project may still work",
      };
    }
    setDiagnostics([...results]);

    setIsRunning(false);
  };

  const getStatusIcon = (status: DiagnosticResult["status"]) => {
    switch (status) {
      case "pass":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "fail":
        return <XCircle className="h-4 w-4 text-red-600" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case "running":
        return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
    }
  };

  const getStatusColor = (status: DiagnosticResult["status"]) => {
    switch (status) {
      case "pass":
        return "bg-green-50 border-green-200";
      case "fail":
        return "bg-red-50 border-red-200";
      case "warning":
        return "bg-yellow-50 border-yellow-200";
      case "running":
        return "bg-blue-50 border-blue-200";
    }
  };

  const copyCredentials = () => {
    const supabaseUrl =
      import.meta.env.VITE_SUPABASE_URL ||
      "https://gltooeymlxotkkavrteq.supabase.co";
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    const text = `Supabase URL: ${supabaseUrl}\nSupabase Key: ${supabaseKey}`;
    navigator.clipboard.writeText(text);
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Server className="h-5 w-5" />
          Supabase Connection Diagnostics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Connection Issue Detected:</strong> Your app cannot connect
            to Supabase. Run diagnostics to identify the problem.
          </AlertDescription>
        </Alert>

        <div className="flex items-center gap-4">
          <Button
            onClick={runDiagnostics}
            disabled={isRunning}
            className="flex items-center gap-2"
          >
            {isRunning ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Wifi className="h-4 w-4" />
            )}
            {isRunning ? "Running Diagnostics..." : "Run Diagnostics"}
          </Button>

          <Button variant="outline" onClick={copyCredentials}>
            <Copy className="h-4 w-4 mr-2" />
            Copy Credentials
          </Button>

          <Button variant="outline" asChild>
            <a
              href="https://app.supabase.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Open Supabase
            </a>
          </Button>
        </div>

        {diagnostics.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Diagnostic Results</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDetails(!showDetails)}
              >
                {showDetails ? "Hide" : "Show"} Details
              </Button>
            </div>

            {diagnostics.map((result, index) => (
              <div
                key={index}
                className={`p-3 rounded border ${getStatusColor(result.status)}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(result.status)}
                    <span className="font-medium">{result.test}</span>
                  </div>
                  <Badge
                    variant={
                      result.status === "pass" ? "default" : "destructive"
                    }
                  >
                    {result.status}
                  </Badge>
                </div>
                <p className="text-sm mt-1">{result.message}</p>

                {showDetails && result.details && (
                  <pre className="text-xs bg-white/50 p-2 rounded mt-2 whitespace-pre-wrap">
                    {result.details}
                  </pre>
                )}

                {result.action && (
                  <div className="mt-2 p-2 bg-white/50 rounded">
                    <span className="text-xs font-medium">
                      Action Required:{" "}
                    </span>
                    <span className="text-xs">{result.action}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 p-4 bg-gray-50 rounded">
          <h4 className="font-semibold mb-2">Common Solutions:</h4>
          <ul className="text-sm space-y-1">
            <li>
              • <strong>Project Paused:</strong> Go to{" "}
              <a
                href="https://app.supabase.com"
                target="_blank"
                className="text-blue-600 hover:underline"
              >
                Supabase Dashboard
              </a>{" "}
              and unpause your project
            </li>
            <li>
              • <strong>Invalid Credentials:</strong> Check your .env file or
              environment variables
            </li>
            <li>
              • <strong>Network Issues:</strong> Try disabling VPN, check
              firewall, or try different network
            </li>
            <li>
              • <strong>CORS Issues:</strong> Add your domain to Supabase
              allowed origins
            </li>
            <li>
              • <strong>Database Missing:</strong> Run the SQL setup scripts in
              Supabase SQL Editor
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
