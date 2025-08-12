import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { testSupabaseConnection } from "@/lib/supabase";
import { supabaseStore } from "@/lib/supabaseStore";

export function SupabaseConnectionTest() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<any>(null);

  const runConnectionTest = async () => {
    setTesting(true);
    setResults(null);

    const testResults = {
      basicConnection: false,
      casesTable: false,
      clientsTable: false,
      tasksTable: false,
      documentsTable: false,
      error: null as string | null,
    };

    try {
      console.log("🔍 Starting comprehensive Supabase connection test...");

      // Test basic connection
      console.log("1️⃣ Testing basic connection...");
      testResults.basicConnection = await testSupabaseConnection();

      // Test individual tables
      if (testResults.basicConnection) {
        console.log("2️⃣ Testing cases table...");
        try {
          await supabaseStore.getCases();
          testResults.casesTable = true;
        } catch (error) {
          console.error("❌ Cases table test failed:", error);
          testResults.error = `Cases: ${error.message}`;
        }

        console.log("3️⃣ Testing clients table...");
        try {
          await supabaseStore.getClients();
          testResults.clientsTable = true;
        } catch (error) {
          console.error("❌ Clients table test failed:", error);
          testResults.error = `Clients: ${error.message}`;
        }

        console.log("4️⃣ Testing tasks table...");
        try {
          await supabaseStore.getTasks();
          testResults.tasksTable = true;
        } catch (error) {
          console.error("❌ Tasks table test failed:", error);
          testResults.error = `Tasks: ${error.message}`;
        }

        console.log("5️⃣ Testing documents table...");
        try {
          await supabaseStore.getDocuments();
          testResults.documentsTable = true;
        } catch (error) {
          console.error("❌ Documents table test failed:", error);
          testResults.error = `Documents: ${error.message}`;
        }
      }
    } catch (error) {
      console.error("❌ Connection test failed:", error);
      testResults.error = error.message;
    }

    setResults(testResults);
    setTesting(false);
  };

  const getBadgeVariant = (success: boolean) => {
    return success ? "default" : "destructive";
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Supabase Connection Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          onClick={runConnectionTest}
          disabled={testing}
          className="w-full"
        >
          {testing ? "Testing Connection..." : "Test Supabase Connection"}
        </Button>

        {results && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between">
                <span>Basic Connection:</span>
                <Badge variant={getBadgeVariant(results.basicConnection)}>
                  {results.basicConnection ? "✅ Success" : "❌ Failed"}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span>Cases Table:</span>
                <Badge variant={getBadgeVariant(results.casesTable)}>
                  {results.casesTable ? "✅ Success" : "❌ Failed"}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span>Clients Table:</span>
                <Badge variant={getBadgeVariant(results.clientsTable)}>
                  {results.clientsTable ? "✅ Success" : "❌ Failed"}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span>Tasks Table:</span>
                <Badge variant={getBadgeVariant(results.tasksTable)}>
                  {results.tasksTable ? "✅ Success" : "❌ Failed"}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span>Documents Table:</span>
                <Badge variant={getBadgeVariant(results.documentsTable)}>
                  {results.documentsTable ? "✅ Success" : "❌ Failed"}
                </Badge>
              </div>
            </div>

            {results.error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded">
                <h4 className="font-semibold text-red-800 mb-1">
                  Error Details:
                </h4>
                <p className="text-red-700 text-sm">{results.error}</p>
              </div>
            )}

            <div className="text-xs text-gray-600">
              <p>
                Check the browser console for detailed debugging information.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
