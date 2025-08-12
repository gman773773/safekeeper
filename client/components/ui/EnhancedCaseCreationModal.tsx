import React, { useState } from "react";
import {
  X,
  User,
  FileText,
  AlertTriangle,
  CheckCircle,
  Scale,
  Gavel,
  Building,
  Users,
  ChevronDown,
} from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { Textarea } from "./textarea";
import { Badge } from "./badge";
import { Label } from "./label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card";
import { Separator } from "./separator";
import { useStoreOrFallback } from "@/lib/storeContext";

interface EnhancedCaseCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseType?: "idco" | "private" | "general";
  onCaseCreated?: (newCase: any) => void;
  prefilledData?: {
    clientName?: string;
    clientEmail?: string;
    caseTitle?: string;
  };
}

const TEAM_MEMBERS = [
  { value: "Claire", label: "Claire" },
  { value: "Brad", label: "Brad" },
  { value: "Kyana", label: "Kyana" },
  { value: "Adrianna", label: "Adrianna" },
  { value: "Itzel", label: "Itzel" },
  { value: "Cole", label: "Cole" },
  { value: "Isi", label: "Isi" },
  { value: "Grant", label: "Grant" },
  { value: "Other", label: "Other" },
];

const CASE_TYPES = [
  {
    value: "general",
    label: "General Legal Matter",
    description: "Standard legal cases and consultations",
    icon: Scale,
    color: "bg-gray-50 border-gray-200",
  },
  {
    value: "immigration",
    label: "Immigration Case",
    description: "Immigration law matters and proceedings",
    icon: Users,
    color: "bg-blue-50 border-blue-200",
  },
  {
    value: "criminal",
    label: "Criminal Defense",
    description: "Criminal defense and post-conviction relief",
    icon: Gavel,
    color: "bg-red-50 border-red-200",
  },
  {
    value: "civil",
    label: "Civil Litigation",
    description: "Civil lawsuits and disputes",
    icon: Building,
    color: "bg-green-50 border-green-200",
  },
];

const MOTION_TO_VACATE_TYPES = [
  {
    value: "idco",
    label: "IDCO Motion to Vacate",
    description:
      "Immigrant Defenders Law Center - Post-conviction relief for immigrants",
    icon: Users,
    color: "bg-blue-50 border-blue-200",
    features: [
      "Eligibility screening",
      "IDOC number tracking",
      "Facility management",
    ],
  },
  {
    value: "private",
    label: "Private Motion to Vacate",
    description: "Private client post-conviction relief services",
    icon: Scale,
    color: "bg-purple-50 border-purple-200",
    features: [
      "Premium service",
      "Retainer tracking",
      "Enhanced client portal",
    ],
  },
];

