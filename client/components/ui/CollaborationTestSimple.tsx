import { useState } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import {
  CheckCircle,
  AlertTriangle,
  Database,
  Users,
  Plus,
} from "lucide-react";
import { useStoreOrFallback } from "@/lib/storeContext";

export function CollaborationTestSimple() {
  const {
    currentStore: dataStore,
    isSupabaseMode,
    connectionStatus,
  } = useStoreOrFallback();
  const [isCreating, setIsCreating] = useState(false);
  const [lastCreatedCase, setLastCreatedCase] = useState<any>(null);
  const [testResult, setTestResult] = useState<string>("");

  const testCreateCase = async () => {
    setIsCreating(true);
    setTestResult("");

    try {
      const testCase = {
        clientId: `test-client-${Date.now()}`,
        clientName: "Test User",
        caseTitle: `Collaboration Test Case ${new Date().toLocaleTimeString()}`,
        type: "general" as const,
        status: "active",
        priority: "medium" as const,
        assignedAttorney: "Test Attorney",
        description: "This case was created to test global collaboration",
      };

      console.log("Creating test case:", testCase);
      const newCase = await dataStore.addCase(testCase);

      if (newCase) {
        setLastCreatedCase(newCase);
        setTestResult(`✓ Successfully created case: ${newCase.caseTitle}`);
        console.log("✓ Case creation test successful:", newCase);
      } else {
        setTestResult("❌ Failed to create case - no data returned");
      }
    } catch (error) {
      console.error("Case creation test failed:", error);
      setTestResult(`❌ Failed to create case: ${error?.message || error}`);
    } finally {
      setIsCreating(false);
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case "connected":
        return "bg-green-100 text-green-800";
      case "connecting":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case "connected":
        return <CheckCircle className="h-4 w-4" />;
      case "connecting":
        return <Database className="h-4 w-4 animate-pulse" />;
      case "failed":
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Database className="h-4 w-4" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Global Collaboration Test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Connection Status:</span>
            <Badge className={getStatusColor()}>
              {getStatusIcon()}
              {isSupabaseMode ? "Global Mode" : "Local Mode"} (
              {connectionStatus})
            </Badge>
          </div>
        </div>

        {isSupabaseMode && connectionStatus === "connected" && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm font-medium">
                🌍 GLOBAL COLLABORATION ACTIVE
              </span>
            </div>
            <p className="text-xs text-green-600 mt-1">
              Anyone worldwide can create/edit data and see live updates!
            </p>
          </div>
        )}

        <div className="space-y-2">
          <Button
            onClick={testCreateCase}
            disabled={isCreating}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            {isCreating ? "Creating Test Case..." : "Test Case Creation"}
          </Button>

          {testResult && (
            <div
              className={`p-2 rounded text-sm ${
                testResult.startsWith("✓")
                  ? "bg-green-50 text-green-800 border border-green-200"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              {testResult}
            </div>
          )}

          {lastCreatedCase && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs font-medium text-blue-800">
                Latest Test Case:
              </p>
              <p className="text-sm text-blue-700">
                {lastCreatedCase.caseTitle}
              </p>
              <p className="text-xs text-blue-600">ID: {lastCreatedCase.id}</p>
            </div>
          )}
        </div>

        <div className="text-xs text-muted-foreground">
          <p>
            💡 Create a test case to verify global collaboration is working.
            {isSupabaseMode
              ? " If successful, this data will be visible to anyone using the app worldwide!"
              : " Switch to Global Mode to test worldwide collaboration."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
