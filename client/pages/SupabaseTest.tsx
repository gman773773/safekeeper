import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { supabaseStore } from "@/lib/supabaseStore";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  AlertCircle,
  Database,
  Loader2,
  Plus,
  Wifi,
} from "lucide-react";
import { useStoreOrFallback } from "@/lib/storeContext";

export default function SupabaseTest() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [caseCount, setCaseCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [testResults, setTestResults] = useState<string[]>([]);
  const { isSupabaseMode, toggleMode } = useStoreOrFallback();

  const addTestResult = (message: string) => {
    setTestResults((prev) => [
      ...prev,
      `${new Date().toLocaleTimeString()}: ${message}`,
    ]);
  };

  const testConnection = async () => {
    setIsLoading(true);
    setError(null);
    addTestResult("Testing Supabase connection...");

    try {
      // Test basic connection
      const { data, error: connectionError } = await supabase
        .from("cases")
        .select("count", { count: "exact" })
        .limit(1);

      if (connectionError) {
        throw connectionError;
      }

      setIsConnected(true);
      addTestResult("✓ Basic connection successful");

      // Get actual cases
      const { data: cases, error: casesError } = await supabase
        .from("cases")
        .select("*");

      if (casesError) {
        throw casesError;
      }

      setCaseCount(cases?.length || 0);
      addTestResult(`✓ Found ${cases?.length || 0} cases in database`);
      console.log("Supabase Cases:", cases);
    } catch (err: any) {
      const errorMsg =
        typeof err === "object"
          ? err.message || JSON.stringify(err)
          : String(err);
      console.error("Supabase connection error:", errorMsg);
      setIsConnected(false);
      setError(err.message);
      addTestResult(`✗ Connection failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testCreateCase = async () => {
    setIsLoading(true);
    addTestResult("Creating test case...");

    try {
      const testCase = {
        client_id: `test-client-${Date.now()}`,
        client_name: `Test Client ${new Date().toLocaleTimeString()}`,
        case_title: `Test Case ${new Date().toLocaleTimeString()}`,
        type: "general" as const,
        status: "active",
        priority: "medium" as const,
        assigned_attorney: "Claire H. Kim",
        charges: ["Test Charge"],
        documents: 0,
        communications: 0,
      };

      const { data, error } = await supabase
        .from("cases")
        .insert(testCase)
        .select()
        .single();

      if (error) {
        throw error;
      }

      addTestResult(`✓ Created test case: ${data.case_title}`);
      console.log("Created test case:", data);

      // Refresh case count
      await testConnection();
    } catch (err: any) {
      console.error("Failed to create test case:", err);
      setError(`Failed to create case: ${err.message}`);
      addTestResult(`✗ Failed to create case: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testStoreIntegration = async () => {
    setIsLoading(true);
    addTestResult("Testing store integration...");

    try {
      // Test getting cases through the store
      const storeCases = await supabaseStore.getCases();
      addTestResult(`✓ Store integration: Found ${storeCases.length} cases`);

      // Test creating a case through the store
      const newCase = await supabaseStore.addCase({
        client_id: `store-test-${Date.now()}`,
        client_name: `Store Test Client ${new Date().toLocaleTimeString()}`,
        case_title: `Store Test Case ${new Date().toLocaleTimeString()}`,
        type: "general",
        status: "active",
        priority: "medium",
        assigned_attorney: "Claire H. Kim",
        charges: ["Store Test Charge"],
        documents: 0,
        communications: 0,
      });

      if (newCase) {
        addTestResult(`✓ Store created case: ${newCase.case_title}`);
      } else {
        addTestResult("✗ Store failed to create case");
      }
    } catch (err: any) {
      addTestResult(`✗ Store integration error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testRealTimeSubscription = () => {
    addTestResult("Setting up real-time subscription...");

    const unsubscribe = supabaseStore.subscribeToCases((cases) => {
      addTestResult(`📡 Real-time update: ${cases.length} cases`);
      setCaseCount(cases.length);
    });

    // Clean up after 10 seconds
    setTimeout(() => {
      unsubscribe();
      addTestResult("Real-time subscription cleaned up");
    }, 10000);

    addTestResult("✓ Real-time subscription active (will cleanup in 10s)");
  };

  useEffect(() => {
    testConnection();
  }, []);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Supabase Connection Test</h1>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Connection Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Connection Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Store Mode:</span>
                <Badge variant={isSupabaseMode ? "default" : "secondary"}>
                  {isSupabaseMode ? (
                    <>
                      <Wifi className="h-3 w-3 mr-1" />
                      Supabase
                    </>
                  ) : (
                    <>
                      <Database className="h-3 w-3 mr-1" />
                      Local
                    </>
                  )}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Connection:</span>
                {isConnected === null ? (
                  <Badge variant="outline">
                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                    Testing...
                  </Badge>
                ) : isConnected ? (
                  <Badge variant="default" className="text-green-600">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Connected
                  </Badge>
                ) : (
                  <Badge variant="destructive">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Failed
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Cases in DB:</span>
                <span className="text-sm font-mono">{caseCount}</span>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                  <strong>Error:</strong> {error}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Test Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Test Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={toggleMode}
                variant={isSupabaseMode ? "outline" : "default"}
                className="w-full"
              >
                Switch to {isSupabaseMode ? "Local" : "Supabase"} Mode
              </Button>

              <Button
                onClick={testConnection}
                variant="outline"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  "Test Connection"
                )}
              </Button>

              <Button
                onClick={testCreateCase}
                variant="default"
                className="w-full"
                disabled={isLoading || !isConnected}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Test Case
                  </>
                )}
              </Button>

              <Button
                onClick={testStoreIntegration}
                variant="outline"
                className="w-full"
                disabled={isLoading}
              >
                Test Store Integration
              </Button>

              <Button
                onClick={testRealTimeSubscription}
                variant="outline"
                className="w-full"
                disabled={!isConnected}
              >
                Test Real-time Subscription
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Test Results */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Test Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 p-4 rounded font-mono text-sm space-y-1 max-h-96 overflow-y-auto">
              {testResults.length === 0 ? (
                <div className="text-gray-500">No test results yet...</div>
              ) : (
                testResults.map((result, index) => (
                  <div key={index} className="text-xs">
                    {result}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
