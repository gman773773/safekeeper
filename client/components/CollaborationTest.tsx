import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useStoreOrFallback } from "@/lib/storeContext";
import {
  Database,
  Wifi,
  CheckCircle,
  AlertCircle,
  Activity,
  Plus,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function CollaborationTest() {
  const {
    isSupabaseMode,
    toggleMode,
    currentStore: dataStore,
  } = useStoreOrFallback();
  const { toast } = useToast();
  const [caseCount, setCaseCount] = useState(0);
  const [lastUpdate, setLastUpdate] = useState<string>("Never");

  useEffect(() => {
    const loadCases = async () => {
      try {
        const cases = await dataStore.getCases();
        setCaseCount(cases.length);
        setLastUpdate(new Date().toLocaleTimeString());
      } catch (error) {
        const errorMsg =
          typeof error === "object"
            ? error?.message || JSON.stringify(error)
            : String(error);
        console.error("Failed to load cases:", errorMsg);
      }
    };

    loadCases();

    // Subscribe to real-time updates
    const unsubscribe = dataStore.subscribeToCases((cases) => {
      setCaseCount(cases.length);
      setLastUpdate(new Date().toLocaleTimeString());

      if (isSupabaseMode) {
        toast({
          title: "Real-time Update",
          description: `Cases updated - Total: ${cases.length}`,
        });
      }
    });

    return unsubscribe;
  }, [dataStore, isSupabaseMode, toast]);

  const createTestCase = async () => {
    try {
      const newCase = {
        clientId: "CLIENT-TEST",
        clientName: `Test Client ${Date.now()}`,
        caseTitle: `Test Case ${new Date().toLocaleTimeString()}`,
        type: "general" as const,
        status: "active",
        priority: "medium" as const,
        assignedAttorney: "Claire H. Kim",
        charges: ["Test Charge"],
        documents: 0,
        communications: 0,
      };

      await dataStore.addCase(newCase);

      toast({
        title: "Test Case Created",
        description: "A test case was created to demonstrate real-time sync",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create test case",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Collaboration Status
        </CardTitle>
        <CardDescription>Real-time collaboration testing panel</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Mode:</span>
          <Badge
            variant={isSupabaseMode ? "default" : "secondary"}
            className="flex items-center gap-2"
          >
            {isSupabaseMode ? (
              <>
                <Wifi className="h-3 w-3" />
                Live (Supabase)
              </>
            ) : (
              <>
                <Database className="h-3 w-3" />
                Local
              </>
            )}
          </Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Status:</span>
          <div className="flex items-center gap-2">
            {isSupabaseMode ? (
              <>
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm text-green-600">Connected</span>
              </>
            ) : (
              <>
                <AlertCircle className="h-4 w-4 text-yellow-500" />
                <span className="text-sm text-yellow-600">Local Only</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Total Cases:</span>
          <span className="text-sm font-mono">{caseCount}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Last Update:</span>
          <span className="text-xs text-muted-foreground">{lastUpdate}</span>
        </div>

        <div className="space-y-2 pt-2 border-t">
          <Button
            onClick={toggleMode}
            variant={isSupabaseMode ? "outline" : "default"}
            className="w-full"
          >
            Switch to {isSupabaseMode ? "Local" : "Live"} Mode
          </Button>

          <Button
            onClick={createTestCase}
            variant="outline"
            className="w-full"
            disabled={!isSupabaseMode}
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Test Case
          </Button>

          {!isSupabaseMode && (
            <p className="text-xs text-muted-foreground text-center">
              Switch to Live mode to test real-time collaboration
            </p>
          )}

          {isSupabaseMode && (
            <p className="text-xs text-green-600 text-center">
              ✓ Real-time collaboration enabled! Open multiple tabs to test.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
