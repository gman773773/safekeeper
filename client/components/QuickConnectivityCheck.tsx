import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";

export const QuickConnectivityCheck: React.FC = () => {
  const [status, setStatus] = useState<
    "checking" | "connected" | "failed" | "idle"
  >("idle");
  const [error, setError] = useState<string>("");
  const [details, setDetails] = useState<string>("");

  const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL ||
    "https://gltooeymlxotkkavrteq.supabase.co";
  const supabaseKey =
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsdG9vZXltbHhvdGtrYXZydGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMzU1NDIsImV4cCI6MjA2OTkxMTU0Mn0.tGhw50Edq0NSiGZwDQnNWfj2XSRUlRxEira67b_rsWo";

  const quickTest = async () => {
    setStatus("checking");
    setError("");
    setDetails("");

    try {
      // Simple connectivity test
      const response = await fetch(supabaseUrl + "/rest/v1/", {
        method: "HEAD",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
        signal: AbortSignal.timeout(8000),
      });

      if (response.ok || response.status === 401) {
        setStatus("connected");
        setDetails(`✅ Server reachable (${response.status})`);
      } else {
        setStatus("failed");
        setError(`Server returned ${response.status}: ${response.statusText}`);
        setDetails(
          "Your Supabase project might be paused or there's a configuration issue.",
        );
      }
    } catch (err) {
      setStatus("failed");
      if (err instanceof Error) {
        if (err.name === "AbortError") {
          setError("Connection timeout (8 seconds)");
          setDetails(
            "This usually means your Supabase project is paused or there are network issues.",
          );
        } else if (err.message.includes("Failed to fetch")) {
          setError("Cannot reach Supabase server");
          setDetails(
            "Check if your Supabase project is active and your internet connection is working.",
          );
        } else {
          setError(err.message);
          setDetails("Unexpected connection error occurred.");
        }
      } else {
        setError("Unknown connection error");
        setDetails(
          "Please check your network connection and Supabase project status.",
        );
      }
    }
  };

  // Auto-run test on mount
  useEffect(() => {
    quickTest();
  }, []);

  const getStatusIcon = () => {
    switch (status) {
      case "checking":
        return <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />;
      case "connected":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case "connected":
        return "border-green-200 bg-green-50";
      case "failed":
        return "border-red-200 bg-red-50";
      case "checking":
        return "border-blue-200 bg-blue-50";
      default:
        return "border-gray-200 bg-gray-50";
    }
  };

  return (
    <Alert className={getStatusColor()}>
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
          {getStatusIcon()}
          <div>
            <h4 className="font-semibold">
              {status === "checking" && "Checking Supabase Connection..."}
              {status === "connected" && "Supabase Connected"}
              {status === "failed" && "Supabase Connection Failed"}
              {status === "idle" && "Connection Status"}
            </h4>
            {error && (
              <p className="text-sm mt-1">
                <strong>Error:</strong> {error}
              </p>
            )}
            {details && (
              <p className="text-sm mt-1 text-muted-foreground">{details}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={quickTest}
            disabled={status === "checking"}
          >
            {status === "checking" ? "Testing..." : "Retry"}
          </Button>

          {status === "failed" && (
            <Button size="sm" asChild>
              <a
                href="https://app.supabase.com/project/gltooeymlxotkkavrteq"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1"
              >
                <ExternalLink className="h-3 w-3" />
                Fix Project
              </a>
            </Button>
          )}
        </div>
      </div>

      {status === "failed" && (
        <div className="mt-3 p-3 bg-white/50 rounded border">
          <h5 className="font-medium text-sm mb-2">🔧 Quick Fixes:</h5>
          <ol className="text-sm space-y-1 list-decimal list-inside">
            <li>
              <a
                href="https://app.supabase.com/project/gltooeymlxotkkavrteq"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Go to your Supabase project
              </a>{" "}
              and check if it's paused
            </li>
            <li>Click "Resume project" if it shows as paused</li>
            <li>Verify your internet connection is working</li>
            <li>Try disabling VPN if you're using one</li>
            <li>Check if a firewall is blocking the connection</li>
          </ol>
        </div>
      )}
    </Alert>
  );
};
