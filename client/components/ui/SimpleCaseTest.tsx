import React, { useState } from "react";
import { Button } from "./button";
import { useStoreOrFallback } from "@/lib/storeContext";

export function SimpleCaseTest() {
  const { currentStore } = useStoreOrFallback();
  const [isCreating, setIsCreating] = useState(false);
  const [result, setResult] = useState<string>("");

  const testCreateCase = async () => {
    setIsCreating(true);
    setResult("");

    try {
      const testCase = {
        clientName: "Test Client",
        clientEmail: "test@example.com",
        clientPhone: "555-1234",
        caseTitle: "Test Case " + Date.now(),
        caseType: "general",
        charges: [],
        assignedAttorney: "Test Attorney",
        priority: "medium",
        status: "active",
        retainerAmount: "5000",
        hourlyRate: "300",
      };

      console.log("Creating test case:", testCase);
      const newCase = await currentStore.addCase(testCase);

      if (newCase) {
        setResult(
          `✅ SUCCESS: Created case "${newCase.case_title}" with ID: ${newCase.id}`,
        );
      } else {
        setResult("❌ FAILED: No case returned");
      }
    } catch (error) {
      const errorMsg =
        typeof error === "object"
          ? error?.message || JSON.stringify(error)
          : String(error);
      setResult(`❌ ERROR: ${errorMsg}`);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-card">
      <h3 className="font-semibold mb-3">🧪 Case Creation Test</h3>
      <Button
        onClick={testCreateCase}
        disabled={isCreating}
        variant="outline"
        className="mb-3"
      >
        {isCreating ? "Creating..." : "Test Create Case"}
      </Button>
      {result && (
        <div
          className={`p-2 rounded text-sm ${result.includes("SUCCESS") ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
        >
          {result}
        </div>
      )}
    </div>
  );
}
