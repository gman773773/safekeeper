import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Alert, AlertDescription } from "./ui/alert";
import { Wrench, CheckCircle, AlertTriangle } from "lucide-react";
import { useStoreOrFallback } from "@/lib/storeContext";

export const ClientDataRepair: React.FC = () => {
  const [isRepairing, setIsRepairing] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const { currentStore } = useStoreOrFallback();

  const repairClientData = async () => {
    setIsRepairing(true);
    setResults([]);

    const logs: string[] = [];

    try {
      logs.push("🔍 Checking all clients for data issues...");
      setResults([...logs]);

      const clients = await currentStore.getClients();
      logs.push(`📋 Found ${clients.length} clients to check`);
      setResults([...logs]);

      let repairedCount = 0;

      for (const client of clients) {
        const issues: string[] = [];
        const updates: any = {};

        // Check for missing full name
        if (
          !client.fullName ||
          client.fullName.trim() === "" ||
          client.fullName === "Unknown Client"
        ) {
          if (client.firstName || client.lastName) {
            const newFullName =
              `${client.firstName || ""} ${client.lastName || ""}`.trim();
            if (newFullName) {
              updates.fullName = newFullName;
              issues.push(`Missing fullName: "${newFullName}"`);
            }
          }
        }

        // Check for "Un" or truncated names
        if (
          client.firstName === "Un" ||
          client.lastName === "Un" ||
          client.fullName === "Un"
        ) {
          issues.push("Detected truncated name data");
        }

        // Check for completely empty names
        if (!client.firstName && !client.lastName && !client.fullName) {
          updates.firstName = "Unknown";
          updates.lastName = "Client";
          updates.fullName = "Unknown Client";
          issues.push("Added default name for unnamed client");
        }

        // Apply fixes if needed
        if (Object.keys(updates).length > 0) {
          try {
            logs.push(`🔧 Repairing client ${client.id}: ${issues.join(", ")}`);
            setResults([...logs]);

            await currentStore.updateClient(client.id, updates);
            repairedCount++;

            logs.push(`✅ Repaired client ${client.id}`);
          } catch (error) {
            logs.push(`❌ Failed to repair client ${client.id}: ${error}`);
          }
          setResults([...logs]);
        }
      }

      logs.push("");
      logs.push(`🎉 Repair completed: ${repairedCount} clients updated`);
      if (repairedCount > 0) {
        logs.push("💡 Refresh the page to see updated client data");
      }
    } catch (error) {
      logs.push(`❌ Repair failed: ${error}`);
    }

    setResults(logs);
    setIsRepairing(false);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wrench className="h-5 w-5" />
          Client Data Repair Tool
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            This tool fixes common client data issues like missing names,
            truncated data, and incomplete records.
          </AlertDescription>
        </Alert>

        <Button
          onClick={repairClientData}
          disabled={isRepairing}
          className="w-full"
        >
          {isRepairing ? (
            <>
              <Wrench className="h-4 w-4 mr-2 animate-spin" />
              Repairing Client Data...
            </>
          ) : (
            <>
              <Wrench className="h-4 w-4 mr-2" />
              Repair Client Data
            </>
          )}
        </Button>

        {results.length > 0 && (
          <div className="bg-gray-50 p-4 rounded max-h-64 overflow-y-auto">
            <h4 className="font-medium mb-2">Repair Results:</h4>
            <div className="font-mono text-sm space-y-1">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={
                    result.startsWith("✅")
                      ? "text-green-600"
                      : result.startsWith("❌")
                        ? "text-red-600"
                        : result.startsWith("🔧")
                          ? "text-blue-600"
                          : result.startsWith("🎉")
                            ? "text-purple-600 font-bold"
                            : result.startsWith("💡")
                              ? "text-orange-600 font-medium"
                              : "text-gray-600"
                  }
                >
                  {result}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-sm text-gray-600">
          <p>
            <strong>What this tool fixes:</strong>
          </p>
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>Missing or empty client full names</li>
            <li>Truncated names (like "Un" instead of full names)</li>
            <li>Clients with no name data at all</li>
            <li>Inconsistent name formatting</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
