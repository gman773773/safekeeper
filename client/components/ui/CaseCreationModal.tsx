import { useState } from "react";
import { X, User, FileText, AlertTriangle, CheckCircle } from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { Textarea } from "./textarea";
import { useStoreOrFallback } from "@/lib/storeContext";

interface CaseCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseType?: "idco" | "private" | "general";
  onCaseCreated?: (newCase: any) => void;
}

const TEAM_MEMBERS = [
  "Claire",
  "Brad",
  "Kyana",
  "Adrianna",
  "Itzel",
  "Cole",
  "Other",
];

export function CaseCreationModal({
  isOpen,
  onClose,
  caseType = "general",
  onCaseCreated,
}: CaseCreationModalProps) {
  const { currentStore: dataStore } = useStoreOrFallback();
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string>("");

  const [formData, setFormData] = useState({
    clientName: "",
    clientEmail: "",
    caseTitle: "",
    caseType: caseType,
    assignedAttorney: "Claire",
    priority: "medium",
    description: "",
  });

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.clientName.trim()) {
      setCreateError("Client name is required");
      return false;
    }
    if (!formData.caseTitle.trim()) {
      setCreateError("Case title is required");
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;

    setIsCreating(true);
    setCreateError("");

    try {
      console.log("Creating case with data:", formData);

      // First create or find the client
      let clientId = `CLIENT-${Date.now()}`;

      // Check if client already exists
      const existingClients = await dataStore.getClients();
      const existingClient = existingClients.find(
        (c) =>
          (c.fullName || "").toLowerCase() ===
          formData.clientName.trim().toLowerCase(),
      );

      if (existingClient) {
        clientId = existingClient.id;
        console.log("Using existing client:", existingClient);
      } else {
        // Create new client
        const [firstName, ...lastNameParts] = formData.clientName
          .trim()
          .split(" ");
        const lastName = lastNameParts.join(" ") || firstName;

        const clientData = {
          firstName: firstName,
          lastName: lastName,
          email: formData.clientEmail || undefined,
          phone: undefined,
          status: "active" as const,
          clientType: "individual" as const,
          source: "Case Creation",
          assignedAttorney: formData.assignedAttorney,
          totalCases: 0,
          totalBilled: 0,
          outstandingBalance: 0,
          lastContact: new Date().toISOString().split("T")[0],
          notes: `Client created from case: ${formData.caseTitle}`,
        };

        console.log("Creating new client:", clientData);
        const newClient = await dataStore.addClient(clientData);
        if (newClient) {
          clientId = newClient.id;
          console.log("✅ Client created:", newClient);
        }
      }

      const caseData = {
        clientId: clientId,
        clientName: formData.clientName.trim(),
        caseTitle: formData.caseTitle.trim(),
        type: formData.caseType as "idco" | "private" | "general",
        assignedAttorney: formData.assignedAttorney,
        priority: formData.priority as "low" | "medium" | "high" | "urgent",
        description: formData.description.trim() || "",
        status: "intake",
        charges: [],
        // Add default values that can be edited later
        convictionDate: "",
        sentence: "",
        jurisdiction: "",
        courtName: "",
        ...(formData.caseType === "idco" && {
          idocNumber: "",
          facility: "",
          eligibilityStatus: "pending" as const,
        }),
        ...(formData.caseType === "private" && {
          retainerAmount: 0,
          hourlyRate: 0,
          totalBilled: 0,
          outstandingBalance: 0,
          clientTier: "standard" as const,
        }),
      };

      console.log("Creating case with final data:", caseData);
      const newCase = await dataStore.addCase(caseData);

      if (!newCase) {
        throw new Error(
          "Failed to create case - dataStore.addCase returned null",
        );
      }

      console.log("✅ Case created successfully:", newCase);

      // Call callback if provided
      if (onCaseCreated) {
        onCaseCreated(newCase);
      }

      // Reset form
      setFormData({
        clientName: "",
        clientEmail: "",
        caseTitle: "",
        caseType: caseType,
        assignedAttorney: "Claire",
        priority: "medium",
        description: "",
      });

      onClose();
    } catch (error) {
      const errorMsg =
        typeof error === "object"
          ? error?.message || JSON.stringify(error)
          : String(error);
      console.error("❌ Error creating case:", errorMsg);
      setCreateError(errorMsg);
    } finally {
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

  const getCaseTypeTitle = () => {
    switch (caseType) {
      case "idco":
        return "New IDCO Case";
      case "private":
        return "New Private Case";
      default:
        return "New Case";
    }
  };

  const getCaseTypeDescription = () => {
    switch (caseType) {
      case "idco":
        return "Create a new case for Immigrant Defenders Law Center";
      case "private":
        return "Create a new private client case";
      default:
        return "Create a new general case";
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto m-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {getCaseTypeTitle()}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {getCaseTypeDescription()}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-4">
          {/* Client Name */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Client Name *
            </label>
            <Input
              type="text"
              value={formData.clientName}
              onChange={(e) => updateFormData("clientName", e.target.value)}
              placeholder="Enter client full name"
              className="w-full"
            />
          </div>

          {/* Client Email */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Client Email
            </label>
            <Input
              type="email"
              value={formData.clientEmail}
              onChange={(e) => updateFormData("clientEmail", e.target.value)}
              placeholder="client@email.com"
              className="w-full"
            />
          </div>

          {/* Case Title */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Case Title *
            </label>
            <Input
              type="text"
              value={formData.caseTitle}
              onChange={(e) => updateFormData("caseTitle", e.target.value)}
              placeholder="Brief description of the case"
              className="w-full"
            />
          </div>

          {/* Assigned Attorney */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Assigned Attorney
            </label>
            <select
              value={formData.assignedAttorney}
              onChange={(e) =>
                updateFormData("assignedAttorney", e.target.value)
              }
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {TEAM_MEMBERS.map((attorney) => (
                <option key={attorney} value={attorney}>
                  {attorney}
                </option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium mb-1">Priority</label>
            <select
              value={formData.priority}
              onChange={(e) => updateFormData("priority", e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Initial Notes
            </label>
            <Textarea
              value={formData.description}
              onChange={(e) => updateFormData("description", e.target.value)}
              placeholder="Brief case notes or initial information..."
              rows={3}
              className="w-full"
            />
          </div>
        </div>

        {/* Error Display */}
        {createError && (
          <div className="p-4 bg-red-50 border-t border-red-200">
            <div className="flex items-center gap-2 text-sm text-red-600">
              <AlertTriangle className="h-4 w-4" />
              <span>
                <strong>Error:</strong> {createError}
              </span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t bg-muted/20">
          <div className="text-sm text-gray-600">
            * Required fields
            <br />
            <span className="text-xs">
              Additional details can be added after creation
            </span>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} disabled={isCreating}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={
                isCreating ||
                !formData.clientName.trim() ||
                !formData.caseTitle.trim()
              }
            >
              {isCreating ? "Creating..." : "Create Case"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
