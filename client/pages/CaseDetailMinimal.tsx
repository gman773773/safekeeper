import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStoreOrFallback } from "@/lib/storeContext";
import { Case } from "@/lib/dataStore";

export default function CaseDetailMinimal() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentStore } = useStoreOrFallback();

  const [case_, setCase] = useState<Case | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  console.log("🆔 CaseDetailMinimal component mounted with ID:", id);

  useEffect(() => {
    const loadCaseData = async () => {
      if (!id) {
        console.log("❌ No case ID provided");
        setError("No case ID provided");
        setLoading(false);
        return;
      }

      console.log("🔍 Loading case data for ID:", id);
      setLoading(true);
      setError(null);

      try {
        const caseData = await currentStore.getCase(id);
        console.log("📁 Case data loaded:", caseData);

        if (!caseData) {
          console.log("❌ No case found with ID:", id);
          const allCases = await currentStore.getCases();
          console.log(
            "📋 Available case IDs:",
            allCases.map((c) => c.id),
          );
          setError(`Case not found: ${id}`);
        } else {
          setCase(caseData);
        }
      } catch (error) {
        console.error("�� Error loading case data:", error);
        setError(
          `Error loading case data: ${error instanceof Error ? error.message : String(error)}`,
        );
      } finally {
        setLoading(false);
      }
    };

    loadCaseData();
  }, [id, currentStore]);

  // Show error state if there's an error
  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-red-600">
            Error Loading Case
          </h3>
          <p className="text-gray-500 mb-4">{error}</p>
          <div className="flex gap-2 justify-center">
            <Button onClick={() => navigate("/cases")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Cases
            </Button>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Refresh Page
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading case details...</p>
        </div>
      </div>
    );
  }

  if (!case_) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Case not found</h3>
          <p className="text-gray-500 mb-4">
            Case ID "{id}" could not be found. Check the browser console for
            debugging information.
          </p>
          <div className="flex gap-2 justify-center">
            <Button onClick={() => navigate("/cases")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Cases
            </Button>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Refresh Page
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/cases")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {case_.caseTitle || "Untitled Case"}
            </h1>
            <p className="text-gray-600">Case ID: {case_.id}</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="bg-white rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Case Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Client Name
              </label>
              <p className="text-gray-900">
                {case_.clientName || "Not specified"}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Case Number
              </label>
              <p className="text-gray-900 font-mono">
                {case_.id || "Not assigned"}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <p className="text-gray-900">{case_.status || "Not specified"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Assigned Attorney
              </label>
              <p className="text-gray-900">
                {case_.assignedAttorney || "Not specified"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
