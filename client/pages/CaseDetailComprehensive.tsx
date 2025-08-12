import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ContactsDebugger } from "../components/ContactsDebugger";
import {
  ArrowLeft,
  Download,
  Settings,
  Calendar,
  FileText,
  CheckSquare,
  Users,
  Clock,
  Phone,
  Mail,
  Edit,
  Plus,
  MoreHorizontal,
  User,
  Building,
  AlertTriangle,
  CheckCircle,
  Eye,
  MessageSquare,
  Paperclip,
  Activity,
  ChevronRight,
  Upload,
  Save,
  Trash2,
  Send,
  Bug,
  ExternalLink,
  Folder,
  Target,
  TrendingUp,
  Calendar as CalendarIcon,
  Files,
  Copy,
  X,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useStoreOrFallback } from "@/lib/storeContext";
import { useCaseUpdater } from "@/hooks/useCaseRefresh";
// import { useSafeCaseContactSync } from "@/hooks/useSafeContactSync"; // Temporarily disabled
import { Case, Task, Client } from "@/lib/dataStore";
import { CaseDetailErrorBoundary } from "@/components/CaseDetailErrorBoundary";
import { TaskCreationModal } from "@/components/ui/TaskCreationModal";
import { PersistentTaskManager } from "@/components/ui/PersistentTaskManager";
import { EnhancedPersistentTaskManager } from "@/components/ui/EnhancedPersistentTaskManager";
import { WorkingTaskManager } from "@/components/ui/WorkingTaskManager";

const TAB_OPTIONS = [
  { id: "overview", label: "Overview", icon: Eye },
  { id: "timeline", label: "Timeline & Tasks", icon: Activity },
  { id: "legal-info", label: "Legal Information", icon: Building },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "contacts", label: "Contacts", icon: Users },
];

const TEAM_MEMBERS = [
  "Claire",
  "Brad",
  "Kyana",
  "Adrianna",
  "Itzel",
  "Cole",
  "Other",
];

const CASE_TYPES = [
  { value: "motion-to-vacate", label: "Motion to Vacate" },
  { value: "motion-to-reopen", label: "Motion to Reopen" },
  { value: "removal-proceedings", label: "Removal Proceedings" },
  { value: "u-visa", label: "U Visa" },
  { value: "uscis-filings", label: "USCIS Filings" },
  { value: "asylum", label: "Asylum" },
  { value: "family-petition", label: "Family Petition" },
  { value: "naturalization", label: "Naturalization" },
  { value: "other", label: "Other" },
];

