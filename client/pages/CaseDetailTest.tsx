import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CaseDetailTest() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  console.log("🧪 CaseDetailTest component loaded with ID:", id);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/cases")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Test Case Detail Page</h1>
            <p className="text-gray-600">Case ID: {id}</p>
          </div>
        </div>
        <div className="bg-white rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Debug Information</h2>
          <p>✅ Component rendered successfully</p>
          <p>✅ Case ID parameter: {id}</p>
          <p>✅ Navigation working</p>
          <Button onClick={() => navigate("/cases")} className="mt-4">
            Back to Cases
          </Button>
        </div>
      </div>
    </div>
  );
}