const PRIORITY_LEVELS = [
  { value: "low", label: "Low", color: "bg-green-100 text-green-800" },
  { value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-800" },
  { value: "high", label: "High", color: "bg-orange-100 text-orange-800" },
  { value: "urgent", label: "Urgent", color: "bg-red-100 text-red-800" },
];

export function EnhancedCaseCreationModal({
  isOpen,
  onClose,
  caseType = "general",
  onCaseCreated,
  prefilledData,
}: EnhancedCaseCreationModalProps) {
  const { currentStore: dataStore } = useStoreOrFallback();
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string>("");
  const [currentStep, setCurrentStep] = useState(1);

  const [formData, setFormData] = useState({
    // Client Information
    clientName: prefilledData?.clientName || "",
    clientEmail: prefilledData?.clientEmail || "",
    clientPhone: "",

    // Case Information
    caseTitle: prefilledData?.caseTitle || "",
    caseNumber: "",
    caseType: caseType,
    isMotionToVacate: false,
    motionToVacateType: "",

    // Case Details
    assignedAttorney: "Claire",
    priority: "medium",
    status: "intake",
    description: "",

    // Legal Details
    jurisdiction: "",
    courtName: "",
    charges: "",

    // IDCO Specific
    idocNumber: "",
    facility: "",

    // Private Specific
    retainerAmount: "",
    hourlyRate: "",
    clientTier: "standard",
  });

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear motion to vacate type if not motion to vacate
    if (field === "isMotionToVacate" && !value) {
      setFormData((prev) => ({ ...prev, motionToVacateType: "" }));
    }
  };

  const validateForm = () => {
    if (!formData.clientName.trim()) {
      setCreateError("Client name is required");
      return false;
    }
    if (!formData.caseTitle.trim()) {
      setCreateError("Case title is required");
    }
    if (formData.isMotionToVacate && !formData.motionToVacateType) {
      setCreateError("Please select motion to vacate type");
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;

    setIsCreating(true);
    setCreateError("");

    try {
      console.log("Creating enhanced case with data:", formData);

      // Create or find client
      let clientId = `CLIENT-${Date.now()}`;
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
        const [firstName, ...lastNameParts] = formData.clientName
          .trim()
          .split(" ");
        const lastName = lastNameParts.join(" ") || firstName;

        const clientData = {
          firstName: firstName,
          lastName: lastName,
          email: formData.clientEmail || undefined,
          phone: formData.clientPhone || undefined,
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

        const newClient = await dataStore.addClient(clientData);
        if (newClient) {
          clientId = newClient.id;
          console.log("✅ Client created:", newClient);
        }
      }

      // Determine final case type
      let finalCaseType = formData.caseType;
      if (formData.isMotionToVacate) {
        finalCaseType = formData.motionToVacateType;
      }

      const caseData = {
        clientId: clientId,
        clientName: formData.clientName.trim(),
        caseTitle: formData.caseTitle.trim(),
        caseNumber: formData.caseNumber.trim() || undefined,
        type: finalCaseType as
          | "idco"
          | "private"
          | "general"
          | "immigration"
          | "criminal"
          | "civil",
        assignedAttorney: formData.assignedAttorney,
        priority: formData.priority as "low" | "medium" | "high" | "urgent",
        status: formData.status,
        description: formData.description.trim() || "",
        jurisdiction: formData.jurisdiction.trim() || undefined,
        courtName: formData.courtName.trim() || undefined,
        charges: formData.charges ? [formData.charges.trim()] : [],

        // Motion to Vacate specific fields
        ...(formData.isMotionToVacate && {
          isMotionToVacate: true,
          motionToVacateType: formData.motionToVacateType,
        }),

        // IDCO specific fields
        ...(finalCaseType === "idco" && {
          idocNumber: formData.idocNumber.trim() || undefined,
          facility: formData.facility.trim() || undefined,
          eligibilityStatus: "pending" as const,
        }),

        // Private specific fields
        ...(finalCaseType === "private" && {
          retainerAmount: formData.retainerAmount
            ? Number(formData.retainerAmount)
            : 0,
          hourlyRate: formData.hourlyRate ? Number(formData.hourlyRate) : 0,
          totalBilled: 0,
          outstandingBalance: 0,
          clientTier: formData.clientTier as
            | "standard"
            | "premium"
            | "platinum",
        }),
      };

      console.log("Creating case with final data:", caseData);
      const newCase = await dataStore.addCase(caseData);

      if (!newCase) {
        throw new Error(
          "Failed to create case - dataStore.addCase returned null",
        );
      }

      console.log("✅ Enhanced case created successfully:", newCase);

      if (onCaseCreated) {
        onCaseCreated(newCase);
      }

      // Reset form
      setFormData({
        clientName: "",
        clientEmail: "",
        clientPhone: "",
        caseTitle: "",
        caseNumber: "",
        caseType: "general",
        isMotionToVacate: false,
        motionToVacateType: "",
        assignedAttorney: "Claire",
        priority: "medium",
        status: "intake",
        description: "",
        jurisdiction: "",
        courtName: "",
        charges: "",
        idocNumber: "",
        facility: "",
        retainerAmount: "",
        hourlyRate: "",
        clientTier: "standard",
      });

      setCurrentStep(1);
      onClose();
    } catch (error) {
      const errorMsg =
        typeof error === "object"
          ? error?.message || JSON.stringify(error)
          : String(error);
      console.error("❌ Error creating enhanced case:", errorMsg);
      setCreateError(errorMsg);
    } finally {
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Client Information</h3>

        <div className="space-y-4">
          <div>
            <Label htmlFor="clientName">Client Name *</Label>
            <Input
              id="clientName"
              value={formData.clientName}
              onChange={(e) => updateFormData("clientName", e.target.value)}
              placeholder="Full name of the client"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="clientEmail">Email</Label>
              <Input
                id="clientEmail"
                type="email"
                value={formData.clientEmail}
                onChange={(e) => updateFormData("clientEmail", e.target.value)}
                placeholder="client@example.com"
              />
            </div>
            <div>
              <Label htmlFor="clientPhone">Phone</Label>
              <Input
                id="clientPhone"
                value={formData.clientPhone}
                onChange={(e) => updateFormData("clientPhone", e.target.value)}
                placeholder="(555) 123-4567"
              />
            </div>
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="text-lg font-semibold mb-4">Case Information</h3>

        <div className="space-y-4">
          <div>
            <Label htmlFor="caseTitle">Case Title *</Label>
            <Input
              id="caseTitle"
              value={formData.caseTitle}
              onChange={(e) => updateFormData("caseTitle", e.target.value)}
              placeholder="Brief description of the case"
            />
          </div>

          <div>
            <Label htmlFor="caseNumber">Case Number (Optional)</Label>
            <Input
              id="caseNumber"
              value={formData.caseNumber}
              onChange={(e) => updateFormData("caseNumber", e.target.value)}
              placeholder="Court case number or internal reference"
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter a court docket number or internal case reference. If left
              blank, the system will use the Case ID.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Case Type Selection</h3>

        {/* Motion to Vacate Toggle */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-3">
            <input
              type="checkbox"
              id="isMotionToVacate"
              checked={formData.isMotionToVacate}
              onChange={(e) =>
                updateFormData("isMotionToVacate", e.target.checked)
              }
              className="rounded border-gray-300"
            />
            <Label htmlFor="isMotionToVacate" className="text-base font-medium">
              This is a Motion to Vacate case
            </Label>
          </div>

          {formData.isMotionToVacate && (
            <div className="pl-6 space-y-3">
              <p className="text-sm text-gray-600 mb-4">
                Select the type of Motion to Vacate service:
              </p>

              <div className="grid gap-3">
                {MOTION_TO_VACATE_TYPES.map((type) => {
                  const Icon = type.icon;
                  return (
                    <Card
                      key={type.value}
                      className={`cursor-pointer transition-all border-2 ${
                        formData.motionToVacateType === type.value
                          ? "border-blue-500 bg-blue-50"
                          : type.color
                      }`}
                      onClick={() =>
                        updateFormData("motionToVacateType", type.value)
                      }
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3">
                          <Icon className="h-6 w-6 mt-1 text-gray-600" />
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm">
                              {type.label}
                            </h4>
                            <p className="text-xs text-gray-600 mt-1">
                              {type.description}
                            </p>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {type.features.map((feature) => (
                                <Badge
                                  key={feature}
                                  variant="secondary"
                                  className="text-xs"
                                >
                                  {feature}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Regular Case Types */}
        {!formData.isMotionToVacate && (
          <div>
            <p className="text-sm text-gray-600 mb-4">
              Select the type of legal matter:
            </p>

            <div className="grid grid-cols-2 gap-3">
              {CASE_TYPES.map((type) => {
                const Icon = type.icon;
                return (
                  <Card
                    key={type.value}
                    className={`cursor-pointer transition-all border-2 ${
                      formData.caseType === type.value
                        ? "border-blue-500 bg-blue-50"
                        : type.color
                    }`}
                    onClick={() => updateFormData("caseType", type.value)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <Icon className="h-6 w-6 mt-1 text-gray-600" />
                        <div>
                          <h4 className="font-semibold text-sm">
                            {type.label}
                          </h4>
                          <p className="text-xs text-gray-600 mt-1">
                            {type.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Case Details</h3>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="assignedAttorney">Assigned Attorney</Label>
              <Select
                value={formData.assignedAttorney}
                onValueChange={(value) =>
                  updateFormData("assignedAttorney", value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEAM_MEMBERS.map((member) => (
                    <SelectItem key={member.value} value={member.value}>
                      <div className="flex flex-col">
                        <span>{member.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => updateFormData("priority", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_LEVELS.map((priority) => (
                    <SelectItem key={priority.value} value={priority.value}>
                      <Badge className={priority.color}>{priority.label}</Badge>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="description">Case Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => updateFormData("description", e.target.value)}
              placeholder="Detailed description of the case..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="jurisdiction">Jurisdiction</Label>
              <Input
                id="jurisdiction"
                value={formData.jurisdiction}
                onChange={(e) => updateFormData("jurisdiction", e.target.value)}
                placeholder="Federal, State, etc."
              />
            </div>
            <div>
              <Label htmlFor="courtName">Court Name</Label>
              <Input
                id="courtName"
                value={formData.courtName}
                onChange={(e) => updateFormData("courtName", e.target.value)}
                placeholder="Name of the court"
              />
            </div>
          </div>

          {/* IDCO Specific Fields */}
          {(formData.motionToVacateType === "idco" ||
            formData.caseType === "idco") && (
            <div className="border rounded-lg p-4 bg-blue-50">
              <h4 className="font-semibold text-sm mb-3">
                IDCO Specific Information
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="idocNumber">IDOC Number</Label>
                  <Input
                    id="idocNumber"
                    value={formData.idocNumber}
                    onChange={(e) =>
                      updateFormData("idocNumber", e.target.value)
                    }
                    placeholder="Illinois Department of Corrections number"
                  />
                </div>
                <div>
                  <Label htmlFor="facility">Facility</Label>
                  <Input
                    id="facility"
                    value={formData.facility}
                    onChange={(e) => updateFormData("facility", e.target.value)}
                    placeholder="Current facility/institution"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Private Specific Fields */}
          {(formData.motionToVacateType === "private" ||
            formData.caseType === "private") && (
            <div className="border rounded-lg p-4 bg-purple-50">
              <h4 className="font-semibold text-sm mb-3">
                Private Case Information
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="retainerAmount">Retainer Amount ($)</Label>
                  <Input
                    id="retainerAmount"
                    type="number"
                    value={formData.retainerAmount}
                    onChange={(e) =>
                      updateFormData("retainerAmount", e.target.value)
                    }
                    placeholder="5000"
                  />
                </div>
                <div>
                  <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                  <Input
                    id="hourlyRate"
                    type="number"
                    value={formData.hourlyRate}
                    onChange={(e) =>
                      updateFormData("hourlyRate", e.target.value)
                    }
                    placeholder="350"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Create New Case
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Step {currentStep} of 3 - Enhanced case creation with motion to
              vacate options
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Progress Indicator */}
        <div className="px-6 py-4 border-b">
          <div className="flex items-center space-x-4">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step === currentStep
                      ? "bg-blue-500 text-white"
                      : step < currentStep
                        ? "bg-green-500 text-white"
                        : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {step < currentStep ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    step
                  )}
                </div>
                {step < 3 && (
                  <div
                    className={`w-16 h-1 mx-2 ${
                      step < currentStep ? "bg-green-500" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-600">
            <span>Client & Case Info</span>
            <span>Case Type</span>
            <span>Details & Review</span>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-6">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </div>

        {/* Error Display */}
        {createError && (
          <div className="px-6 py-4 bg-red-50 border-t border-red-200">
            <div className="flex items-center text-sm text-red-600">
              <AlertTriangle className="h-4 w-4 mr-2" />
              <strong>Error:</strong> {createError}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t bg-gray-50">
          <div className="text-sm text-gray-600">
            {currentStep === 1 && "* Required fields"}
            {currentStep === 2 && "Select case type or motion to vacate option"}
            {currentStep === 3 && "Review and create case"}
          </div>
          <div className="flex gap-3">
            {currentStep > 1 && (
              <Button
                variant="outline"
                onClick={() => setCurrentStep(currentStep - 1)}
                disabled={isCreating}
              >
                Previous
              </Button>
            )}
            <Button variant="outline" onClick={onClose} disabled={isCreating}>
              Cancel
            </Button>
            {currentStep < 3 ? (
              <Button
                onClick={() => setCurrentStep(currentStep + 1)}
                disabled={
                  !formData.clientName.trim() || !formData.caseTitle.trim()
                }
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleCreate}
                disabled={
                  isCreating ||
                  !formData.clientName.trim() ||
                  !formData.caseTitle.trim()
                }
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isCreating ? "Creating..." : "Create Case"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
