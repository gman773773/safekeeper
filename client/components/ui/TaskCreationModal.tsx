import React, { useState, useEffect } from "react";
import {
  X,
  Calendar,
  User,
  Clock,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { Button } from "./button";
import { Badge } from "./badge";
import { Input } from "./input";
import { Textarea } from "./textarea";
import { useStoreOrFallback } from "@/lib/storeContext";
import { Case } from "@/lib/dataStore";

interface TaskCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseId?: string;
  relatedCase?: Case;
  onTaskCreated?: (task: any) => void;
}

const TEAM_MEMBERS = [
  "Claire",
  "Brad",
  "Kyana",
  "Adrianna",
  "Itzel",
  "Cole",
  "Isi",
  "Grant",
];

const PRIORITIES = [
  { value: "low", label: "Low", color: "bg-green-100 text-green-800" },
  { value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-800" },
  { value: "high", label: "High", color: "bg-orange-100 text-orange-800" },
  { value: "urgent", label: "Urgent", color: "bg-red-100 text-red-800" },
];

export function TaskCreationModal({
  isOpen,
  onClose,
  caseId,
  relatedCase,
  onTaskCreated,
}: TaskCreationModalProps) {
  const { currentStore } = useStoreOrFallback();
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string>("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    assignedTo: "Claire",
    caseId: caseId || "",
    dueDate: "",
    estimatedHours: "",
  });

  // Update caseId when prop changes
  useEffect(() => {
    if (caseId) {
      setFormData((prev) => ({ ...prev, caseId }));
      console.log("���� TaskModal: caseId updated to:", caseId);
    }
  }, [caseId]);

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      setCreateError("Task title is required");
      return;
    }

    setIsCreating(true);
    setCreateError("");

    try {
      console.log("🚀 TASK CREATION DEBUG:");
      console.log("📋 Form data:", formData);
      console.log("📋 Case ID from props:", caseId);
      console.log("📋 Related case:", relatedCase);

      const taskData = {
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        status: "pending" as const,
        priority: formData.priority as "low" | "medium" | "high" | "urgent",
        assignedTo: formData.assignedTo,
        createdBy: "Claire",
        caseId: formData.caseId || caseId || undefined, // Use prop as fallback
        dueDate: formData.dueDate || undefined,
        estimatedHours: formData.estimatedHours
          ? Number(formData.estimatedHours)
          : undefined,
        billable: false,
      };

      console.log("🔍 FINAL TASK DATA BEING SENT:");
      console.log("📋 Task data:", taskData);
      console.log(
        "📋 CaseId check:",
        taskData.caseId ? "✅ Present" : "❌ MISSING!",
      );

      if (!taskData.caseId) {
        throw new Error(
          "Critical Error: No caseId provided for task creation!",
        );
      }

      const newTask = await currentStore.addTask(taskData);

      if (!newTask) {
        throw new Error("Failed to create task");
      }

      console.log("✅ Task created successfully:", newTask);

      // Call callback if provided
      if (onTaskCreated) {
        onTaskCreated(newTask);
      }

      // Reset form
      setFormData({
        title: "",
        description: "",
        priority: "medium",
        assignedTo: "Claire",
        caseId: caseId || "",
        dueDate: "",
        estimatedHours: "",
      });

      onClose();
    } catch (error) {
      const errorMsg =
        typeof error === "object"
          ? error?.message || JSON.stringify(error)
          : String(error);
      console.error("❌ Error creating task:", errorMsg);
      setCreateError(errorMsg);
    } finally {
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

  const selectedPriority = PRIORITIES.find(
    (p) => p.value === formData.priority,
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Create New Task
            </h2>
            {relatedCase && (
              <p className="text-sm text-gray-600 mt-1">
                For case: {relatedCase.caseTitle}
              </p>
            )}
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-6">
          {/* Task Title */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Task Title *
            </label>
            <Input
              type="text"
              value={formData.title}
              onChange={(e) => updateFormData("title", e.target.value)}
              placeholder="e.g., Review client documents, Draft motion, File paperwork..."
              className="w-full"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Description
            </label>
            <Textarea
              value={formData.description}
              onChange={(e) => updateFormData("description", e.target.value)}
              placeholder="Additional details about this task..."
              rows={3}
              className="w-full"
            />
          </div>

          {/* Priority and Assignment Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => updateFormData("priority", e.target.value)}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </select>
              {selectedPriority && (
                <div className="mt-2">
                  <Badge className={selectedPriority.color}>
                    {selectedPriority.label}
                  </Badge>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Assigned To
              </label>
              <select
                value={formData.assignedTo}
                onChange={(e) => updateFormData("assignedTo", e.target.value)}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {TEAM_MEMBERS.map((member) => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Due Date and Hours Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Due Date</label>
              <Input
                type="date"
                value={formData.dueDate}
                onChange={(e) => updateFormData("dueDate", e.target.value)}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Estimated Hours
              </label>
              <Input
                type="number"
                step="0.5"
                min="0"
                value={formData.estimatedHours}
                onChange={(e) =>
                  updateFormData("estimatedHours", e.target.value)
                }
                placeholder="e.g., 2.5"
                className="w-full"
              />
            </div>
          </div>

          {/* Case Selection (if not pre-selected) */}
          {!caseId && (
            <div>
              <label className="block text-sm font-medium mb-2">
                Related Case (Optional)
              </label>
              <Input
                type="text"
                value={formData.caseId}
                onChange={(e) => updateFormData("caseId", e.target.value)}
                placeholder="Enter case ID if this task is related to a specific case"
                className="w-full"
              />
            </div>
          )}
        </div>

        {/* Error Display */}
        {createError && (
          <div className="p-4 bg-red-50 border-t border-red-200">
            <div className="text-sm text-red-600">
              <strong>Error:</strong> {createError}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t bg-muted/20">
          <div className="text-sm text-gray-600">* Required fields</div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} disabled={isCreating}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isCreating || !formData.title.trim()}
            >
              {isCreating ? "Creating..." : "Create Task"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
