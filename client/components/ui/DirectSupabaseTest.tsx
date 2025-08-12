import { useState } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { CheckCircle, XCircle, Database, Loader2, Wifi } from "lucide-react";
import { supabase } from "@/lib/supabase";

export function DirectSupabaseTest() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionResult, setConnectionResult] = useState<{
    success: boolean;
    message: string;
    details?: any;
  } | null>(null);

  const testDirectConnection = async () => {
    setIsConnecting(true);
    setConnectionResult(null);

    try {
      console.log("🔄 Testing direct Supabase connection...");

      // Step 1: Test basic connection
      console.log("Step 1: Testing basic connection...");
      const { data: healthCheck, error: healthError } = await supabase
        .from("cases")
        .select("count", { count: "exact", head: true });

      if (healthError) {
        console.error("Health check failed:", healthError);
        setConnectionResult({
          success: false,
          message: `Connection failed: ${healthError.message}`,
          details: healthError,
        });
        return;
      }

      console.log("✅ Basic connection successful");

      // Step 2: Test creating a simple case
      console.log("Step 2: Testing case creation...");
      const testCase = {
        client_id: `test-${Date.now()}`,
        client_name: "Test Client",
        case_title: `Direct Test Case ${new Date().toLocaleTimeString()}`,
        type: "general",
        status: "active",
        priority: "medium",
        assigned_attorney: "Test Attorney",
        created_date: new Date().toISOString().split("T")[0],
        last_activity: new Date().toISOString().split("T")[0],
      };

      const { data: newCase, error: createError } = await supabase
        .from("cases")
        .insert(testCase)
        .select()
        .single();

      if (createError) {
        console.error("Case creation failed:", createError);
        setConnectionResult({
          success: false,
          message: `Case creation failed: ${createError.message}`,
          details: createError,
        });
        return;
      }

      console.log("✅ Case creation successful:", newCase);

      // Step 3: Test fetching the case back
      console.log("Step 3: Testing data retrieval...");
      const { data: fetchedCase, error: fetchError } = await supabase
        .from("cases")
        .select("*")
        .eq("id", newCase.id)
        .single();

      if (fetchError) {
        console.error("Case fetch failed:", fetchError);
        setConnectionResult({
          success: false,
          message: `Data retrieval failed: ${fetchError.message}`,
          details: fetchError,
        });
        return;
      }

      console.log("✅ Data retrieval successful:", fetchedCase);

      setConnectionResult({
        success: true,
        message: `🎉 GLOBAL COLLABORATION WORKING! Created case: ${newCase.case_title}`,
        details: newCase,
      });
    } catch (error) {
      console.error("Direct connection test failed:", error);
      const errorMsg =
        typeof error === "object"
          ? error?.message || JSON.stringify(error)
          : String(error);
      setConnectionResult({
        success: false,
        message: `Unexpected error: ${errorMsg}`,
        details: error,
      });
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <Card className="border-2 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wifi className="h-5 w-5 text-blue-600" />
          Direct Supabase Connection Test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-blue-700 bg-blue-50 p-3 rounded">
          <p className="font-medium">
            This bypasses all app logic and tests Supabase directly.
          </p>
          <p>If this works, global collaboration should work everywhere!</p>
        </div>

        <Button
          onClick={testDirectConnection}
          disabled={isConnecting}
          className="w-full"
          size="lg"
        >
          {isConnecting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Testing Connection...
            </>
          ) : (
            <>
              <Database className="h-4 w-4 mr-2" />
              Test Direct Connection
            </>
          )}
        </Button>

        {connectionResult && (
          <div
            className={`p-4 rounded-lg border-2 ${
              connectionResult.success
                ? "bg-green-50 border-green-200"
                : "bg-red-50 border-red-200"
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              {connectionResult.success ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-600" />
              )}
              <Badge
                className={
                  connectionResult.success
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }
              >
                {connectionResult.success ? "SUCCESS" : "FAILED"}
              </Badge>
            </div>

            <p
              className={`text-sm font-medium mb-2 ${
                connectionResult.success ? "text-green-800" : "text-red-800"
              }`}
            >
              {connectionResult.message}
            </p>

            {connectionResult.details && (
              <details className="text-xs">
                <summary className="cursor-pointer font-medium">
                  View Details
                </summary>
                <pre className="mt-2 p-2 bg-gray-100 rounded overflow-auto">
                  {JSON.stringify(connectionResult.details, null, 2)}
                </pre>
              </details>
            )}
          </div>
        )}

        <div className="text-xs text-gray-600">
          <p>
            <strong>What this test does:</strong>
          </p>
          <ol className="list-decimal list-inside space-y-1 mt-1">
            <li>Tests basic connection to Supabase</li>
            <li>Creates a new test case directly</li>
            <li>Fetches the case back to verify data flow</li>
            <li>Reports success or specific failure reason</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