const PRIORITIES = [
  { value: "low", label: "Low", color: "bg-green-100 text-green-800" },
  { value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-800" },
  { value: "high", label: "High", color: "bg-orange-100 text-orange-800" },
  { value: "urgent", label: "Urgent", color: "bg-red-100 text-red-800" },
];

const STATUSES = [
  { value: "intake", label: "Intake", color: "bg-purple-100 text-purple-800" },
  { value: "active", label: "Active", color: "bg-blue-100 text-blue-800" },
  {
    value: "motion-filed",
    label: "Motion Filed",
    color: "bg-indigo-100 text-indigo-800",
  },
  {
    value: "under-review",
    label: "Under Review",
    color: "bg-yellow-100 text-yellow-800",
  },
  {
    value: "awaiting-decision",
    label: "Awaiting Decision",
    color: "bg-orange-100 text-orange-800",
  },
  {
    value: "approved",
    label: "Approved",
    color: "bg-green-100 text-green-800",
  },
  { value: "denied", label: "Denied", color: "bg-red-100 text-red-800" },
  { value: "closed", label: "Closed", color: "bg-gray-100 text-gray-800" },
];

function CaseDetailComprehensiveContent() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentStore } = useStoreOrFallback();
  const { updateCase } = useCaseUpdater();

  // Contact sync functionality - temporarily disabled to prevent crashes
  // TODO: Re-enable once contact sync issues are resolved
  const updateContactFromCase = async (caseData: any) => {
    console.log("⚠️ Contact sync temporarily disabled");
    // Fallback: just update the case normally
    await updateCase(case_?.id || "", caseData);
  };

  const [activeTab, setActiveTab] = useState("overview");
  const [case_, setCase] = useState<Case | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editableCase, setEditableCase] = useState<Partial<Case>>({});
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  // Old task editing states - keeping for backward compatibility
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<any>(null);

  console.log("🆔 CaseDetailComprehensive component mounted with ID:", id);

  // Refresh tasks when returning to this case
  const refreshTasks = async () => {
    if (!id) return;
    try {
      console.log("🔄 Refreshing tasks for case:", id);
      const allTasks = await currentStore.getTasks();
      const caseTasks = allTasks.filter((task) => task.caseId === id);
      console.log("�� Refreshed tasks:", caseTasks.length);
      setTasks(caseTasks);
    } catch (error) {
      console.error("Error refreshing tasks:", error);
    }
  };

  // Refresh documents when returning to this case
  const refreshDocuments = async () => {
    if (!id) return;
    try {
      console.log("🔄 Refreshing documents for case:", id);
      const allDocuments = await currentStore.getDocuments();
      const caseDocuments = allDocuments.filter((doc) => doc.caseId === id);
      console.log("🔄 Refreshed documents:", caseDocuments.length);
      setDocuments(caseDocuments);
    } catch (error) {
      console.error("Error refreshing documents:", error);
    }
  };

  // Force save all local tasks to database
  const forceSaveAllTasks = async () => {
    if (!case_?.id) {
      alert("❌ No case ID available");
      return;
    }

    try {
      console.log("💾 FORCE SAVING ALL TASKS...");
      let savedCount = 0;
      let errorCount = 0;

      for (const task of tasks) {
        try {
          // Check if task exists in database
          const allDbTasks = await currentStore.getTasks();
          const existsInDb = allDbTasks.find((t) => t.id === task.id);

          if (!existsInDb) {
            console.log(`💾 Saving missing task: ${task.title}`);
            // Create new task with explicit caseId
            const taskData = {
              title: task.title,
              description: task.description,
              status: task.status || "pending",
              priority: task.priority || "medium",
              assignedTo: task.assignedTo || "Claire",
              createdBy: task.createdBy || "Claire",
              caseId: case_.id, // Force the correct caseId
              dueDate: task.dueDate,
              estimatedHours: task.estimatedHours,
              billable: task.billable || false,
            };

            const newTask = await currentStore.addTask(taskData);
            if (newTask) {
              savedCount++;
              console.log(`✅ Force saved task: ${task.title}`);
            }
          } else {
            console.log(`✅ Task already exists: ${task.title}`);
          }
        } catch (taskError) {
          console.error(`❌ Failed to save task ${task.title}:`, taskError);
          errorCount++;
        }
      }

      alert(
        `💾 Force save complete!\n✅ Saved: ${savedCount}\n❌ Errors: ${errorCount}`,
      );

      // Refresh tasks after force save
      refreshTasks();
    } catch (error) {
      console.error("❌ Force save failed:", error);
      alert(`❌ Force save failed: ${error.message}`);
    }
  };

  // Quick task creation function
  const createQuickTask = async () => {
    if (!case_?.id) {
      alert("❌ No case ID available");
      return;
    }

    const title = prompt("Enter task title:");
    if (!title) return;

    try {
      console.log("⚡ Creating quick task...");
      const taskData = {
        title: title.trim(),
        description: "Quick task created directly",
        status: "pending",
        priority: "medium",
        assignedTo: "Claire",
        createdBy: "Claire",
        caseId: case_.id,
        billable: false,
      };

      console.log("⚡ Quick task data:", taskData);

      const newTask = await currentStore.addTask(taskData);
      if (newTask) {
        console.log("⚡ ✅ Quick task created:", newTask);
        setTasks((prev) => [...prev, newTask]);
        alert(`✅ Quick task "${title}" created successfully!`);

        // Verify it was saved
        setTimeout(async () => {
          const allTasks = await currentStore.getTasks();
          const found = allTasks.find((t) => t.id === newTask.id);
          console.log(
            "⚡ Verification:",
            found ? "✅ Found in DB" : "❌ NOT in DB",
          );
        }, 1000);
      } else {
        alert("❌ Failed to create quick task");
      }
    } catch (error) {
      console.error("��� Quick task creation failed:", error);
      alert(`❌ Quick task failed: ${error.message}`);
    }
  };

  useEffect(() => {
    const loadCaseData = async () => {
      if (!id) {
        console.log("❌ No case ID provided");
        setError("No case ID provided");
        return;
      }

      console.log("🔍 Loading case data for ID:", id);
      setLoading(true);
      setError(null);

      // Test database connectivity
      console.log("🔍 TESTING DATABASE CONNECTIVITY...");
      try {
        const connectivityTest = await currentStore.getTasks();
        console.log(
          "✅ Database connectivity test:",
          connectivityTest.length,
          "tasks found",
        );
      } catch (connectError) {
        console.error("❌ Database connectivity test failed:", connectError);
      }

      try {
        // Load case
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
          setEditableCase(caseData);
        }

        // Load client if case has client
        if (caseData?.clientId) {
          const clientData = await currentStore.getClient(caseData.clientId);
          setClient(clientData);
        }

        // Load case tasks with fallback
        try {
          console.log("🔍 Loading tasks for case ID:", id);
          const allTasks = await currentStore.getTasks();
          console.log("📋 All tasks loaded:", allTasks.length, allTasks);
          const caseTasks = allTasks.filter((task) => task.caseId === id);
          console.log(
            "📋 Case-specific tasks found:",
            caseTasks.length,
            caseTasks,
          );
          console.log(
            "📋 DEBUG: Task caseIds:",
            allTasks.map((t) => ({
              id: t.id,
              caseId: t.caseId,
              title: t.title,
            })),
          );
          setTasks(caseTasks);
        } catch (taskError) {
          console.warn(
            "⚠️ Tasks failed to load, continuing without tasks:",
            taskError,
          );
          setTasks([]); // Fallback to empty array
        }

        // Load case documents with fallback
        try {
          console.log("🔍 Loading documents for case ID:", id);
          const allDocuments = await currentStore.getDocuments();
          console.log(
            "📁 All documents loaded:",
            allDocuments.length,
            allDocuments,
          );
          const caseDocuments = allDocuments.filter((doc) => doc.caseId === id);
          console.log(
            "📁 Case-specific documents found:",
            caseDocuments.length,
            caseDocuments,
          );
          console.log(
            "📁 DEBUG: Document caseIds:",
            allDocuments.map((d) => ({
              id: d.id,
              caseId: d.caseId,
              title: d.title,
            })),
          );
          setDocuments(caseDocuments);
        } catch (docError) {
          console.warn(
            "⚠️ Documents failed to load, continuing without documents:",
            docError,
          );
          setDocuments([]); // Fallback to empty array
        }
      } catch (error) {
        console.error("❌ Error loading case data:", error);
        setError(
          `Error loading case data: ${error instanceof Error ? error.message : String(error)}`,
        );
      } finally {
        setLoading(false);
      }
    };

    loadCaseData();
  }, [id, currentStore]);

  // Refresh tasks when user returns to this page/tab
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && id) {
        console.log("👁️ Page became visible, refreshing data");
        refreshTasks();
        refreshDocuments();
      }
    };

    const handleFocus = () => {
      if (id) {
        console.log("🎯 Window focused, refreshing data");
        refreshTasks();
        refreshDocuments();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, [id]);

  const handleSaveCase = async () => {
    if (!case_?.id) {
      alert("No case ID found - cannot save");
      return;
    }

    setSaveStatus("saving");
    try {
      console.log("💾 Saving case with data:", editableCase);
      console.log("💾 Original case data:", case_);

      // Use the regular updater hook for all updates
      const updatedCase = await updateCase(case_.id, editableCase);
      console.log("💾 Updated case returned from server:", updatedCase);

      if (updatedCase) {
        setCase(updatedCase);
        setEditableCase(updatedCase);
      } else {
        // Fallback: merge the changes
        setCase({ ...case_, ...editableCase });
      }

      setIsEditing(false);
      setSaveStatus("saved");

      // The useCaseUpdater hook automatically handles broadcasting the changes
      console.log("🔄 Case saved successfully - real-time sync triggered");

      // Reset save status after 2 seconds
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (error) {
      console.error("Error saving case:", error);
      setSaveStatus("error");
      alert(
        "❌ Error saving case: " +
          (error instanceof Error ? error.message : String(error)),
      );
    }
  };

  const handleFieldChange = (field: string, value: any) => {
    setEditableCase((prev) => ({ ...prev, [field]: value }));
  };

  const handleDeleteCase = async () => {
    if (!case_?.id) {
      alert("No case ID found - cannot delete");
      return;
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to delete this case?\n\n` +
        `Case: ${case_.caseTitle}\n` +
        `Client: ${case_.clientName}\n\n` +
        `This action cannot be undone.`,
    );

    if (!confirmDelete) return;

    try {
      console.log("🗑️ Deleting case:", case_.id);
      const success = await currentStore.deleteCase(case_.id);

      if (success) {
        console.log("✅ Case deleted successfully");
        alert("Case deleted successfully");
        navigate("/cases"); // Navigate back to cases list
      } else {
        alert("Failed to delete case");
      }
    } catch (error) {
      console.error("Error deleting case:", error);
      alert(
        "❌ Error deleting case: " +
          (error instanceof Error ? error.message : String(error)),
      );
    }
  };

  // Share functionality removed as requested

  const exportToPDF = () => {
    if (!case_) {
      alert("No case data available to export");
      return;
    }

    // Create a printable version of the case details
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Please allow pop-ups to export case details");
      return;
    }

    const caseContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Case Report - ${case_.caseTitle || "Untitled Case"}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            margin: 20px;
            color: #333;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .section {
            margin-bottom: 25px;
            page-break-inside: avoid;
          }
          .section-title {
            font-size: 18px;
            font-weight: bold;
            color: #2563eb;
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 5px;
            margin-bottom: 15px;
          }
          .field {
            margin-bottom: 8px;
          }
          .field-label {
            font-weight: bold;
            display: inline-block;
            width: 150px;
          }
          .field-value {
            color: #555;
          }
          .task-item, .event-item, .doc-item {
            margin-left: 20px;
            margin-bottom: 5px;
            font-size: 14px;
          }
          .footer {
            margin-top: 40px;
            text-align: center;
            font-size: 12px;
            color: #666;
            border-top: 1px solid #e5e7eb;
            padding-top: 20px;
          }
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Case Report</h1>
          <h2>${case_.caseTitle || "Untitled Case"}</h2>
          <p>Generated on: ${new Date().toLocaleDateString()}</p>
        </div>

        <div class="section">
          <div class="section-title">CASE INFORMATION</div>
          <div class="field"><span class="field-label">Case Title:</span> <span class="field-value">${case_.caseTitle || "N/A"}</span></div>
          <div class="field"><span class="field-label">Case Number:</span> <span class="field-value">${case_.caseNumber || "N/A"}</span></div>
          <div class="field"><span class="field-label">Case Type:</span> <span class="field-value">${case_.type || "N/A"}</span></div>
          <div class="field"><span class="field-label">Status:</span> <span class="field-value">${case_.status || "N/A"}</span></div>
          <div class="field"><span class="field-label">Priority:</span> <span class="field-value">${case_.priority || "N/A"}</span></div>
          <div class="field"><span class="field-label">Created Date:</span> <span class="field-value">${case_.createdDate ? new Date(case_.createdDate).toLocaleDateString() : "N/A"}</span></div>
          <div class="field"><span class="field-label">Last Updated:</span> <span class="field-value">${case_.updatedAt ? new Date(case_.updatedAt).toLocaleDateString() : "N/A"}</span></div>
        </div>

        <div class="section">
          <div class="section-title">CLIENT INFORMATION</div>
          <div class="field"><span class="field-label">Client Name:</span> <span class="field-value">${case_.clientName || "N/A"}</span></div>
          <div class="field"><span class="field-label">Client Email:</span> <span class="field-value">${case_.clientEmail || "N/A"}</span></div>
          <div class="field"><span class="field-label">Client Phone:</span> <span class="field-value">${case_.clientPhone || "N/A"}</span></div>
          <div class="field"><span class="field-label">Client Address:</span> <span class="field-value">${case_.clientAddress || "N/A"}</span></div>
        </div>

        <div class="section">
          <div class="section-title">LEGAL TEAM</div>
          <div class="field"><span class="field-label">Assigned Attorney:</span> <span class="field-value">${case_.assignedAttorney || "N/A"}</span></div>
          <div class="field"><span class="field-label">Lead Attorney:</span> <span class="field-value">${case_.leadAttorney || "N/A"}</span></div>
          <div class="field"><span class="field-label">Paralegal:</span> <span class="field-value">${case_.paralegal || "N/A"}</span></div>
        </div>

        <div class="section">
          <div class="section-title">CASE DETAILS</div>
          <div class="field"><span class="field-label">Description:</span> <span class="field-value">${case_.description || "No description provided"}</span></div>
          <div class="field"><span class="field-label">Case Summary:</span> <span class="field-value">${case_.caseSummary || "No summary provided"}</span></div>
          <div class="field"><span class="field-label">Legal Issues:</span> <span class="field-value">${case_.legalIssues || "No legal issues documented"}</span></div>
          <div class="field"><span class="field-label">Court:</span> <span class="field-value">${case_.court || "N/A"}</span></div>
          <div class="field"><span class="field-label">Judge:</span> <span class="field-value">${case_.judge || "N/A"}</span></div>
          <div class="field"><span class="field-label">Opposing Counsel:</span> <span class="field-value">${case_.opposingCounsel || "N/A"}</span></div>
        </div>

        <div class="section">
          <div class="section-title">PROGRESS & TIMELINE</div>
          <div class="field"><span class="field-label">Current Phase:</span> <span class="field-value">${case_.currentPhase || "N/A"}</span></div>
          <div class="field"><span class="field-label">Next Step:</span> <span class="field-value">${case_.nextStep || "No next step defined"}</span></div>
          <div class="field"><span class="field-label">Next Court Date:</span> <span class="field-value">${case_.nextCourtDate ? new Date(case_.nextCourtDate).toLocaleDateString() : "N/A"}</span></div>
          <div class="field"><span class="field-label">Estimated Resolution:</span> <span class="field-value">${case_.estimatedResolution || "N/A"}</span></div>
        </div>

        ${
          caseRelatedTasks && caseRelatedTasks.length > 0
            ? `
        <div class="section">
          <div class="section-title">TASKS SUMMARY</div>
          <div class="field"><span class="field-label">Total Tasks:</span> <span class="field-value">${caseRelatedTasks.length}</span></div>
          <div class="field"><span class="field-label">Completed:</span> <span class="field-value">${caseRelatedTasks.filter((t) => t.status === "completed").length}</span></div>
          <div class="field"><span class="field-label">Pending:</span> <span class="field-value">${caseRelatedTasks.filter((t) => t.status !== "completed").length}</span></div>
          ${caseRelatedTasks
            .filter((t) => t.status !== "completed")
            .slice(0, 10)
            .map(
              (task) =>
                `<div class="task-item">• ${task.title} (${task.status}) - Due: ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}</div>`,
            )
            .join("")}
        </div>
        `
            : ""
        }

        ${
          caseRelatedEvents && caseRelatedEvents.length > 0
            ? `
        <div class="section">
          <div class="section-title">EVENTS SUMMARY</div>
          <div class="field"><span class="field-label">Total Events:</span> <span class="field-value">${caseRelatedEvents.length}</span></div>
          <div class="field"><span class="field-label">Upcoming:</span> <span class="field-value">${caseRelatedEvents.filter((e) => new Date(e.startDate) > new Date()).length}</span></div>
          ${caseRelatedEvents
            .filter((e) => new Date(e.startDate) > new Date())
            .slice(0, 5)
            .map(
              (event) =>
                `<div class="event-item">• ${event.title} - ${new Date(event.startDate).toLocaleDateString()} ${event.location ? `at ${event.location}` : ""}</div>`,
            )
            .join("")}
        </div>
        `
            : ""
        }

        ${
          caseRelatedDocuments && caseRelatedDocuments.length > 0
            ? `
        <div class="section">
          <div class="section-title">DOCUMENTS SUMMARY</div>
          <div class="field"><span class="field-label">Total Documents:</span> <span class="field-value">${caseRelatedDocuments.length}</span></div>
          ${caseRelatedDocuments
            .slice(0, 15)
            .map(
              (doc) =>
                `<div class="doc-item">• ${doc.title || doc.fileName} (${doc.type || "Unknown type"}) - ${doc.uploadedDate ? new Date(doc.uploadedDate).toLocaleDateString() : "Unknown date"}</div>`,
            )
            .join("")}
        </div>
        `
            : ""
        }

        <div class="footer">
          <p>Case Report generated by Legal Case Management System</p>
          <p>Generated on: ${new Date().toLocaleString()}</p>
        </div>

        <div class="no-print" style="margin-top: 30px; text-align: center;">
          <button onclick="window.print()" style="background: #2563eb; color: white; padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; margin: 5px;">Print to PDF</button>
          <button onclick="window.close()" style="background: #6b7280; color: white; padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; margin: 5px;">Close</button>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(caseContent);
    printWindow.document.close();

    // Auto-focus the print window and trigger print dialog
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 500);

    alert(
      "✅ Case report opened in new window. Use your browser's print function to save as PDF.",
    );
  };

  // Fallback text export function
  const exportCaseAsText = () => {
    try {
      const caseData = [
        `CASE REPORT: ${case_.caseTitle || "Untitled Case"}`,
        `Generated on: ${new Date().toLocaleDateString()}`,
        ``,
        `CASE INFORMATION:`,
        `Case Title: ${case_.caseTitle || "N/A"}`,
        `Case Number: ${case_.caseNumber || "N/A"}`,
        `Status: ${case_.status || "N/A"}`,
        `Client: ${case_.clientName || "N/A"}`,
        `Attorney: ${case_.assignedAttorney || "N/A"}`,
        `Created: ${case_.createdDate ? new Date(case_.createdDate).toLocaleDateString() : "N/A"}`,
        ``,
        `DESCRIPTION:`,
        `${case_.description || "No description provided"}`,
        ``,
        `NEXT STEPS:`,
        `${case_.nextStep || "No next step defined"}`,
        ``,
        `Report generated by Legal Case Management System`,
      ].join("\n");

      const blob = new Blob([caseData], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Case_Report_${(case_.caseNumber || case_.id || "Unknown").replace(/[^a-zA-Z0-9]/g, "_")}_${new Date().toISOString().split("T")[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      alert("✅ Case details exported as text file");
    } catch (textError) {
      console.error("❌ Text export also failed:", textError);
      alert("❌ Both PDF and text export failed. Please contact support.");
    }
  };

  const handleTaskEdit = (task: any) => {
    setEditingTaskId(task.id);
    setEditingTask({ ...task });
  };

  const handleTaskSave = async () => {
    if (!editingTask || !editingTaskId) return;

    try {
      const updatedTask = await currentStore.updateTask(
        editingTaskId,
        editingTask,
      );
      if (updatedTask) {
        setTasks((prev) =>
          prev.map((t) => (t.id === editingTaskId ? updatedTask : t)),
        );
      }
      setEditingTaskId(null);
      setEditingTask(null);
      alert("✅ Task updated successfully!");

      // Refresh from database to ensure persistence
      setTimeout(() => {
        console.log("🔄 Refreshing tasks after update");
        refreshTasks();
      }, 500);
    } catch (error) {
      console.error("Error updating task:", error);
      alert(
        "❌ Error updating task: " +
          (error instanceof Error ? error.message : String(error)),
      );
    }
  };

  const handleTaskStatusChange = async (taskId: string, newStatus: string) => {
    try {
      const updatedTask = await currentStore.updateTask(taskId, {
        status: newStatus,
      });
      if (updatedTask) {
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? updatedTask : t)),
        );
      }
      alert("✅ Task status updated successfully!");

      // Refresh from database to ensure persistence
      setTimeout(() => {
        console.log("🔄 Refreshing tasks after status change");
        refreshTasks();
      }, 500);
    } catch (error) {
      console.error("Error updating task status:", error);
      alert(
        "❌ Error updating task: " +
          (error instanceof Error ? error.message : String(error)),
      );
    }
  };

  const getActiveTasks = () =>
    tasks.filter((task) => task.status !== "completed");
  const getUpcomingDeadlines = () => {
    const now = new Date();
    return tasks.filter((task) => {
      if (!task.dueDate) return false;
      const dueDate = new Date(task.dueDate);
      const daysDiff = Math.ceil(
        (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );
      return daysDiff >= 0 && daysDiff <= 7;
    });
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0 || !case_?.id) {
      console.warn("⚠️ File upload cancelled: no files or no case ID");
      return;
    }

    setUploading(true);
    try {
      console.log(`📁 Uploading ${files.length} file(s) to case ${case_.id}`);

      for (const file of Array.from(files)) {
        // Read file content as base64 for storage
        const fileContent = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => {
            const base64 = (reader.result as string).split(",")[1]; // Remove data:mime;base64, prefix
            resolve(base64);
          };
          reader.readAsDataURL(file);
        });

        // Create a basic document record
        const documentData = {
          title: file.name,
          description: `Uploaded document: ${file.name}`,
          type: "other" as const,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
          caseId: case_.id, // Critical: ensure caseId is set
          uploadedBy: "Claire H. Kim",
          fileContent: fileContent, // Include actual file content for downloads
        };

        console.log("📁 Document data being uploaded:", documentData);

        const newDocument = await currentStore.addDocument(documentData);
        console.log("📁 Document uploaded successfully:", newDocument);

        if (newDocument) {
          setDocuments((prev) => [...prev, newDocument]);
        }
      }

      alert(`✅ Successfully uploaded ${files.length} document(s)`);

      // Refresh from database to ensure persistence
      setTimeout(() => {
        console.log("🔄 Refreshing documents after upload");
        refreshDocuments();
      }, 1000);
    } catch (error) {
      console.error("Error uploading documents:", error);
      alert(
        "❌ Error uploading documents: " +
          (error instanceof Error ? error.message : String(error)),
      );
    } finally {
      setUploading(false);
      // Reset the input
      event.target.value = "";
    }
  };

  const getStatusColor = (status: string) => {
    const statusObj = STATUSES.find((s) => s.value === status);
    return statusObj?.color || "bg-gray-100 text-gray-800";
  };

  const getPriorityColor = (priority: string) => {
    const priorityObj = PRIORITIES.find((p) => p.value === priority);
    return priorityObj?.color || "bg-gray-100 text-gray-800";
  };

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

  const activeTasks = getActiveTasks();
  const upcomingDeadlines = getUpcomingDeadlines();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/cases")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {case_.caseTitle || "Untitled Case"}
                </h1>
                <p className="text-sm text-gray-500">
                  Client: {case_.clientName} •
                  {case_.caseNumber
                    ? ` Case #: ${case_.caseNumber}`
                    : ` Case ID: ${case_.id?.slice(-8) || "N/A"}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={exportToPDF}>
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDeleteCase}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Case
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-6 mt-6">
            {TAB_OPTIONS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                  {tab.id === "timeline" && activeTasks.length > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-1 h-5 w-5 p-0 text-xs"
                    >
                      {activeTasks.length}
                    </Badge>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Case Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <CheckSquare className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Active Tasks</p>
                      <p className="text-2xl font-bold">{activeTasks.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <Clock className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Due This Week</p>
                      <p className="text-2xl font-bold">
                        {upcomingDeadlines.length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <Badge className={getStatusColor(case_.status || "")}>
                        {STATUSES.find((s) => s.value === case_.status)
                          ?.label ||
                          case_.status ||
                          "Unknown"}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Target className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Priority</p>
                      <Badge className={getPriorityColor(case_.priority || "")}>
                        {PRIORITIES.find((p) => p.value === case_.priority)
                          ?.label ||
                          case_.priority ||
                          "Medium"}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions Panel */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Button onClick={() => setIsTaskModalOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Task
                  </Button>
                  <Button variant="outline">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Document
                  </Button>
                  <Button variant="outline" onClick={exportToPDF}>
                    <Download className="h-4 w-4 mr-2" />
                    Export Case
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setActiveTab("timeline")}
                  >
                    <Activity className="h-4 w-4 mr-2" />
                    View Timeline
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setActiveTab("contacts")}
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Manage Contacts
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Case Summary */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Case Summary
                </CardTitle>
                <div className="flex items-center gap-2">
                  {saveStatus === "saving" && (
                    <div className="flex items-center gap-2 text-blue-600">
                      <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                      <span className="text-sm">Saving...</span>
                    </div>
                  )}
                  {saveStatus === "saved" && (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle2 className="h-4 w-4" />
                      <span className="text-sm">Saved</span>
                    </div>
                  )}
                  {saveStatus === "error" && (
                    <div className="flex items-center gap-2 text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      <span className="text-sm">Error</span>
                    </div>
                  )}
                  {!isEditing ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(true)}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditing(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleSaveCase}
                        disabled={saveStatus === "saving"}
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Case Title *
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.caseTitle || ""}
                        onChange={(e) =>
                          handleFieldChange("caseTitle", e.target.value)
                        }
                        placeholder="Enter case title"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.caseTitle || "Not specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Client Name *
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.clientName || ""}
                        onChange={(e) =>
                          handleFieldChange("clientName", e.target.value)
                        }
                        placeholder="Enter client name"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.clientName || "Not specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Case Type
                    </label>
                    {isEditing ? (
                      <select
                        value={editableCase.type || ""}
                        onChange={(e) =>
                          handleFieldChange("type", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select case type</option>
                        {CASE_TYPES.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-gray-900">
                        {CASE_TYPES.find((t) => t.value === case_.type)
                          ?.label ||
                          case_.type ||
                          "Not specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Case Number
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.caseNumber || ""}
                        onChange={(e) =>
                          handleFieldChange("caseNumber", e.target.value)
                        }
                        placeholder="Enter case number or court docket number"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.caseNumber || "Not assigned"}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Court case number or internal reference number
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Assigned Staff
                    </label>
                    {isEditing ? (
                      <select
                        value={editableCase.assignedAttorney || ""}
                        onChange={(e) =>
                          handleFieldChange("assignedAttorney", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select staff member</option>
                        {TEAM_MEMBERS.map((member) => (
                          <option key={member} value={member}>
                            {member}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-gray-900">
                        {case_.assignedAttorney || "Unassigned"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    {isEditing ? (
                      <select
                        value={editableCase.status || ""}
                        onChange={(e) =>
                          handleFieldChange("status", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select status</option>
                        {STATUSES.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Badge className={getStatusColor(case_.status || "")}>
                        {STATUSES.find((s) => s.value === case_.status)
                          ?.label ||
                          case_.status ||
                          "Unknown"}
                      </Badge>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Priority
                    </label>
                    {isEditing ? (
                      <select
                        value={editableCase.priority || ""}
                        onChange={(e) =>
                          handleFieldChange("priority", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select priority</option>
                        {PRIORITIES.map((priority) => (
                          <option key={priority.value} value={priority.value}>
                            {priority.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Badge className={getPriorityColor(case_.priority || "")}>
                        {PRIORITIES.find((p) => p.value === case_.priority)
                          ?.label ||
                          case_.priority ||
                          "Medium"}
                      </Badge>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Case File Date
                    </label>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={
                          editableCase.createdDate
                            ? new Date(editableCase.createdDate)
                                .toISOString()
                                .split("T")[0]
                            : ""
                        }
                        onChange={(e) =>
                          handleFieldChange("createdDate", e.target.value)
                        }
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.createdDate
                          ? new Date(case_.createdDate).toLocaleDateString()
                          : "Not specified"}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Next Step
                  </label>
                  {isEditing ? (
                    <Textarea
                      value={editableCase.nextStep || ""}
                      onChange={(e) =>
                        handleFieldChange("nextStep", e.target.value)
                      }
                      placeholder="Describe the next step for this case..."
                      rows={3}
                    />
                  ) : (
                    <p className="text-gray-900">
                      {case_.nextStep || "No next step defined"}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Timeline & Tasks Snapshot */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent Activity & Tasks
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab("timeline")}
                >
                  View All
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardHeader>
              <CardContent>
                {tasks.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No tasks yet</h3>
                    <p className="text-gray-500 mb-4">
                      Create your first task to get started.
                    </p>
                    <Button onClick={() => setIsTaskModalOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Task
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tasks.slice(0, 5).map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                      >
                        <div
                          className={`w-3 h-3 rounded-full ${
                            task.status === "completed"
                              ? "bg-green-500"
                              : task.priority === "urgent"
                                ? "bg-red-500"
                                : task.priority === "high"
                                  ? "bg-orange-500"
                                  : "bg-blue-500"
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {task.title}
                          </p>
                          <p className="text-xs text-gray-500">
                            {task.assignedTo} •{" "}
                            {task.dueDate
                              ? new Date(task.dueDate).toLocaleDateString()
                              : "No due date"}
                          </p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {task.status}
                        </Badge>
                      </div>
                    ))}
                    {tasks.length > 5 && (
                      <Button
                        variant="ghost"
                        className="w-full"
                        onClick={() => setActiveTab("timeline")}
                      >
                        View {tasks.length - 5} more tasks
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Timeline & Tasks Tab - WORKING VERSION */}
        {activeTab === "timeline" && case_?.id && (
          <WorkingTaskManager
            caseId={case_.id}
            caseName={case_.caseTitle || case_.clientName}
          />
        )}

        {/* OLD Timeline & Tasks Tab - REPLACED */}
        {false && activeTab === "timeline" && (
          <div className="space-y-6">
            {/* Tasks Management Header */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Timeline & Tasks
                </CardTitle>
                <div className="flex items-center gap-3">
                  <Button onClick={() => setIsTaskModalOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Task
                  </Button>
                  <Button variant="outline" onClick={createQuickTask}>
                    <Plus className="h-4 w-4 mr-2" />
                    Quick Task
                  </Button>
                  <Button variant="outline" onClick={refreshTasks}>
                    <Activity className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                  <Button
                    variant="outline"
                    onClick={async () => {
                      if (!case_?.id) {
                        alert("❌ No case ID available for testing");
                        return;
                      }

                      console.log("🧪 Running task save test...");
                      try {
                        const result = await currentStore.testTaskSave(
                          case_.id,
                        );
                        if (result.success) {
                          alert(`✅ ${result.message}`);
                          // Refresh tasks to show the test task
                          refreshTasks();
                        } else {
                          alert(`❌ Test failed: ${result.error}`);
                        }
                      } catch (error) {
                        console.error("Test save error:", error);
                        alert(`❌ Test save error: ${error.message}`);
                      }
                    }}
                  >
                    <Bug className="h-4 w-4 mr-2" />
                    Test Save
                  </Button>
                  <Button variant="outline" onClick={forceSaveAllTasks}>
                    <Save className="h-4 w-4 mr-2" />
                    Force Save All
                  </Button>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export Tasks
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span>
                      Active (
                      {tasks.filter((t) => t.status !== "completed").length})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>
                      Completed (
                      {tasks.filter((t) => t.status === "completed").length})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span>
                      Overdue (
                      {
                        tasks.filter((t) => {
                          if (!t.dueDate || t.status === "completed")
                            return false;
                          return new Date(t.dueDate) < new Date();
                        }).length
                      }
                      )
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Task Status Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* To Do Column */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base">
                    <span className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      To Do
                    </span>
                    <Badge variant="secondary">
                      {
                        tasks.filter(
                          (t) =>
                            t.status === "pending" ||
                            t.status === "in-progress",
                        ).length
                      }
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {tasks.filter(
                    (t) => t.status === "pending" || t.status === "in-progress",
                  ).length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <CheckSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No pending tasks</p>
                    </div>
                  ) : (
                    tasks
                      .filter(
                        (t) =>
                          t.status === "pending" || t.status === "in-progress",
                      )
                      .sort((a, b) => {
                        // Sort by priority first, then by due date
                        const priorityOrder = {
                          urgent: 0,
                          high: 1,
                          medium: 2,
                          low: 3,
                        };
                        const aPriority =
                          priorityOrder[
                            a.priority as keyof typeof priorityOrder
                          ] ?? 2;
                        const bPriority =
                          priorityOrder[
                            b.priority as keyof typeof priorityOrder
                          ] ?? 2;
                        if (aPriority !== bPriority)
                          return aPriority - bPriority;

                        // Then by due date
                        if (!a.dueDate && !b.dueDate) return 0;
                        if (!a.dueDate) return 1;
                        if (!b.dueDate) return -1;
                        return (
                          new Date(a.dueDate).getTime() -
                          new Date(b.dueDate).getTime()
                        );
                      })
                      .map((task) => {
                        const isOverdue =
                          task.dueDate &&
                          new Date(task.dueDate) < new Date() &&
                          task.status !== "completed";
                        return (
                          <div
                            key={task.id}
                            className={`p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer ${
                              isOverdue
                                ? "border-red-200 bg-red-50"
                                : "border-gray-200 bg-white"
                            }`}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-medium text-gray-900 text-sm">
                                {task.title}
                              </h4>
                              <div className="flex items-center gap-1">
                                <Badge
                                  variant="outline"
                                  className={`text-xs ${
                                    task.priority === "urgent"
                                      ? "border-red-200 text-red-700"
                                      : task.priority === "high"
                                        ? "border-orange-200 text-orange-700"
                                        : task.priority === "medium"
                                          ? "border-yellow-200 text-yellow-700"
                                          : "border-green-200 text-green-700"
                                  }`}
                                >
                                  {task.priority}
                                </Badge>
                                <div className="flex gap-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 w-6 p-0"
                                    onClick={() => handleTaskEdit(task)}
                                    title="Edit task"
                                  >
                                    <Edit className="h-3 w-3" />
                                  </Button>
                                  <select
                                    value={task.status}
                                    onChange={(e) =>
                                      handleTaskStatusChange(
                                        task.id,
                                        e.target.value,
                                      )
                                    }
                                    className="text-xs border rounded px-1 py-0.5"
                                    title="Change status"
                                  >
                                    <option value="pending">Pending</option>
                                    <option value="in-progress">
                                      In Progress
                                    </option>
                                    <option value="under-review">
                                      Under Review
                                    </option>
                                    <option value="completed">Completed</option>
                                  </select>
                                </div>
                              </div>
                            </div>
                            {task.description && (
                              <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                                {task.description}
                              </p>
                            )}
                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <span>{task.assignedTo || "Unassigned"}</span>
                              <div className="flex items-center gap-2">
                                {isOverdue && (
                                  <span className="text-red-600 font-medium">
                                    Overdue
                                  </span>
                                )}
                                <span>
                                  {task.dueDate
                                    ? new Date(
                                        task.dueDate,
                                      ).toLocaleDateString()
                                    : "No due date"}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                  )}
                </CardContent>
              </Card>

              {/* In Review Column */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base">
                    <span className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      In Review
                    </span>
                    <Badge variant="secondary">
                      {tasks.filter((t) => t.status === "under-review").length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {tasks.filter((t) => t.status === "under-review").length ===
                  0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Eye className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No tasks under review</p>
                    </div>
                  ) : (
                    tasks
                      .filter((t) => t.status === "under-review")
                      .map((task) => (
                        <div
                          key={task.id}
                          className="p-4 border border-yellow-200 bg-yellow-50 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium text-gray-900 text-sm">
                              {task.title}
                            </h4>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => handleTaskEdit(task)}
                                title="Edit task"
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <select
                                value={task.status}
                                onChange={(e) =>
                                  handleTaskStatusChange(
                                    task.id,
                                    e.target.value,
                                  )
                                }
                                className="text-xs border rounded px-1 py-0.5"
                                title="Change status"
                              >
                                <option value="pending">Pending</option>
                                <option value="in-progress">In Progress</option>
                                <option value="under-review">
                                  Under Review
                                </option>
                                <option value="completed">Completed</option>
                              </select>
                            </div>
                          </div>
                          {task.description && (
                            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                              {task.description}
                            </p>
                          )}
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>{task.assignedTo || "Unassigned"}</span>
                            <span>
                              {task.dueDate
                                ? new Date(task.dueDate).toLocaleDateString()
                                : "No due date"}
                            </span>
                          </div>
                        </div>
                      ))
                  )}
                </CardContent>
              </Card>

              {/* Completed Column */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base">
                    <span className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      Completed
                    </span>
                    <Badge variant="secondary">
                      {tasks.filter((t) => t.status === "completed").length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {tasks.filter((t) => t.status === "completed").length ===
                  0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No completed tasks</p>
                    </div>
                  ) : (
                    tasks
                      .filter((t) => t.status === "completed")
                      .sort((a, b) => {
                        // Sort completed tasks by completion date (most recent first)
                        if (!a.updatedAt && !b.updatedAt) return 0;
                        if (!a.updatedAt) return 1;
                        if (!b.updatedAt) return -1;
                        return (
                          new Date(b.updatedAt).getTime() -
                          new Date(a.updatedAt).getTime()
                        );
                      })
                      .slice(0, 10) // Show only latest 10 completed tasks
                      .map((task) => (
                        <div
                          key={task.id}
                          className="p-4 border border-green-200 bg-green-50 rounded-lg hover:shadow-md transition-shadow cursor-pointer opacity-75"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium text-gray-900 text-sm line-through">
                              {task.title}
                            </h4>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => handleTaskEdit(task)}
                                title="Edit task"
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <select
                                value={task.status}
                                onChange={(e) =>
                                  handleTaskStatusChange(
                                    task.id,
                                    e.target.value,
                                  )
                                }
                                className="text-xs border rounded px-1 py-0.5"
                                title="Change status"
                              >
                                <option value="pending">Pending</option>
                                <option value="in-progress">In Progress</option>
                                <option value="under-review">
                                  Under Review
                                </option>
                                <option value="completed">Completed</option>
                              </select>
                            </div>
                          </div>
                          {task.description && (
                            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                              {task.description}
                            </p>
                          )}
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>{task.assignedTo || "Unassigned"}</span>
                            <span>
                              Completed{" "}
                              {task.updatedAt
                                ? new Date(task.updatedAt).toLocaleDateString()
                                : "recently"}
                            </span>
                          </div>
                        </div>
                      ))
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Case Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  Case Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Timeline item example - case creation */}
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <div className="w-0.5 h-8 bg-gray-200 mt-2"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900">
                          Case Created
                        </p>
                        <p className="text-xs text-gray-500">
                          {case_.createdDate
                            ? new Date(case_.createdDate).toLocaleDateString()
                            : "Unknown date"}
                        </p>
                      </div>
                      <p className="text-sm text-gray-600">
                        Initial case intake and file creation
                      </p>
                    </div>
                  </div>

                  {/* Dynamic timeline items based on task completions */}
                  {tasks
                    .filter((t) => t.status === "completed" && t.updatedAt)
                    .sort(
                      (a, b) =>
                        new Date(b.updatedAt!).getTime() -
                        new Date(a.updatedAt!).getTime(),
                    )
                    .slice(0, 5)
                    .map((task, index, arr) => (
                      <div key={task.id} className="flex items-start gap-4">
                        <div className="flex flex-col items-center">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          {index < arr.length - 1 && (
                            <div className="w-0.5 h-8 bg-gray-200 mt-2"></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-900">
                              Task Completed: {task.title}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(task.updatedAt!).toLocaleDateString()}
                            </p>
                          </div>
                          <p className="text-sm text-gray-600">
                            {task.description
                              ? task.description.slice(0, 100) + "..."
                              : "Task completed successfully"}
                          </p>
                        </div>
                      </div>
                    ))}

                  {tasks.filter((t) => t.status === "completed").length ===
                    0 && (
                    <div className="text-center py-8 text-gray-500">
                      <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No timeline events yet</p>
                      <p className="text-sm">
                        Complete tasks to build your case timeline
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "legal-info" && (
          <div className="space-y-6">
            {/* Court Information */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Court Information
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  {isEditing ? "View" : "Edit"}
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Court Name
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.courtName || ""}
                        onChange={(e) =>
                          handleFieldChange("courtName", e.target.value)
                        }
                        placeholder="Enter court name"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.courtName || "Not specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Judge Name
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.judgeName || ""}
                        onChange={(e) =>
                          handleFieldChange("judgeName", e.target.value)
                        }
                        placeholder="Enter judge name"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.judgeName || "Not specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Court Address
                    </label>
                    {isEditing ? (
                      <Textarea
                        value={editableCase.courtAddress || ""}
                        onChange={(e) =>
                          handleFieldChange("courtAddress", e.target.value)
                        }
                        placeholder="Enter court address"
                        rows={2}
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.courtAddress || "Not specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Court Phone
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.courtPhone || ""}
                        onChange={(e) =>
                          handleFieldChange("courtPhone", e.target.value)
                        }
                        placeholder="Enter court phone"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.courtPhone || "Not specified"}
                      </p>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="flex gap-2 pt-4">
                    <Button
                      onClick={handleSaveCase}
                      disabled={saveStatus === "saving"}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Case Details & Statutes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Legal Details & Citations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Statute/Code References
                    </label>
                    {isEditing ? (
                      <Textarea
                        value={editableCase.statuteReferences || ""}
                        onChange={(e) =>
                          handleFieldChange("statuteReferences", e.target.value)
                        }
                        placeholder="Enter relevant statutes and legal codes"
                        rows={3}
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.statuteReferences || "No statutes referenced"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Legal Basis
                    </label>
                    {isEditing ? (
                      <Textarea
                        value={editableCase.legalBasis || ""}
                        onChange={(e) =>
                          handleFieldChange("legalBasis", e.target.value)
                        }
                        placeholder="Describe the legal basis for this case"
                        rows={3}
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.legalBasis || "No legal basis specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Relief Sought
                    </label>
                    {isEditing ? (
                      <Textarea
                        value={editableCase.reliefSought || ""}
                        onChange={(e) =>
                          handleFieldChange("reliefSought", e.target.value)
                        }
                        placeholder="Describe the relief being sought"
                        rows={3}
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.reliefSought || "No relief specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Case Notes
                    </label>
                    {isEditing ? (
                      <Textarea
                        value={editableCase.caseNotes || ""}
                        onChange={(e) =>
                          handleFieldChange("caseNotes", e.target.value)
                        }
                        placeholder="Internal case notes and observations"
                        rows={3}
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.caseNotes || "No notes added"}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Important Dates & Deadlines */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Important Dates & Deadlines
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Filing Date
                    </label>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={
                          editableCase.filingDate
                            ? new Date(editableCase.filingDate)
                                .toISOString()
                                .split("T")[0]
                            : ""
                        }
                        onChange={(e) =>
                          handleFieldChange("filingDate", e.target.value)
                        }
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.filingDate
                          ? new Date(case_.filingDate).toLocaleDateString()
                          : "Not set"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Response Due Date
                    </label>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={
                          editableCase.responseDueDate
                            ? new Date(editableCase.responseDueDate)
                                .toISOString()
                                .split("T")[0]
                            : ""
                        }
                        onChange={(e) =>
                          handleFieldChange("responseDueDate", e.target.value)
                        }
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.responseDueDate
                          ? new Date(case_.responseDueDate).toLocaleDateString()
                          : "Not set"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Next Hearing Date
                    </label>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={
                          editableCase.nextHearingDate
                            ? new Date(editableCase.nextHearingDate)
                                .toISOString()
                                .split("T")[0]
                            : ""
                        }
                        onChange={(e) =>
                          handleFieldChange("nextHearingDate", e.target.value)
                        }
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.nextHearingDate
                          ? new Date(case_.nextHearingDate).toLocaleDateString()
                          : "Not scheduled"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Discovery Deadline
                    </label>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={
                          editableCase.discoveryDeadline
                            ? new Date(editableCase.discoveryDeadline)
                                .toISOString()
                                .split("T")[0]
                            : ""
                        }
                        onChange={(e) =>
                          handleFieldChange("discoveryDeadline", e.target.value)
                        }
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.discoveryDeadline
                          ? new Date(
                              case_.discoveryDeadline,
                            ).toLocaleDateString()
                          : "Not set"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Trial Date
                    </label>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={
                          editableCase.trialDate
                            ? new Date(editableCase.trialDate)
                                .toISOString()
                                .split("T")[0]
                            : ""
                        }
                        onChange={(e) =>
                          handleFieldChange("trialDate", e.target.value)
                        }
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.trialDate
                          ? new Date(case_.trialDate).toLocaleDateString()
                          : "Not scheduled"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Statute of Limitations
                    </label>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={
                          editableCase.statuteOfLimitations
                            ? new Date(editableCase.statuteOfLimitations)
                                .toISOString()
                                .split("T")[0]
                            : ""
                        }
                        onChange={(e) =>
                          handleFieldChange(
                            "statuteOfLimitations",
                            e.target.value,
                          )
                        }
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.statuteOfLimitations
                          ? new Date(
                              case_.statuteOfLimitations,
                            ).toLocaleDateString()
                          : "Not applicable"}
                      </p>
                    )}
                  </div>
                </div>

                {/* Upcoming deadlines alert */}
                <div className="mt-6">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-5 w-5 text-yellow-600" />
                      <h4 className="font-medium text-yellow-800">
                        Upcoming Deadlines
                      </h4>
                    </div>
                    <div className="space-y-1">
                      {[
                        { label: "Response Due", date: case_.responseDueDate },
                        { label: "Next Hearing", date: case_.nextHearingDate },
                        {
                          label: "Discovery Deadline",
                          date: case_.discoveryDeadline,
                        },
                        { label: "Trial Date", date: case_.trialDate },
                      ]
                        .filter((item) => item.date)
                        .filter((item) => {
                          const deadline = new Date(item.date!);
                          const now = new Date();
                          const daysDiff = Math.ceil(
                            (deadline.getTime() - now.getTime()) /
                              (1000 * 60 * 60 * 24),
                          );
                          return daysDiff >= 0 && daysDiff <= 30; // Next 30 days
                        })
                        .sort(
                          (a, b) =>
                            new Date(a.date!).getTime() -
                            new Date(b.date!).getTime(),
                        )
                        .map((item, index) => {
                          const deadline = new Date(item.date!);
                          const now = new Date();
                          const daysDiff = Math.ceil(
                            (deadline.getTime() - now.getTime()) /
                              (1000 * 60 * 60 * 24),
                          );
                          return (
                            <div
                              key={index}
                              className="flex justify-between items-center text-sm"
                            >
                              <span className="text-yellow-700">
                                {item.label}
                              </span>
                              <span
                                className={`font-medium ${daysDiff <= 7 ? "text-red-600" : "text-yellow-700"}`}
                              >
                                {deadline.toLocaleDateString()} ({daysDiff}{" "}
                                days)
                              </span>
                            </div>
                          );
                        })}
                      {[
                        { label: "Response Due", date: case_.responseDueDate },
                        { label: "Next Hearing", date: case_.nextHearingDate },
                        {
                          label: "Discovery Deadline",
                          date: case_.discoveryDeadline,
                        },
                        { label: "Trial Date", date: case_.trialDate },
                      ]
                        .filter((item) => item.date)
                        .filter((item) => {
                          const deadline = new Date(item.date!);
                          const now = new Date();
                          const daysDiff = Math.ceil(
                            (deadline.getTime() - now.getTime()) /
                              (1000 * 60 * 60 * 24),
                          );
                          return daysDiff >= 0 && daysDiff <= 30;
                        }).length === 0 && (
                        <p className="text-yellow-700 text-sm">
                          No upcoming deadlines in the next 30 days
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Opposing Counsel Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Opposing Counsel & Parties
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Opposing Counsel Name
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.opposingCounsel || ""}
                        onChange={(e) =>
                          handleFieldChange("opposingCounsel", e.target.value)
                        }
                        placeholder="Enter opposing counsel name"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.opposingCounsel || "Not specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Opposing Counsel Firm
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.opposingCounselFirm || ""}
                        onChange={(e) =>
                          handleFieldChange(
                            "opposingCounselFirm",
                            e.target.value,
                          )
                        }
                        placeholder="Enter opposing counsel firm"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.opposingCounselFirm || "Not specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Opposing Counsel Phone
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.opposingCounselPhone || ""}
                        onChange={(e) =>
                          handleFieldChange(
                            "opposingCounselPhone",
                            e.target.value,
                          )
                        }
                        placeholder="Enter phone number"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.opposingCounselPhone || "Not specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Opposing Counsel Email
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.opposingCounselEmail || ""}
                        onChange={(e) =>
                          handleFieldChange(
                            "opposingCounselEmail",
                            e.target.value,
                          )
                        }
                        placeholder="Enter email address"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.opposingCounselEmail || "Not specified"}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Other Parties Involved
                  </label>
                  {isEditing ? (
                    <Textarea
                      value={editableCase.otherParties || ""}
                      onChange={(e) =>
                        handleFieldChange("otherParties", e.target.value)
                      }
                      placeholder="List other parties involved in the case"
                      rows={3}
                    />
                  ) : (
                    <p className="text-gray-900">
                      {case_.otherParties || "No other parties listed"}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "documents" && (
          <div className="space-y-6">
            {/* Document Management Header */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Document Management
                </CardTitle>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={() =>
                      document.getElementById("file-upload")?.click()
                    }
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Document
                  </Button>
                  <input
                    id="file-upload"
                    type="file"
                    className="hidden"
                    multiple
                    accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
                    onChange={handleFileUpload}
                  />
                  <Button variant="outline" onClick={refreshDocuments}>
                    <Activity className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                  <Button variant="outline">
                    <Folder className="h-4 w-4 mr-2" />
                    Create Folder
                  </Button>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Download All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span>Total Documents ({documents.length})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>
                      Recent Uploads (
                      {
                        documents.filter((doc) => {
                          if (!doc.createdAt) return false;
                          const uploadDate = new Date(doc.createdAt);
                          const weekAgo = new Date();
                          weekAgo.setDate(weekAgo.getDate() - 7);
                          return uploadDate > weekAgo;
                        }).length
                      }
                      )
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                    <span>
                      Storage Used (
                      {documents.reduce(
                        (total, doc) => total + (doc.fileSize || 0),
                        0,
                      ) >
                      1024 * 1024
                        ? `${(documents.reduce((total, doc) => total + (doc.fileSize || 0), 0) / (1024 * 1024)).toFixed(1)} MB`
                        : `${Math.round(documents.reduce((total, doc) => total + (doc.fileSize || 0), 0) / 1024)} KB`}
                      )
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Document Categories */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* All Documents */}
              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base">
                    <span className="flex items-center gap-2">
                      <Files className="h-4 w-4" />
                      All Documents
                    </span>
                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="Search documents..."
                        className="w-48 h-8"
                      />
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {documents.length === 0 ? (
                    <div className="text-center py-12">
                      <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">
                        No documents uploaded
                      </h3>
                      <p className="text-gray-500 mb-4">
                        Upload your first document to get started with case file
                        management.
                      </p>
                      <Button
                        onClick={() =>
                          document.getElementById("file-upload")?.click()
                        }
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Document
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {documents
                        .sort((a, b) => {
                          const aDate = new Date(a.createdAt || 0);
                          const bDate = new Date(b.createdAt || 0);
                          return bDate.getTime() - aDate.getTime();
                        })
                        .map((doc) => {
                          const fileExtension =
                            doc.fileName?.split(".").pop()?.toLowerCase() || "";
                          const isImage = [
                            "jpg",
                            "jpeg",
                            "png",
                            "gif",
                            "svg",
                          ].includes(fileExtension);
                          const isPDF = fileExtension === "pdf";
                          const isDocument = [
                            "doc",
                            "docx",
                            "txt",
                            "rtf",
                          ].includes(fileExtension);

                          return (
                            <div
                              key={doc.id}
                              className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                            >
                              <div
                                className={`p-2 rounded-lg ${
                                  isPDF
                                    ? "bg-red-100"
                                    : isImage
                                      ? "bg-blue-100"
                                      : isDocument
                                        ? "bg-green-100"
                                        : "bg-gray-100"
                                }`}
                              >
                                {isPDF ? (
                                  <FileText
                                    className={`h-5 w-5 ${isPDF ? "text-red-600" : "text-gray-600"}`}
                                  />
                                ) : isImage ? (
                                  <Eye className="h-5 w-5 text-blue-600" />
                                ) : isDocument ? (
                                  <FileText className="h-5 w-5 text-green-600" />
                                ) : (
                                  <Paperclip className="h-5 w-5 text-gray-600" />
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-gray-900 truncate">
                                  {doc.fileName ||
                                    doc.title ||
                                    "Untitled Document"}
                                </h4>
                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                  <span>
                                    {doc.fileSize
                                      ? doc.fileSize > 1024 * 1024
                                        ? `${(doc.fileSize / (1024 * 1024)).toFixed(1)} MB`
                                        : `${Math.round(doc.fileSize / 1024)} KB`
                                      : "Size unknown"}
                                  </span>
                                  <span>•</span>
                                  <span>
                                    {doc.createdAt
                                      ? new Date(
                                          doc.createdAt,
                                        ).toLocaleDateString()
                                      : "Date unknown"}
                                  </span>
                                  <span>•</span>
                                  <span>
                                    {doc.uploadedBy || "Unknown user"}
                                  </span>
                                </div>
                                {doc.description && (
                                  <p className="text-sm text-gray-600 mt-1 line-clamp-1">
                                    {doc.description}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                {doc.tags && doc.tags.length > 0 && (
                                  <div className="flex gap-1">
                                    {doc.tags.slice(0, 2).map((tag, index) => (
                                      <Badge
                                        key={index}
                                        variant="secondary"
                                        className="text-xs"
                                      >
                                        {tag}
                                      </Badge>
                                    ))}
                                    {doc.tags.length > 2 && (
                                      <Badge
                                        variant="secondary"
                                        className="text-xs"
                                      >
                                        +{doc.tags.length - 2}
                                      </Badge>
                                    )}
                                  </div>
                                )}

                                <Button variant="ghost" size="sm">
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={async () => {
                                    try {
                                      await currentStore.downloadDocument(
                                        doc.id,
                                      );
                                    } catch (error) {
                                      console.error("Download failed:", error);
                                      alert(
                                        `Failed to download ${doc.fileName}: ${error.message}`,
                                      );
                                    }
                                  }}
                                  title="Download document"
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Document Categories Sidebar */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Document Categories
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    {
                      name: "Court Filings",
                      count: documents.filter(
                        (d) => d.type === "court-order" || d.type === "motion",
                      ).length,
                      icon: Building,
                    },
                    {
                      name: "Evidence",
                      count: documents.filter((d) => d.type === "evidence")
                        .length,
                      icon: Eye,
                    },
                    {
                      name: "Correspondence",
                      count: documents.filter(
                        (d) => d.type === "correspondence",
                      ).length,
                      icon: Mail,
                    },
                    {
                      name: "Contracts",
                      count: documents.filter((d) => d.type === "contract")
                        .length,
                      icon: FileText,
                    },
                    {
                      name: "Other Documents",
                      count: documents.filter((d) => d.type === "other").length,
                      icon: User,
                    },
                    {
                      name: "All Documents",
                      count: documents.length,
                      icon: MessageSquare,
                    },
                  ].map((category) => {
                    const Icon = category.icon;
                    return (
                      <div
                        key={category.name}
                        className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-700">
                            {category.name}
                          </span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {category.count}
                        </Badge>
                      </div>
                    );
                  })}

                  <div className="pt-3 border-t">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      Quick Actions
                    </h4>
                    <div className="space-y-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start h-8"
                      >
                        <Plus className="h-3 w-3 mr-2" />
                        New Folder
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start h-8"
                      >
                        <Upload className="h-3 w-3 mr-2" />
                        Bulk Upload
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start h-8"
                      >
                        <Download className="h-3 w-3 mr-2" />
                        Export List
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent Document Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                {documents.filter((doc) => doc.createdAt).length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No recent document activity</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {documents
                      .filter((doc) => doc.createdAt)
                      .sort(
                        (a, b) =>
                          new Date(b.createdAt!).getTime() -
                          new Date(a.createdAt!).getTime(),
                      )
                      .slice(0, 5)
                      .map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Upload className="h-4 w-4 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              Document uploaded:{" "}
                              {doc.fileName || doc.title || "Untitled"}
                            </p>
                            <p className="text-xs text-gray-500">
                              By {doc.uploadedBy || "Unknown"} •{" "}
                              {new Date(doc.createdAt!).toLocaleDateString()}
                            </p>
                          </div>
                          <Button variant="ghost" size="sm">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "contacts" && (
          <div className="space-y-6">
            {/* Contacts System Status */}
            <ContactsDebugger caseId={case_?.id} />

            {/* Primary Client Information */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Primary Client
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  {isEditing ? "View" : "Edit"}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name *
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.clientName || ""}
                        onChange={(e) =>
                          handleFieldChange("clientName", e.target.value)
                        }
                        placeholder="Enter client full name"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.clientName || "Not specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address
                    </label>
                    {isEditing ? (
                      <Input
                        type="email"
                        value={editableCase.clientEmail || ""}
                        onChange={(e) =>
                          handleFieldChange("clientEmail", e.target.value)
                        }
                        placeholder="Enter email address"
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <p className="text-gray-900">
                          {case_.clientEmail || "Not provided"}
                        </p>
                        {case_.clientEmail && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                          >
                            <Mail className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.clientPhone || ""}
                        onChange={(e) =>
                          handleFieldChange("clientPhone", e.target.value)
                        }
                        placeholder="Enter phone number"
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <p className="text-gray-900">
                          {case_.clientPhone || "Not provided"}
                        </p>
                        {case_.clientPhone && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                          >
                            <Phone className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date of Birth
                    </label>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={
                          editableCase.clientDateOfBirth
                            ? new Date(editableCase.clientDateOfBirth)
                                .toISOString()
                                .split("T")[0]
                            : ""
                        }
                        onChange={(e) =>
                          handleFieldChange("clientDateOfBirth", e.target.value)
                        }
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.clientDateOfBirth
                          ? new Date(
                              case_.clientDateOfBirth,
                            ).toLocaleDateString()
                          : "Not provided"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Preferred Language
                    </label>
                    {isEditing ? (
                      <select
                        value={editableCase.preferredLanguage || ""}
                        onChange={(e) =>
                          handleFieldChange("preferredLanguage", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select language</option>
                        <option value="english">English</option>
                        <option value="spanish">Spanish</option>
                        <option value="french">French</option>
                        <option value="mandarin">Mandarin</option>
                        <option value="arabic">Arabic</option>
                        <option value="other">Other</option>
                      </select>
                    ) : (
                      <p className="text-gray-900">
                        {case_.preferredLanguage || "English"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Emergency Contact
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.emergencyContact || ""}
                        onChange={(e) =>
                          handleFieldChange("emergencyContact", e.target.value)
                        }
                        placeholder="Emergency contact name & phone"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.emergencyContact || "Not provided"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address
                  </label>
                  {isEditing ? (
                    <Textarea
                      value={editableCase.clientAddress || ""}
                      onChange={(e) =>
                        handleFieldChange("clientAddress", e.target.value)
                      }
                      placeholder="Enter client address"
                      rows={2}
                    />
                  ) : (
                    <p className="text-gray-900">
                      {case_.clientAddress || "Not provided"}
                    </p>
                  )}
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Client Notes
                  </label>
                  {isEditing ? (
                    <Textarea
                      value={editableCase.clientNotes || ""}
                      onChange={(e) =>
                        handleFieldChange("clientNotes", e.target.value)
                      }
                      placeholder="Internal notes about the client"
                      rows={3}
                    />
                  ) : (
                    <p className="text-gray-900">
                      {case_.clientNotes || "No notes added"}
                    </p>
                  )}
                </div>

                {isEditing && (
                  <div className="flex gap-2 pt-4">
                    <Button
                      onClick={handleSaveCase}
                      disabled={saveStatus === "saving"}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Related Contacts */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Related Contacts
                </CardTitle>
                <Button
                  size="sm"
                  onClick={() => {
                    // Create a simple contact addition form
                    const modal = document.createElement("div");
                    modal.className =
                      "fixed inset-0 bg-black/50 flex items-center justify-center z-50";
                    modal.innerHTML = `
                      <div class="bg-white rounded-lg shadow-xl w-full max-w-md m-4 p-6">
                        <h3 class="text-lg font-semibold mb-4">Add New Contact</h3>
                        <div class="space-y-4">
                          <div>
                            <label class="block text-sm font-medium mb-1">Contact Name *</label>
                            <input id="contact-name" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter full name">
                          </div>
                          <div>
                            <label class="block text-sm font-medium mb-1">Relationship/Type *</label>
                            <select id="contact-type" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                              <option value="">Select type</option>
                              <option value="spouse">Spouse/Partner</option>
                              <option value="child">Child</option>
                              <option value="parent">Parent</option>
                              <option value="sibling">Sibling</option>
                              <option value="interpreter">Interpreter</option>
                              <option value="previous-attorney">Previous Attorney</option>
                              <option value="reference">Reference</option>
                              <option value="emergency-contact">Emergency Contact</option>
                              <option value="other">Other</option>
                            </select>
                          </div>
                          <div>
                            <label class="block text-sm font-medium mb-1">Phone</label>
                            <input id="contact-phone" type="tel" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter phone number">
                          </div>
                          <div>
                            <label class="block text-sm font-medium mb-1">Email</label>
                            <input id="contact-email" type="email" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter email address">
                          </div>
                          <div>
                            <label class="block text-sm font-medium mb-1">Notes</label>
                            <textarea id="contact-notes" rows="2" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Additional notes about this contact"></textarea>
                          </div>
                        </div>
                        <div class="flex justify-end gap-3 mt-6">
                          <button id="cancel-contact" class="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50">Cancel</button>
                          <button id="save-contact" class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Add Contact</button>
                        </div>
                      </div>
                    `;

                    document.body.appendChild(modal);

                    // Handle cancel
                    modal
                      .querySelector("#cancel-contact")
                      ?.addEventListener("click", () => {
                        document.body.removeChild(modal);
                      });

                    // Handle save
                    modal
                      .querySelector("#save-contact")
                      ?.addEventListener("click", async () => {
                        const name = (
                          document.getElementById(
                            "contact-name",
                          ) as HTMLInputElement
                        )?.value;
                        const type = (
                          document.getElementById(
                            "contact-type",
                          ) as HTMLSelectElement
                        )?.value;
                        const phone = (
                          document.getElementById(
                            "contact-phone",
                          ) as HTMLInputElement
                        )?.value;
                        const email = (
                          document.getElementById(
                            "contact-email",
                          ) as HTMLInputElement
                        )?.value;
                        const notes = (
                          document.getElementById(
                            "contact-notes",
                          ) as HTMLTextAreaElement
                        )?.value;

                        if (!name || !type) {
                          alert(
                            "Please fill in the required fields (Name and Type)",
                          );
                          return;
                        }

                        try {
                          // Create structured contact entry
                          const contactEntry = {
                            name,
                            type,
                            phone: phone || null,
                            email: email || null,
                            notes: notes || null,
                            dateAdded: new Date().toISOString(),
                          };

                          // Get existing contacts or initialize empty array
                          let existingContacts = [];
                          try {
                            const contactsField = case_.contacts || "[]";
                            existingContacts =
                              typeof contactsField === "string"
                                ? JSON.parse(contactsField)
                                : contactsField;
                          } catch {
                            existingContacts = [];
                          }

                          // Add new contact
                          existingContacts.push(contactEntry);

                          // Update case
                          await currentStore.updateCase(case_.id, {
                            contacts: JSON.stringify(existingContacts),
                          });

                          // Update local state
                          setCase((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  contacts: JSON.stringify(existingContacts),
                                }
                              : prev,
                          );
                          setEditableCase((prev) => ({
                            ...prev,
                            contacts: JSON.stringify(existingContacts),
                          }));

                          alert(`✅ Contact "${name}" added successfully!`);
                          document.body.removeChild(modal);
                        } catch (error) {
                          console.error("Error adding contact:", error);
                          const errorMessage =
                            error instanceof Error
                              ? error.message
                              : String(error);

                          let alertMessage =
                            "❌ Error adding contact: " + errorMessage;

                          // Check if it's the missing column error
                          if (
                            errorMessage.includes("contacts") &&
                            errorMessage.includes("column") &&
                            errorMessage.includes("does not exist")
                          ) {
                            alertMessage +=
                              "\n\n🔧 Solution: Run this SQL in your Supabase dashboard:\nALTER TABLE cases ADD COLUMN contacts TEXT;";
                          }

                          alert(alertMessage);
                        }
                      });

                    // Close modal on background click
                    modal.addEventListener("click", (e) => {
                      if (e.target === modal) {
                        document.body.removeChild(modal);
                      }
                    });
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Contact
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Family Members */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Family Members
                    </h4>
                    <div className="space-y-3">
                      {/* Example family member - replace with actual data */}
                      <div className="p-3 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium text-sm">
                            Spouse/Partner
                          </h5>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                          >
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-sm text-gray-600">Not specified</p>
                        <div className="flex gap-2 mt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                          >
                            <Plus className="h-3 w-3 mr-1" />
                            Add
                          </Button>
                        </div>
                      </div>

                      <div className="p-3 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium text-sm">Children</h5>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                          >
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-sm text-gray-600">None listed</p>
                        <div className="flex gap-2 mt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                          >
                            <Plus className="h-3 w-3 mr-1" />
                            Add Child
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Professional Contacts */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <Building className="h-4 w-4" />
                      Professional Contacts
                    </h4>
                    <div className="space-y-3">
                      <div className="p-3 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium text-sm">Interpreter</h5>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                          >
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-sm text-gray-600">
                          {case_.preferredLanguage &&
                          case_.preferredLanguage !== "english"
                            ? "Interpreter may be needed"
                            : "Not required"}
                        </p>
                        {case_.preferredLanguage &&
                          case_.preferredLanguage !== "english" && (
                            <div className="flex gap-2 mt-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs"
                              >
                                <Plus className="h-3 w-3 mr-1" />
                                Assign Interpreter
                              </Button>
                            </div>
                          )}
                      </div>

                      <div className="p-3 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium text-sm">
                            Previous Attorney
                          </h5>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                          >
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-sm text-gray-600">None specified</p>
                        <div className="flex gap-2 mt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                          >
                            <Plus className="h-3 w-3 mr-1" />
                            Add
                          </Button>
                        </div>
                      </div>

                      <div className="p-3 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium text-sm">References</h5>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                          >
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-sm text-gray-600">None provided</p>
                        <div className="flex gap-2 mt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                          >
                            <Plus className="h-3 w-3 mr-1" />
                            Add Reference
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Communication History */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Communication History
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Phone className="h-4 w-4 mr-2" />
                    Log Call
                  </Button>
                  <Button variant="outline" size="sm">
                    <Mail className="h-4 w-4 mr-2" />
                    Log Email
                  </Button>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    New Entry
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Example communication entries */}
                  <div className="border-l-4 border-blue-500 pl-4 py-2">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-blue-500" />
                        <span className="font-medium text-sm">
                          Initial Consultation Email
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {case_.createdDate
                          ? new Date(case_.createdDate).toLocaleDateString()
                          : "Recent"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Initial case consultation and intake information collected
                      via email.
                    </p>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-green-500" />
                        <span className="font-medium text-sm">
                          Welcome Call
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {case_.createdDate
                          ? new Date(
                              new Date(case_.createdDate).getTime() +
                                24 * 60 * 60 * 1000,
                            ).toLocaleDateString()
                          : "Recent"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Welcome call completed. Client informed about case process
                      and next steps.
                    </p>
                  </div>

                  {/* Add new communication entry */}
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-sm mb-3">
                      Quick Communication Log
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Communication Type
                        </label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                          <option value="">Select type</option>
                          <option value="phone">Phone Call</option>
                          <option value="email">Email</option>
                          <option value="meeting">In-Person Meeting</option>
                          <option value="video">Video Call</option>
                          <option value="text">Text Message</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Date & Time
                        </label>
                        <Input type="datetime-local" className="text-sm" />
                      </div>
                    </div>
                    <div className="mt-3">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Summary/Notes
                      </label>
                      <Textarea
                        placeholder="Enter communication summary or notes..."
                        rows={2}
                        className="text-sm"
                      />
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button size="sm">
                        <Save className="h-3 w-3 mr-1" />
                        Save Entry
                      </Button>
                      <Button variant="outline" size="sm">
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Contact Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">1</div>
                    <div className="text-sm text-blue-600">Primary Client</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">0</div>
                    <div className="text-sm text-green-600">Family Members</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">2</div>
                    <div className="text-sm text-purple-600">
                      Communications
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Task Creation Modal */}
      <TaskCreationModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        caseId={case_?.id}
        relatedCase={case_}
        onTaskCreated={async (newTask) => {
          console.log("✅ New task created:", newTask);
          console.log("🔍 TASK CREATION VERIFICATION:");
          console.log("📋 Task ID:", newTask?.id);
          console.log("📋 Task caseId:", newTask?.caseId);
          console.log("📋 Task title:", newTask?.title);

          // Add to local state immediately
          setTasks((prev) => [...prev, newTask]);
          setIsTaskModalOpen(false);

          // Verify task was actually saved by checking database immediately
          setTimeout(async () => {
            console.log("🔄 VERIFICATION: Checking if task was saved...");
            try {
              const allTasksFromDB = await currentStore.getTasks();
              const justCreatedTask = allTasksFromDB.find(
                (t) => t.id === newTask?.id,
              );
              if (justCreatedTask) {
                console.log(
                  "✅ VERIFICATION SUCCESS: Task found in database:",
                  justCreatedTask,
                );
              } else {
                console.error(
                  "❌ VERIFICATION FAILED: Task NOT found in database!",
                );
                console.log(
                  "📋 All tasks in DB:",
                  allTasksFromDB.map((t) => ({
                    id: t.id,
                    title: t.title,
                    caseId: t.caseId,
                  })),
                );
              }
              refreshTasks();
            } catch (error) {
              console.error("❌ VERIFICATION ERROR:", error);
            }
          }, 2000);
        }}
      />

      {/* Task Editing Modal */}
      {editingTaskId && editingTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">Edit Task</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setEditingTaskId(null);
                  setEditingTask(null);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Task Title *
                </label>
                <Input
                  value={editingTask.title || ""}
                  onChange={(e) =>
                    setEditingTask((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  placeholder="Enter task title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                </label>
                <Textarea
                  value={editingTask.description || ""}
                  onChange={(e) =>
                    setEditingTask((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Enter task description"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Status
                  </label>
                  <select
                    value={editingTask.status || "pending"}
                    onChange={(e) =>
                      setEditingTask((prev) => ({
                        ...prev,
                        status: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="under-review">Under Review</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Priority
                  </label>
                  <select
                    value={editingTask.priority || "medium"}
                    onChange={(e) =>
                      setEditingTask((prev) => ({
                        ...prev,
                        priority: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Assigned To
                  </label>
                  <select
                    value={editingTask.assignedTo || ""}
                    onChange={(e) =>
                      setEditingTask((prev) => ({
                        ...prev,
                        assignedTo: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {TEAM_MEMBERS.map((member) => (
                      <option key={member} value={member}>
                        {member}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Due Date
                  </label>
                  <Input
                    type="date"
                    value={
                      editingTask.dueDate
                        ? new Date(editingTask.dueDate)
                            .toISOString()
                            .split("T")[0]
                        : ""
                    }
                    onChange={(e) =>
                      setEditingTask((prev) => ({
                        ...prev,
                        dueDate: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 p-6 border-t">
              <Button
                variant="outline"
                onClick={() => {
                  setEditingTaskId(null);
                  setEditingTask(null);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleTaskSave}>Save Changes</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Wrap the component with error boundary
export default function CaseDetailComprehensive() {
  const { id } = useParams<{ id: string }>();

  return (
    <CaseDetailErrorBoundary caseId={id}>
      <CaseDetailComprehensiveContent />
    </CaseDetailErrorBoundary>
  );
}
