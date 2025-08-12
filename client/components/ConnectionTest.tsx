import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { testSupabaseConnection } from "@/lib/supabase";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";

export function ConnectionTest() {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean | null>(null);

  const runTest = async () => {
    setTesting(true);
    setResult(null);
    setSuccess(null);

    try {
      const connectionSuccess = await testSupabaseConnection();

      if (connectionSuccess) {
        setSuccess(true);
        setResult(
          "✅ Supabase connection successful! All tables are accessible.",
        );
      } else {
        setSuccess(false);
        setResult(
          "❌ Supabase connection failed. Check console for detailed error information.",
        );
      }
    } catch (error) {
      setSuccess(false);
      setResult(
        `❌ Connection test failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
      console.error("Connection test error:", error);
    } finally {
      setTesting(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          Database Connection Test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Test your Supabase database connection to diagnose any issues.
        </p>

        <Button onClick={runTest} disabled={testing} className="w-full">
          {testing ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Testing Connection...
            </>
          ) : (
            "Test Supabase Connection"
          )}
        </Button>

        {result && (
          <div
            className={`p-3 rounded-lg border ${
              success
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            <div className="flex items-center gap-2">
              {success ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <span className="text-sm font-medium">
                {success ? "Success" : "Error"}
              </span>
            </div>
            <p className="text-sm mt-1">{result}</p>
            {!success && (
              <p className="text-xs mt-2 opacity-75">
                Check the browser console (F12) for detailed error information.
              </p>
            )}
          </div>
        )}

        <div className="text-xs text-gray-500 space-y-1">
          <p>
            <strong>Common issues:</strong>
          </p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Invalid Supabase URL or API key</li>
            <li>Database tables not created</li>
            <li>Network connectivity issues</li>
            <li>CORS configuration problems</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
