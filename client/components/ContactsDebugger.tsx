import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { AlertCircle, CheckCircle, Wrench } from "lucide-react";
import { DatabaseMigrations } from "../lib/databaseMigrations";
import { useStoreOrFallback } from "../lib/storeContext";

interface ContactsDebuggerProps {
  caseId?: string;
}

export function ContactsDebugger({ caseId }: ContactsDebuggerProps) {
  const [contactsSupport, setContactsSupport] = useState<
    "checking" | "database" | "fallback"
  >("checking");
  const [testResult, setTestResult] = useState<string>("");
  const { currentStore } = useStoreOrFallback();

  useEffect(() => {
    checkContactsSupport();
  }, []);

  const checkContactsSupport = async () => {
    try {
      const support = await DatabaseMigrations.initializeContactsSupport();
      setContactsSupport(support);
    } catch (error) {
      console.error("Failed to check contacts support:", error);
      setContactsSupport("fallback");
    }
  };

  const testContactSave = async () => {
    if (!caseId) {
      setTestResult("❌ No case ID provided for testing");
      return;
    }

    setTestResult("🔄 Testing contact save...");

    try {
      // Test updating case with contacts
      const testContacts = JSON.stringify([
        {
          id: "test-contact",
          name: "Test Contact",
          type: "Emergency",
          phone: "555-0123",
          email: "test@example.com",
          dateAdded: new Date().toISOString(),
        },
      ]);

      await currentStore.updateCase(caseId, {
        contacts: testContacts,
      });

      setTestResult("✅ Contact save test passed! Database contacts working.");
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      setTestResult(`❌ Contact save test failed: ${errorMsg}`);

      if (
        errorMsg.includes("contacts") &&
        errorMsg.includes("column") &&
        errorMsg.includes("does not exist")
      ) {
        setTestResult(
          `❌ Database missing contacts column. Run this SQL in Supabase dashboard:\n\nALTER TABLE cases ADD COLUMN contacts TEXT;`,
        );
      }
    }
  };

  const getStatusIcon = () => {
    switch (contactsSupport) {
      case "checking":
        return <Wrench className="h-5 w-5 text-yellow-500 animate-spin" />;
      case "database":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "fallback":
        return <AlertCircle className="h-5 w-5 text-orange-500" />;
    }
  };

  const getStatusMessage = () => {
    switch (contactsSupport) {
      case "checking":
        return "Checking contacts support...";
      case "database":
        return "Database contacts support enabled";
      case "fallback":
        return "Using fallback contacts storage (contacts will be saved locally)";
    }
  };

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStatusIcon()}
          Contacts System Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm">{getStatusMessage()}</div>

        {contactsSupport === "fallback" && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
            <div className="text-sm text-orange-800">
              <strong>Database setup needed:</strong> To save contacts
              permanently, run this SQL in your Supabase dashboard:
            </div>
            <code className="block mt-2 p-2 bg-orange-100 rounded text-xs">
              ALTER TABLE cases ADD COLUMN contacts TEXT;
            </code>
          </div>
        )}

        {caseId && (
          <div className="space-y-2">
            <Button onClick={testContactSave} variant="outline" size="sm">
              Test Contact Save
            </Button>
            {testResult && (
              <div className="text-xs bg-gray-50 p-2 rounded font-mono whitespace-pre-wrap">
                {testResult}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
