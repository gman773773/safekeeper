import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Share2,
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useStoreOrFallback } from "@/lib/storeContext";
import { Case, Task, Client } from "@/lib/dataStore";
import { TaskCreationModal } from "@/components/ui/TaskCreationModal";
import { supabase } from "@/lib/supabase";

const TAB_OPTIONS = [
  { id: "overview", label: "Overview", icon: Eye },
  { id: "timeline", label: "Timeline & Tasks", icon: Activity },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "contacts", label: "Contacts", icon: Users },
  { id: "information", label: "Case Information", icon: Folder },
];

const TEAM_MEMBERS = ["Claire H. Kim", "Kyana", "Adrianna", "Itzel", "Brad"];

export default function CaseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentStore } = useStoreOrFallback();

  // Add error state for debugging
  const [error, setError] = useState<string | null>(null);

  // Debug: Log the case ID being accessed
  console.log("🆔 CaseDetail component mounted with ID:", id);

  const [activeTab, setActiveTab] = useState("overview");
  const [case_, setCase] = useState<Case | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editableCase, setEditableCase] = useState<Partial<Case>>({});
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [newTimelineEvent, setNewTimelineEvent] = useState({
    type: "event",
    title: "",
    description: "",
    assignedTo: "Claire H. Kim",
    dueDate: "",
  });
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [newContact, setNewContact] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
  });
  const [allContacts, setAllContacts] = useState<Client[]>([]);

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
      try {
        // Load case
        const caseData = await currentStore.getCase(id);
        console.log("📁 Case data loaded:", caseData);

        if (!caseData) {
          console.log("❌ No case found with ID:", id);
          // Try to get all cases to see what IDs exist
          const allCases = await currentStore.getCases();
          console.log(
            "📋 Available case IDs:",
            allCases.map((c) => c.id),
          );
        }

        setCase(caseData);
        setEditableCase(caseData || {});

        // Load client if case has client
        if (caseData?.clientId) {
          const clientData = await currentStore.getClient(caseData.clientId);
          setClient(clientData);
        }

        // Load case tasks
        const allTasks = await currentStore.getTasks();
        const caseTasks = allTasks.filter((task) => task.caseId === id);
        setTasks(caseTasks);

        // Load case documents
        const allDocuments = await currentStore.getDocuments();
        const caseDocuments = allDocuments.filter((doc) => doc.caseId === id);
        setDocuments(caseDocuments);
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
    loadContacts();
  }, [id, currentStore]);

  const loadContacts = async () => {
    try {
      const allClients = await currentStore.getClients();
      setAllContacts(allClients);
    } catch (error) {
      console.error("Error loading contacts:", error);
    }
  };

  const handleSaveCase = async () => {
    if (!case_?.id) {
      alert("No case ID found - cannot save");
      return;
    }

    try {
      console.log("💾 Saving case changes:", editableCase);
      console.log("📋 Case ID:", case_.id);

      const updatedCase = await currentStore.updateCase(case_.id, editableCase);

      console.log("✅ Case updated successfully:", updatedCase);

      // Refresh case data
      const freshCase = await currentStore.getCase(case_.id);
      if (freshCase) {
        setCase(freshCase);
        setEditableCase(freshCase);
      }

      setIsEditing(false);

      console.log("✅ Case saved successfully:", updatedCase);
      alert(
        "✅ Case information saved successfully! Changes will appear in the case table.",
      );

      // If client name was changed, also update the client record
      if (
        editableCase.clientName &&
        editableCase.clientName !== case_.clientName
      ) {
        try {
          const clients = await currentStore.getClients();
          const client = clients.find((c) => c.id === case_.clientId);
          if (client) {
            const [firstName, ...lastNameParts] = editableCase.clientName
              .trim()
              .split(" ");
            const lastName = lastNameParts.join(" ") || firstName;

            await currentStore.updateClient(client.id, {
              firstName: firstName,
              lastName: lastName,
            });
            console.log("✅ Client name updated as well");
          }
        } catch (clientError) {
          console.error("Failed to update client name:", clientError);
        }
      }
    } catch (error) {
      console.error("❌ Error saving case:", error);
      const errorMsg = error instanceof Error ? error.message : String(error);
      alert(`Failed to save case changes: ${errorMsg}`);
    }
  };

  const handleCancelEdit = () => {
    setEditableCase(case_ || {});
    setIsEditing(false);
  };

  const handleEditableChange = (field: keyof Case, value: any) => {
    setEditableCase((prev) => ({ ...prev, [field]: value }));
  };

  const handleShareCase = async () => {
    try {
      const shareUrl = `${window.location.origin}/cases/${case_?.id}`;
      console.log("Attempting to share case URL:", shareUrl);

      // Try multiple methods to copy to clipboard
      let copySuccess = false;

      // Method 1: Modern clipboard API
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(shareUrl);
          copySuccess = true;
          console.log("✅ Copied using navigator.clipboard");
        } catch (clipboardError) {
          console.log("Clipboard API failed:", clipboardError);
        }
      }

      // Method 2: Fallback using execCommand
      if (!copySuccess) {
        try {
          const textArea = document.createElement("textarea");
          textArea.value = shareUrl;
          textArea.style.position = "fixed";
          textArea.style.left = "-999999px";
          textArea.style.top = "-999999px";
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();

          const successful = document.execCommand("copy");
          document.body.removeChild(textArea);

          if (successful) {
            copySuccess = true;
            console.log("✅ Copied using execCommand");
          }
        } catch (execError) {
          console.log("execCommand failed:", execError);
        }
      }

      if (copySuccess) {
        alert("✅ Case link copied to clipboard!");
      } else {
        // Show the URL to user if copying failed
        const userResponse = prompt(
          "Unable to copy automatically. Please copy this link manually:",
          shareUrl,
        );
        console.log("Showed URL to user manually");
      }
    } catch (error) {
      console.error("Error in handleShareCase:", error);
      const shareUrl = `${window.location.origin}/cases/${case_?.id}`;
      prompt("Please copy this case link:", shareUrl);
    }
  };

  const handleExportCase = () => {
    if (!case_) return;

    // Create a new window for the PDF export
    const exportWindow = window.open("", "_blank");
    if (!exportWindow) {
      alert("Please allow pop-ups to export the case as PDF");
      return;
    }

    // Generate comprehensive HTML for PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Case Export - ${case_.caseTitle}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; color: #333; }
            .header { border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
            .case-title { font-size: 28px; font-weight: bold; color: #1e40af; margin: 0; }
            .case-subtitle { color: #6b7280; margin: 5px 0; }
            .section { margin: 30px 0; page-break-inside: avoid; }
            .section-title { font-size: 18px; font-weight: bold; color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 15px; }
            .field-group { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 15px 0; }
            .field { margin-bottom: 12px; }
            .field-label { font-weight: bold; color: #374151; margin-bottom: 4px; }
            .field-value { color: #6b7280; }
            .status-badge { display: inline-block; padding: 4px 12px; border-radius: 16px; font-size: 12px; font-weight: bold; }
            .status-active { background: #dcfce7; color: #16a34a; }
            .status-pending { background: #fef3c7; color: #d97706; }
            .priority-urgent { background: #fee2e2; color: #dc2626; }
            .priority-high { background: #fed7aa; color: #ea580c; }
            .priority-medium { background: #fef3c7; color: #d97706; }
            .priority-low { background: #dcfce7; color: #16a34a; }
            .task-item { padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; margin: 8px 0; }
            .contact-item { padding: 10px; border-left: 4px solid #3b82f6; margin: 8px 0; background: #f8fafc; }
            .document-item { padding: 10px; border: 1px solid #d1d5db; border-radius: 6px; margin: 6px 0; }
            @media print {
              body { margin: 20px; }
              .section { page-break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="case-title">${case_.caseTitle || "Untitled Case"}</h1>
            <div class="case-subtitle">
              Case ID: ${case_.id?.slice(-8) || "No ID"} |
              Type: ${case_.type?.toUpperCase()} |
              Status: <span class="status-badge status-${case_.status?.toLowerCase()}">${case_.status}</span> |
              Priority: <span class="status-badge priority-${case_.priority?.toLowerCase()}">${case_.priority?.toUpperCase()}</span>
            </div>
            <div class="case-subtitle">Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</div>
          </div>

          <div class="section">
            <h2 class="section-title">Case Summary</h2>
            <div class="field-group">
              <div class="field">
                <div class="field-label">Client Name:</div>
                <div class="field-value">${case_.clientName || "Not specified"}</div>
              </div>
              <div class="field">
                <div class="field-label">Assigned Attorney:</div>
                <div class="field-value">${case_.assignedAttorney || "Not assigned"}</div>
              </div>
              <div class="field">
                <div class="field-label">Case Filed Date:</div>
                <div class="field-value">${case_.createdDate ? new Date(case_.createdDate).toLocaleDateString() : "Not specified"}</div>
              </div>
              <div class="field">
                <div class="field-label">Next Hearing:</div>
                <div class="field-value">${case_.nextHearing ? new Date(case_.nextHearing).toLocaleDateString() : "Not scheduled"}</div>
              </div>
            </div>
            <div class="field">
              <div class="field-label">Case Description:</div>
              <div class="field-value">${case_.description || "No description provided"}</div>
            </div>
            <div class="field">
              <div class="field-label">Next Step:</div>
              <div class="field-value">${case_.nextStep || "No next step defined"}</div>
            </div>
          </div>

          ${
            client
              ? `
          <div class="section">
            <h2 class="section-title">Client Information</h2>
            <div class="field-group">
              <div class="field">
                <div class="field-label">Full Name:</div>
                <div class="field-value">${client.firstName} ${client.lastName}</div>
              </div>
              <div class="field">
                <div class="field-label">Email:</div>
                <div class="field-value">${client.email || "Not provided"}</div>
              </div>
              <div class="field">
                <div class="field-label">Phone:</div>
                <div class="field-value">${client.phone || "Not provided"}</div>
              </div>
              <div class="field">
                <div class="field-label">Status:</div>
                <div class="field-value">${client.status || "Unknown"}</div>
              </div>
            </div>
          </div>
          `
              : ""
          }

          ${
            case_.type === "idco" && (case_.idocNumber || case_.facility)
              ? `
          <div class="section">
            <h2 class="section-title">IDCO Case Details</h2>
            <div class="field-group">
              <div class="field">
                <div class="field-label">IDOC Number:</div>
                <div class="field-value">${case_.idocNumber || "Not specified"}</div>
              </div>
              <div class="field">
                <div class="field-label">Facility:</div>
                <div class="field-value">${case_.facility || "Not specified"}</div>
              </div>
              <div class="field">
                <div class="field-label">Expected Release:</div>
                <div class="field-value">${case_.expectedRelease ? new Date(case_.expectedRelease).toLocaleDateString() : "Not specified"}</div>
              </div>
              <div class="field">
                <div class="field-label">Eligibility Status:</div>
                <div class="field-value">${case_.eligibilityStatus || "Not determined"}</div>
              </div>
            </div>
          </div>
          `
              : ""
          }

          ${
            tasks && tasks.length > 0
              ? `
          <div class="section">
            <h2 class="section-title">Tasks (${tasks.length})</h2>
            ${tasks
              .map(
                (task) => `
              <div class="task-item">
                <div style="display: flex; justify-content: between; align-items: center; margin-bottom: 8px;">
                  <strong>${task.title}</strong>
                  <span class="status-badge status-${task.status?.toLowerCase()}" style="margin-left: auto;">${task.status}</span>
                </div>
                <div class="field-value">
                  Assigned to: ${task.assignedTo} |
                  Priority: ${task.priority} |
                  Due: ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
                </div>
                ${task.description ? `<div class="field-value" style="margin-top: 6px;">${task.description}</div>` : ""}
              </div>
            `,
              )
              .join("")}
          </div>
          `
              : ""
          }

          ${
            documents && documents.length > 0
              ? `
          <div class="section">
            <h2 class="section-title">Documents (${documents.length})</h2>
            ${documents
              .map(
                (doc) => `
              <div class="document-item">
                <strong>${doc.title}</strong>
                <div class="field-value">
                  File: ${doc.fileName} |
                  Size: ${(doc.fileSize / 1024).toFixed(1)} KB |
                  Uploaded: ${doc.uploadedDate ? new Date(doc.uploadedDate).toLocaleDateString() : "Unknown"}
                </div>
                ${doc.description ? `<div class="field-value">${doc.description}</div>` : ""}
              </div>
            `,
              )
              .join("")}
          </div>
          `
              : ""
          }

          <div class="section">
            <h2 class="section-title">Legal Details</h2>
            <div class="field-group">
              <div class="field">
                <div class="field-label">Jurisdiction:</div>
                <div class="field-value">${case_.jurisdiction || "Not specified"}</div>
              </div>
              <div class="field">
                <div class="field-label">Court Name:</div>
                <div class="field-value">${case_.courtName || "Not specified"}</div>
              </div>
            </div>
            ${
              case_.charges && case_.charges.length > 0
                ? `
              <div class="field">
                <div class="field-label">Charges:</div>
                <div class="field-value">${case_.charges.join(", ")}</div>
              </div>
            `
                : ""
            }
          </div>

          <div style="margin-top: 50px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 12px;">
            <p>This case export was generated from the Claire H. Kim Law Practice Management System</p>
            <p>Export Date: ${new Date().toLocaleDateString()} • Case ID: ${case_.id}</p>
          </div>
        </body>
      </html>
    `;

    exportWindow.document.write(htmlContent);
    exportWindow.document.close();

    // Auto-trigger print dialog after a short delay
    setTimeout(() => {
      exportWindow.print();
    }, 500);
  };

  const handleCaseSettings = () => {
    setIsEditing(true);
    setActiveTab("information");
  };

  const handleDebug = () => {
    console.log("=== CASE DEBUG INFO ===");
    console.log("Case Data:", case_);
    console.log("Client Data:", client);
    console.log("Tasks:", tasks);
    console.log("Documents:", documents);
    console.log("Editable Case:", editableCase);
    alert(
      "Debug information logged to console. Check the browser console for details.",
    );
  };

  const handleContactClient = (method: "email" | "text") => {
    if (!case_?.clientEmail && method === "email") {
      alert("No email address available for this client");
      return;
    }

    if (method === "email") {
      window.open(
        `mailto:${case_?.clientEmail}?subject=Regarding your case: ${case_?.caseTitle}`,
      );
    } else {
      alert("Text messaging integration will be implemented");
    }
  };

  const handleDocumentUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file || !case_?.id) return;

    setUploading(true);
    try {
      console.log("🔍 Starting document upload for file:", file.name);
      const fileName = `${Date.now()}-${file.name}`;
      const filePath = `documents/${fileName}`;

      // Skip storage upload for now and just create the document record
      console.log("⚠️ Skipping Supabase storage upload (bucket may not exist)");
      let fileUrl = `local://${file.name}`;

      // Alternative: Try storage upload but don't fail if it doesn't work
      try {
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("documents")
          .upload(filePath, file);

        if (uploadData && !uploadError) {
          const { data: urlData } = supabase.storage
            .from("documents")
            .getPublicUrl(filePath);
          fileUrl = urlData.publicUrl;
          console.log("✅ File uploaded to storage successfully");
        } else {
          console.log(
            "⚠️ Storage upload failed, using local reference:",
            uploadError,
          );
        }
      } catch (storageError) {
        console.log(
          "⚠️ Storage not available, using local reference:",
          storageError,
        );
      }

      // Create document record
      const documentData = {
        title: file.name.replace(/\.[^/.]+$/, ""), // Remove file extension
        description: `Document uploaded for case ${case_.caseTitle}`,
        type: "other" as const,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        caseId: case_.id,
        uploadedBy: "Claire H. Kim",
        tags: [],
        isConfidential: false,
        fileUrl: fileUrl || `local://${file.name}`,
      };

      console.log("🔍 Creating document record with data:", documentData);
      const newDoc = await currentStore.addDocument(documentData);

      console.log("✅ Document record created:", newDoc);

      // Refresh documents
      try {
        const allDocuments = await currentStore.getDocuments();
        const caseDocuments = allDocuments.filter(
          (doc) => doc.caseId === case_.id,
        );
        setDocuments(caseDocuments);
        console.log("✅ Documents list refreshed:", caseDocuments);
      } catch (refreshError) {
        console.log("⚠️ Failed to refresh documents list:", refreshError);
      }

      alert(`✅ Document "${file.name}" uploaded successfully!`);

      // Reset the file input
      event.target.value = "";
    } catch (error) {
      console.error("Error uploading document:", error);
      alert("Failed to upload document");
    } finally {
      setUploading(false);
    }
  };

  const handleAddTimelineEvent = async () => {
    if (!newTimelineEvent.title.trim() || !case_?.id) return;

    try {
      if (newTimelineEvent.type === "task") {
        // Create as task
        const taskData = {
          title: newTimelineEvent.title,
          description: newTimelineEvent.description || undefined,
          status: "pending" as const,
          priority: "medium" as const,
          assignedTo: newTimelineEvent.assignedTo,
          createdBy: "Claire H. Kim",
          caseId: case_.id,
          dueDate: newTimelineEvent.dueDate || undefined,
          billable: false,
          tags: [],
        };

        console.log("Creating timeline task:", taskData);
        const newTask = await currentStore.addTask(taskData);

        if (!newTask) {
          throw new Error("Failed to create timeline task");
        }

        // Refresh tasks
        const allTasks = await currentStore.getTasks();
        const caseTasks = allTasks.filter((task) => task.caseId === case_.id);
        setTasks(caseTasks);
      } else {
        // Create as calendar event
        const eventData = {
          title: newTimelineEvent.title,
          description: newTimelineEvent.description || undefined,
          type: "other" as const,
          startDate: newTimelineEvent.dueDate || new Date().toISOString(),
          isAllDay: false,
          caseId: case_.id,
          createdBy: "Claire H. Kim",
        };

        console.log("Creating timeline event:", eventData);
        const newEvent = await currentStore.addEvent(eventData);

        if (!newEvent) {
          throw new Error("Failed to create timeline event");
        }
      }

      // Reset form
      setNewTimelineEvent({
        type: "event",
        title: "",
        description: "",
        assignedTo: "Claire H. Kim",
        dueDate: "",
      });

      console.log("Timeline event added successfully");
    } catch (error) {
      console.error("Error adding timeline event:", error);
      alert("Failed to add timeline event");
    }
  };

  const handleAddContact = async () => {
    if (!newContact.name.trim()) return;

    try {
      // Create a client record for this contact
      const [firstName, ...lastNameParts] = newContact.name.trim().split(" ");
      const lastName = lastNameParts.join(" ") || firstName;

      const clientData = {
        firstName: firstName,
        lastName: lastName,
        email: newContact.email || undefined,
        phone: newContact.phone || undefined,
        status: "active" as const,
        clientType: "individual" as const,
        source: `Added as contact for case ${case_?.caseTitle}`,
        assignedAttorney: case_?.assignedAttorney || "Claire H. Kim",
        totalCases: 0,
        totalBilled: 0,
        outstandingBalance: 0,
        lastContact: new Date().toISOString().split("T")[0],
        notes: `Role: ${newContact.role}`,
      };

      console.log("Creating contact as client:", clientData);
      const newClient = await currentStore.addClient(clientData);

      if (!newClient) {
        throw new Error("Failed to create contact");
      }

      alert(`Contact "${newContact.name}" added successfully!`);

      // Refresh contacts list
      await loadContacts();

      setNewContact({
        name: "",
        email: "",
        phone: "",
        role: "",
      });
    } catch (error) {
      console.error("Error adding contact:", error);
      const errorMsg = error instanceof Error ? error.message : String(error);
      alert(`Failed to add contact: ${errorMsg}`);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "motion-filed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "under-review":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "completed":
        return "bg-gray-100 text-gray-800 border-gray-200";
      case "intake":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const renderQuickActions = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid gap-2">
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleContactClient("email")}
          >
            <Mail className="h-4 w-4 mr-2" />
            Email Client
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => handleContactClient("text")}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Text Client
          </Button>
        </div>

        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={() => setIsTaskModalOpen(true)}
        >
          <CheckSquare className="h-4 w-4 mr-2" />
          Create Task
        </Button>

        <div>
          <input
            type="file"
            id="document-upload"
            className="hidden"
            onChange={handleDocumentUpload}
            disabled={uploading}
          />
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => document.getElementById("document-upload")?.click()}
            disabled={uploading}
          >
            <Upload className="h-4 w-4 mr-2" />
            {uploading ? "Uploading..." : "Upload Document"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderOverview = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Case Info */}
      <div className="lg:col-span-2 space-y-6">
        {/* Case Summary */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-semibold">Case Summary</h3>
                  <Badge className={getStatusColor(case_?.status || "")}>
                    {case_?.status === "motion-filed"
                      ? "Active"
                      : case_?.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Case Details - {case_?.type?.toUpperCase()}
                </p>
              </div>
              {!isEditing ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCancelEdit}
                  >
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleSaveCase}>
                    <Save className="h-4 w-4 mr-1" />
                    Save
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-muted-foreground">Case Type</span>
                {isEditing ? (
                  <select
                    value={editableCase.type || case_?.type || ""}
                    onChange={(e) =>
                      handleEditableChange("type", e.target.value)
                    }
                    className="w-full p-2 border rounded text-sm"
                  >
                    <option value="idco">IDCO</option>
                    <option value="private">Private</option>
                    <option value="general">General</option>
                  </select>
                ) : (
                  <div className="font-medium">
                    {case_?.type?.toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <span className="text-sm text-muted-foreground">
                  Assigned Staff
                </span>
                {isEditing ? (
                  <select
                    value={
                      editableCase.assignedAttorney ||
                      case_?.assignedAttorney ||
                      ""
                    }
                    onChange={(e) =>
                      handleEditableChange("assignedAttorney", e.target.value)
                    }
                    className="w-full p-2 border rounded text-sm"
                  >
                    {TEAM_MEMBERS.map((member) => (
                      <option key={member} value={member}>
                        {member}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="font-medium">
                    {case_?.assignedAttorney || "Unassigned"}
                  </div>
                )}
              </div>
              <div>
                <span className="text-sm text-muted-foreground">
                  Case Status
                </span>
                {isEditing ? (
                  <select
                    value={editableCase.status || case_?.status || ""}
                    onChange={(e) =>
                      handleEditableChange("status", e.target.value)
                    }
                    className="w-full p-2 border rounded text-sm"
                  >
                    <option value="intake">Intake</option>
                    <option value="active">Active</option>
                    <option value="motion-filed">Motion Filed</option>
                    <option value="under-review">Under Review</option>
                    <option value="completed">Completed</option>
                  </select>
                ) : (
                  <div className="font-medium">
                    {case_?.status || "Not set"}
                  </div>
                )}
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Priority</span>
                {isEditing ? (
                  <select
                    value={editableCase.priority || case_?.priority || "medium"}
                    onChange={(e) =>
                      handleEditableChange("priority", e.target.value)
                    }
                    className="w-full p-2 border rounded text-sm"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                ) : (
                  <div className="font-medium">
                    {case_?.priority || "Medium"}
                  </div>
                )}
              </div>
            </div>

            {isEditing && (
              <div className="space-y-4 pt-4 border-t">
                <div>
                  <span className="text-sm text-muted-foreground block mb-2">
                    Case Title
                  </span>
                  <Input
                    value={editableCase.caseTitle || case_?.caseTitle || ""}
                    onChange={(e) =>
                      handleEditableChange("caseTitle", e.target.value)
                    }
                    placeholder="Enter case title"
                    className="text-sm"
                  />
                </div>
                <div>
                  <span className="text-sm text-muted-foreground block mb-2">
                    Client Name
                  </span>
                  <Input
                    value={editableCase.clientName || case_?.clientName || ""}
                    onChange={(e) =>
                      handleEditableChange("clientName", e.target.value)
                    }
                    placeholder="Enter client name"
                    className="text-sm"
                  />
                </div>
                <div>
                  <span className="text-sm text-muted-foreground block mb-2">
                    Next Hearing
                  </span>
                  <Input
                    type="datetime-local"
                    value={editableCase.nextHearing || case_?.nextHearing || ""}
                    onChange={(e) =>
                      handleEditableChange("nextHearing", e.target.value)
                    }
                    className="text-sm"
                  />
                </div>
                <div>
                  <span className="text-sm text-muted-foreground block mb-2">
                    Description
                  </span>
                  <Textarea
                    value={editableCase.description || case_?.description || ""}
                    onChange={(e) =>
                      handleEditableChange("description", e.target.value)
                    }
                    placeholder="Case description and notes"
                    rows={3}
                    className="text-sm"
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Client Information */}
        {client && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Client Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback>
                    {client.firstName?.[0]}
                    {client.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h4 className="font-semibold">
                    {client.firstName} {client.lastName}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {client.email}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-sm">
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {client.phone}
                    </span>
                    <span className="flex items-center gap-1">
                      <Building className="h-3 w-3" />
                      {client.clientType}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Timeline & Tasks Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Timeline & Tasks
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto"
                onClick={() => setActiveTab("timeline")}
              >
                View All
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Active Tasks */}
              {tasks &&
                tasks.filter((t) => t.status !== "completed").length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <CheckSquare className="h-4 w-4" />
                      Active Tasks (
                      {tasks.filter((t) => t.status !== "completed").length})
                    </h4>
                    <div className="space-y-2">
                      {tasks
                        .filter((t) => t.status !== "completed")
                        .slice(0, 3)
                        .map((task) => (
                          <div
                            key={task.id}
                            className="flex items-center gap-3 p-2 border rounded-lg bg-gray-50"
                          >
                            <div
                              className={`w-3 h-3 rounded-full ${
                                task.priority === "urgent"
                                  ? "bg-red-500"
                                  : task.priority === "high"
                                    ? "bg-orange-500"
                                    : task.priority === "medium"
                                      ? "bg-yellow-500"
                                      : "bg-green-500"
                              }`}
                            />
                            <div className="flex-1">
                              <div className="font-medium text-sm">
                                {task.title}
                              </div>
                              <div className="text-xs text-gray-500">
                                {task.assignedTo} • Due:{" "}
                                {task.dueDate
                                  ? new Date(task.dueDate).toLocaleDateString()
                                  : "No date"}
                              </div>
                            </div>
                            <Badge variant="secondary" className="text-xs">
                              {task.status}
                            </Badge>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

              {/* Recent Timeline Events */}
              {events && events.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    Recent Events
                  </h4>
                  <div className="space-y-2">
                    {events.slice(0, 2).map((event) => (
                      <div
                        key={event.id}
                        className="flex items-start gap-3 p-2 border-l-4 border-blue-200 bg-blue-50"
                      >
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div className="flex-1">
                          <div className="font-medium text-sm">
                            {event.title}
                          </div>
                          <div className="text-xs text-gray-500">
                            {event.startDate
                              ? new Date(event.startDate).toLocaleDateString()
                              : "No date"}
                          </div>
                          {event.description && (
                            <div className="text-xs text-gray-600 mt-1">
                              {event.description.substring(0, 60)}
                              {event.description.length > 60 ? "..." : ""}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Empty State */}
              {(!tasks || tasks.length === 0) &&
                (!events || events.length === 0) && (
                  <div className="text-center py-6 text-gray-500">
                    <Activity className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                    <div className="text-sm">
                      No timeline events or tasks yet
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveTab("timeline")}
                      className="mt-2"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add First Item
                    </Button>
                  </div>
                )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Quick Actions */}
        {renderQuickActions()}

        {/* Case Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Case Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm">Tasks</span>
              <span className="font-medium">{tasks.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Documents</span>
              <span className="font-medium">{documents.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Next Hearing</span>
              <span className="font-medium text-sm">
                {case_?.nextHearing
                  ? new Date(case_.nextHearing).toLocaleDateString()
                  : "Not scheduled"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderTimelineAndTasks = () => (
    <div className="space-y-6">
      {/* Header with tabs for timeline vs tasks view */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Timeline & Tasks</h3>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsTaskModalOpen(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Quick Add Section */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Add</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select
                value={newTimelineEvent.type}
                onChange={(e) =>
                  setNewTimelineEvent((prev) => ({
                    ...prev,
                    type: e.target.value,
                  }))
                }
                className="w-full p-2 border rounded text-sm"
              >
                <option value="task">Task</option>
                <option value="event">Timeline Event</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Assigned To
              </label>
              <select
                value={newTimelineEvent.assignedTo}
                onChange={(e) =>
                  setNewTimelineEvent((prev) => ({
                    ...prev,
                    assignedTo: e.target.value,
                  }))
                }
                className="w-full p-2 border rounded text-sm"
              >
                {TEAM_MEMBERS.map((member) => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <Input
                value={newTimelineEvent.title}
                onChange={(e) =>
                  setNewTimelineEvent((prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                placeholder="Task or event title"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <Textarea
                value={newTimelineEvent.description}
                onChange={(e) =>
                  setNewTimelineEvent((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Additional details"
                rows={2}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Due Date</label>
              <Input
                type="datetime-local"
                value={newTimelineEvent.dueDate}
                onChange={(e) =>
                  setNewTimelineEvent((prev) => ({
                    ...prev,
                    dueDate: e.target.value,
                  }))
                }
              />
            </div>
          </div>
          <Button
            onClick={handleAddTimelineEvent}
            disabled={!newTimelineEvent.title.trim()}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            {newTimelineEvent.type === "task"
              ? "Add Task"
              : "Add Timeline Event"}
          </Button>
        </CardContent>
      </Card>

      {/* Combined Timeline & Tasks Display */}
      <Card>
        <CardHeader>
          <CardTitle>Case Timeline & Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Tasks Section */}
            {tasks && tasks.length > 0 && (
              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-3 flex items-center gap-2">
                  <CheckSquare className="h-4 w-4" />
                  Active Tasks (
                  {tasks.filter((t) => t.status !== "completed").length})
                </h4>
                <div className="space-y-2">
                  {tasks
                    .filter((t) => t.status !== "completed")
                    .map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50"
                      >
                        <div
                          className={`w-3 h-3 rounded-full ${
                            task.priority === "urgent"
                              ? "bg-red-500"
                              : task.priority === "high"
                                ? "bg-orange-500"
                                : task.priority === "medium"
                                  ? "bg-yellow-500"
                                  : "bg-green-500"
                          }`}
                        />
                        <div className="flex-1">
                          <div className="font-medium text-sm">
                            {task.title}
                          </div>
                          <div className="text-xs text-gray-500">
                            Assigned to {task.assignedTo} • Due:{" "}
                            {task.dueDate
                              ? new Date(task.dueDate).toLocaleDateString()
                              : "No due date"}
                          </div>
                        </div>
                        <Badge
                          variant={
                            task.status === "in-progress"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {task.status}
                        </Badge>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Timeline Events */}
            {events && events.length > 0 && (
              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Timeline Events
                </h4>
                <div className="space-y-3 relative">
                  <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200"></div>
                  {events.map((event, index) => (
                    <div key={event.id} className="flex gap-4 relative">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center relative z-10">
                        <Activity className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="font-medium text-sm">{event.title}</div>
                        <div className="text-xs text-gray-500">
                          {event.startDate
                            ? new Date(event.startDate).toLocaleDateString()
                            : "No date"}
                        </div>
                        {event.description && (
                          <div className="text-sm text-gray-600 mt-1">
                            {event.description}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {(!tasks || tasks.length === 0) &&
              (!events || events.length === 0) && (
                <div className="text-center py-8">
                  <Activity className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <div className="text-sm text-gray-500">
                    No timeline events or tasks yet
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    Add your first task or timeline event above
                  </div>
                </div>
              )}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderTimeline = () => (
    <div className="space-y-6">
      {/* Add New Timeline Event */}
      <Card>
        <CardHeader>
          <CardTitle>Add Timeline Event</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select
                value={newTimelineEvent.type}
                onChange={(e) =>
                  setNewTimelineEvent((prev) => ({
                    ...prev,
                    type: e.target.value,
                  }))
                }
                className="w-full p-2 border rounded text-sm"
              >
                <option value="event">Event</option>
                <option value="task">Task</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Assigned To
              </label>
              <select
                value={newTimelineEvent.assignedTo}
                onChange={(e) =>
                  setNewTimelineEvent((prev) => ({
                    ...prev,
                    assignedTo: e.target.value,
                  }))
                }
                className="w-full p-2 border rounded text-sm"
              >
                {TEAM_MEMBERS.map((member) => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <Input
              value={newTimelineEvent.title}
              onChange={(e) =>
                setNewTimelineEvent((prev) => ({
                  ...prev,
                  title: e.target.value,
                }))
              }
              placeholder="Event or task title"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Description
            </label>
            <Textarea
              value={newTimelineEvent.description}
              onChange={(e) =>
                setNewTimelineEvent((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Additional details"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Date/Due Date
            </label>
            <Input
              type="datetime-local"
              value={newTimelineEvent.dueDate}
              onChange={(e) =>
                setNewTimelineEvent((prev) => ({
                  ...prev,
                  dueDate: e.target.value,
                }))
              }
            />
          </div>
          <Button
            onClick={handleAddTimelineEvent}
            disabled={!newTimelineEvent.title.trim()}
          >
            Add to Timeline
          </Button>
        </CardContent>
      </Card>

      {/* Timeline Events */}
      <Card>
        <CardHeader>
          <CardTitle>Case Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tasks.map((task, index) => (
              <div key={task.id} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <CheckSquare className="h-4 w-4 text-blue-600" />
                  </div>
                  {index < tasks.length - 1 && (
                    <div className="w-px h-8 bg-gray-200"></div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">{task.title}</span>
                    <span className="text-sm text-muted-foreground">
                      {task.dueDate &&
                        new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {task.description}
                  </p>
                  <div className="text-xs text-gray-500 mt-1">
                    Assigned to: {task.assignedTo} • Status: {task.status}
                  </div>
                </div>
              </div>
            ))}

            {tasks.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Activity className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <div className="text-sm">No timeline events yet</div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderDocuments = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Documents</h3>
        <div>
          <input
            type="file"
            id="doc-upload-main"
            className="hidden"
            onChange={handleDocumentUpload}
            disabled={uploading}
          />
          <Button
            onClick={() => document.getElementById("doc-upload-main")?.click()}
            disabled={uploading}
          >
            <Upload className="h-4 w-4 mr-2" />
            {uploading ? "Uploading..." : "Upload Document"}
          </Button>
        </div>
      </div>

      <div className="grid gap-4">
        {documents.map((doc) => (
          <Card key={doc.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-blue-500" />
                  <div>
                    <h4 className="font-medium">{doc.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {doc.fileName} • {(doc.fileSize / 1024).toFixed(1)} KB
                    </p>
                    <div className="text-xs text-gray-500">
                      Uploaded {new Date(doc.uploadedDate).toLocaleDateString()}{" "}
                      by {doc.uploadedBy}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {doc.fileUrl && doc.fileUrl.startsWith("http") && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(doc.fileUrl)}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {documents.length === 0 && (
          <Card>
            <CardContent className="p-6">
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  No documents uploaded
                </h3>
                <p className="text-gray-500 mb-4">
                  Upload case documents, court filings, and client
                  communications
                </p>
                <Button
                  onClick={() =>
                    document.getElementById("doc-upload-main")?.click()
                  }
                  disabled={uploading}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload First Document
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );

  const renderTasks = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Tasks</h3>
        <Button onClick={() => setIsTaskModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Task
        </Button>
      </div>

      {tasks.length > 0 ? (
        <div className="space-y-3">
          {tasks.map((task) => (
            <Card key={task.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium">{task.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {task.description}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {task.assignedTo}
                      </span>
                      {task.dueDate && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge variant="outline">{task.status}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-6">
            <div className="text-center py-8">
              <CheckSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No tasks created</h3>
              <p className="text-gray-500 mb-4">
                Create tasks and deadlines to keep track of case progress
              </p>
              <Button onClick={() => setIsTaskModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Task
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderContacts = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Contacts</h3>
      </div>

      {/* Add New Contact */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Contact</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <Input
                value={newContact.name}
                onChange={(e) =>
                  setNewContact((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Contact name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Role</label>
              <Input
                value={newContact.role}
                onChange={(e) =>
                  setNewContact((prev) => ({ ...prev, role: e.target.value }))
                }
                placeholder="e.g., Prosecutor, Judge, Witness"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <Input
                type="email"
                value={newContact.email}
                onChange={(e) =>
                  setNewContact((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder="contact@email.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <Input
                value={newContact.phone}
                onChange={(e) =>
                  setNewContact((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="(555) 123-4567"
              />
            </div>
          </div>
          <Button onClick={handleAddContact} disabled={!newContact.name.trim()}>
            Add Contact
          </Button>
        </CardContent>
      </Card>

      {/* All Contacts */}
      <Card>
        <CardHeader>
          <CardTitle>All Contacts ({allContacts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {allContacts.length > 0 ? (
            <div className="space-y-3">
              {allContacts.slice(0, 15).map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                  onClick={() => {
                    alert(
                      `Contact Details:\n\nName: ${contact.firstName} ${contact.lastName}\nEmail: ${contact.email || "Not provided"}\nPhone: ${contact.phone || "Not provided"}\nStatus: ${contact.status}\nNotes: ${contact.notes || "No notes"}`,
                    );
                  }}
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs">
                      {contact.firstName?.[0]}
                      {contact.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="font-medium text-sm">
                      {contact.firstName} {contact.lastName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {contact.email && (
                        <span className="mr-3">{contact.email}</span>
                      )}
                      {contact.phone && <span>{contact.phone}</span>}
                    </div>
                    {contact.notes && (
                      <div className="text-xs text-blue-600 mt-1">
                        Note: {contact.notes.substring(0, 50)}
                        {contact.notes.length > 50 ? "..." : ""}
                      </div>
                    )}
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {contact.status}
                  </Badge>
                </div>
              ))}
              {allContacts.length > 15 && (
                <div className="text-center text-sm text-gray-500 mt-3">
                  ... and {allContacts.length - 15} more contacts
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <Users className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <div className="text-sm">No contacts added yet</div>
              <div className="text-xs mt-1">Add your first contact above</div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Primary Client */}
      {client && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Avatar className="h-12 w-12">
                <AvatarFallback>
                  {client.firstName?.[0]}
                  {client.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h4 className="font-semibold">
                  {client.firstName} {client.lastName}
                </h4>
                <p className="text-sm text-muted-foreground">Primary Client</p>
                <div className="flex flex-col gap-1 mt-2 text-sm">
                  <span className="flex items-center gap-2">
                    <Mail className="h-3 w-3" />
                    {client.email}
                  </span>
                  <span className="flex items-center gap-2">
                    <Phone className="h-3 w-3" />
                    {client.phone}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderCaseInformation = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Complete Case Information</h3>

      <div className="grid gap-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Case Title
                </label>
                <Input
                  value={editableCase.caseTitle || case_?.caseTitle || ""}
                  onChange={(e) =>
                    handleEditableChange("caseTitle", e.target.value)
                  }
                  placeholder="Case title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Client Name
                </label>
                <Input
                  value={editableCase.clientName || case_?.clientName || ""}
                  onChange={(e) =>
                    handleEditableChange("clientName", e.target.value)
                  }
                  placeholder="Client name"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Case ID
                </label>
                <div className="p-2 bg-gray-50 border rounded font-mono text-sm">
                  {case_?.id || "Not assigned"}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  System-generated unique identifier
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Assigned Attorney
                </label>
                <Input
                  value={
                    editableCase.assignedAttorney ||
                    case_?.assignedAttorney ||
                    ""
                  }
                  onChange={(e) =>
                    handleEditableChange("assignedAttorney", e.target.value)
                  }
                  placeholder="Attorney name"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <Textarea
                value={editableCase.description || case_?.description || ""}
                onChange={(e) =>
                  handleEditableChange("description", e.target.value)
                }
                placeholder="Case description and notes"
                rows={4}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Next Step
              </label>
              <Textarea
                value={editableCase.nextStep || case_?.nextStep || ""}
                onChange={(e) =>
                  handleEditableChange("nextStep", e.target.value)
                }
                placeholder="What's the next action required for this case?"
                rows={2}
              />
            </div>
          </CardContent>
        </Card>

        {/* Legal Details */}
        <Card>
          <CardHeader>
            <CardTitle>Legal Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Jurisdiction
                </label>
                <Input
                  value={editableCase.jurisdiction || case_?.jurisdiction || ""}
                  onChange={(e) =>
                    handleEditableChange("jurisdiction", e.target.value)
                  }
                  placeholder="e.g., Cook County, IL"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Court Name
                </label>
                <Input
                  value={editableCase.courtName || case_?.courtName || ""}
                  onChange={(e) =>
                    handleEditableChange("courtName", e.target.value)
                  }
                  placeholder="Name of the court"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Conviction Date
                </label>
                <Input
                  type="date"
                  value={
                    editableCase.convictionDate || case_?.convictionDate || ""
                  }
                  onChange={(e) =>
                    handleEditableChange("convictionDate", e.target.value)
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Sentence
                </label>
                <Input
                  value={editableCase.sentence || case_?.sentence || ""}
                  onChange={(e) =>
                    handleEditableChange("sentence", e.target.value)
                  }
                  placeholder="Sentence details"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* IDCO Specific Fields */}
        {(case_?.type === "idco" || editableCase.type === "idco") && (
          <Card>
            <CardHeader>
              <CardTitle>IDCO Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    IDOC Number
                  </label>
                  <Input
                    value={editableCase.idocNumber || case_?.idocNumber || ""}
                    onChange={(e) =>
                      handleEditableChange("idocNumber", e.target.value)
                    }
                    placeholder="IDOC number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Facility
                  </label>
                  <Input
                    value={editableCase.facility || case_?.facility || ""}
                    onChange={(e) =>
                      handleEditableChange("facility", e.target.value)
                    }
                    placeholder="Correctional facility"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Expected Release
                  </label>
                  <Input
                    type="date"
                    value={
                      editableCase.expectedRelease ||
                      case_?.expectedRelease ||
                      ""
                    }
                    onChange={(e) =>
                      handleEditableChange("expectedRelease", e.target.value)
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Eligibility Status
                  </label>
                  <select
                    value={
                      editableCase.eligibilityStatus ||
                      case_?.eligibilityStatus ||
                      "pending"
                    }
                    onChange={(e) =>
                      handleEditableChange("eligibilityStatus", e.target.value)
                    }
                    className="w-full p-2 border rounded text-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="eligible">Eligible</option>
                    <option value="ineligible">Ineligible</option>
                    <option value="under-review">Under Review</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Private Case Fields */}
        {(case_?.type === "private" || editableCase.type === "private") && (
          <Card>
            <CardHeader>
              <CardTitle>Private Case Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Retainer Amount
                  </label>
                  <Input
                    type="number"
                    value={
                      editableCase.retainerAmount || case_?.retainerAmount || ""
                    }
                    onChange={(e) =>
                      handleEditableChange(
                        "retainerAmount",
                        parseFloat(e.target.value),
                      )
                    }
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Hourly Rate
                  </label>
                  <Input
                    type="number"
                    value={editableCase.hourlyRate || case_?.hourlyRate || ""}
                    onChange={(e) =>
                      handleEditableChange(
                        "hourlyRate",
                        parseFloat(e.target.value),
                      )
                    }
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Total Billed
                  </label>
                  <Input
                    type="number"
                    value={editableCase.totalBilled || case_?.totalBilled || ""}
                    onChange={(e) =>
                      handleEditableChange(
                        "totalBilled",
                        parseFloat(e.target.value),
                      )
                    }
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Outstanding Balance
                  </label>
                  <Input
                    type="number"
                    value={
                      editableCase.outstandingBalance ||
                      case_?.outstandingBalance ||
                      ""
                    }
                    onChange={(e) =>
                      handleEditableChange(
                        "outstandingBalance",
                        parseFloat(e.target.value),
                      )
                    }
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Client Tier
                  </label>
                  <select
                    value={
                      editableCase.clientTier || case_?.clientTier || "standard"
                    }
                    onChange={(e) =>
                      handleEditableChange("clientTier", e.target.value)
                    }
                    className="w-full p-2 border rounded text-sm"
                  >
                    <option value="standard">Standard</option>
                    <option value="premium">Premium</option>
                    <option value="platinum">Platinum</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Immigration Specific Fields */}
        <Card>
          <CardHeader>
            <CardTitle>Immigration Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Country of Origin
                </label>
                <Input
                  value={editableCase.countryOfOrigin || ""}
                  onChange={(e) =>
                    handleEditableChange("countryOfOrigin", e.target.value)
                  }
                  placeholder="e.g., Mexico, El Salvador"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Immigration Status
                </label>
                <select
                  value={editableCase.immigrationStatus || ""}
                  onChange={(e) =>
                    handleEditableChange("immigrationStatus", e.target.value)
                  }
                  className="w-full p-2 border rounded text-sm"
                >
                  <option value="">Select Status</option>
                  <option value="undocumented">Undocumented</option>
                  <option value="lpr">Lawful Permanent Resident</option>
                  <option value="asylee">Asylee</option>
                  <option value="refugee">Refugee</option>
                  <option value="tps">TPS Recipient</option>
                  <option value="daca">DACA Recipient</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  A-Number
                </label>
                <Input
                  value={editableCase.aNumber || ""}
                  onChange={(e) =>
                    handleEditableChange("aNumber", e.target.value)
                  }
                  placeholder="e.g., A123456789"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Date of Entry
                </label>
                <Input
                  type="date"
                  value={editableCase.dateOfEntry || ""}
                  onChange={(e) =>
                    handleEditableChange("dateOfEntry", e.target.value)
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Relief Type
                </label>
                <select
                  value={editableCase.reliefType || ""}
                  onChange={(e) =>
                    handleEditableChange("reliefType", e.target.value)
                  }
                  className="w-full p-2 border rounded text-sm"
                >
                  <option value="">Select Relief Type</option>
                  <option value="asylum">Asylum</option>
                  <option value="cancellation">Cancellation of Removal</option>
                  <option value="adjustment">Adjustment of Status</option>
                  <option value="u-visa">U-Visa</option>
                  <option value="t-visa">T-Visa</option>
                  <option value="family-petition">Family Petition</option>
                  <option value="naturalization">Naturalization</option>
                  <option value="motions">
                    Post-Conviction Relief/Motions
                  </option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Current Location
                </label>
                <select
                  value={editableCase.currentLocation || ""}
                  onChange={(e) =>
                    handleEditableChange("currentLocation", e.target.value)
                  }
                  className="w-full p-2 border rounded text-sm"
                >
                  <option value="">Select Location</option>
                  <option value="community">In Community</option>
                  <option value="detained">Detained</option>
                  <option value="prison">In Prison</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Detention Facility
              </label>
              <Input
                value={editableCase.detentionFacility || ""}
                onChange={(e) =>
                  handleEditableChange("detentionFacility", e.target.value)
                }
                placeholder="Name of detention facility (if applicable)"
              />
            </div>
          </CardContent>
        </Card>

        {/* Criminal History */}
        <Card>
          <CardHeader>
            <CardTitle>Criminal History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Criminal Charges
                </label>
                <Textarea
                  value={editableCase.criminalCharges || ""}
                  onChange={(e) =>
                    handleEditableChange("criminalCharges", e.target.value)
                  }
                  placeholder="List all criminal charges"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Conviction Details
                </label>
                <Textarea
                  value={editableCase.convictionDetails || ""}
                  onChange={(e) =>
                    handleEditableChange("convictionDetails", e.target.value)
                  }
                  placeholder="Details about convictions"
                  rows={3}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Sentence Length
                </label>
                <Input
                  value={editableCase.sentenceLength || ""}
                  onChange={(e) =>
                    handleEditableChange("sentenceLength", e.target.value)
                  }
                  placeholder="e.g., 2 years"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Time Served
                </label>
                <Input
                  value={editableCase.timeServed || ""}
                  onChange={(e) =>
                    handleEditableChange("timeServed", e.target.value)
                  }
                  placeholder="e.g., 18 months"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Release Date
                </label>
                <Input
                  type="date"
                  value={editableCase.releaseDate || ""}
                  onChange={(e) =>
                    handleEditableChange("releaseDate", e.target.value)
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Legal Strategy */}
        <Card>
          <CardHeader>
            <CardTitle>Legal Strategy & Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Legal Strategy
              </label>
              <Textarea
                value={editableCase.legalStrategy || ""}
                onChange={(e) =>
                  handleEditableChange("legalStrategy", e.target.value)
                }
                placeholder="Outline the legal strategy and approach for this case"
                rows={4}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Key Deadlines
              </label>
              <Textarea
                value={editableCase.keyDeadlines || ""}
                onChange={(e) =>
                  handleEditableChange("keyDeadlines", e.target.value)
                }
                placeholder="Important deadlines and timeline"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Evidence Needed
              </label>
              <Textarea
                value={editableCase.evidenceNeeded || ""}
                onChange={(e) =>
                  handleEditableChange("evidenceNeeded", e.target.value)
                }
                placeholder="List evidence needed for the case"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Case Notes
              </label>
              <Textarea
                value={editableCase.caseNotes || ""}
                onChange={(e) =>
                  handleEditableChange("caseNotes", e.target.value)
                }
                placeholder="Additional case notes and observations"
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-between items-center">
          <Button variant="outline" onClick={() => setActiveTab("overview")}>
            ← Back to Overview
          </Button>
          <Button onClick={handleSaveCase} size="lg">
            <Save className="h-4 w-4 mr-2" />
            Save All Case Information
          </Button>
        </div>
      </div>
    </div>
  );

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
            <Button onClick={() => navigate("/")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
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
      {/* Header */}
      <div className="bg-white border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {case_.clientName}
                </h1>
                <p className="text-sm text-gray-500">
                  {case_.caseTitle} • Case #: {case_.id}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={handleShareCase}>
                <Share2 className="h-4 w-4 mr-2" />
                Share Case
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportCase}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm" onClick={handleCaseSettings}>
                <Settings className="h-4 w-4 mr-2" />
                Case Settings
              </Button>
              <Button variant="outline" size="sm" onClick={handleDebug}>
                <Bug className="h-4 w-4 mr-2" />
                Debug
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b">
        <div className="px-6">
          <div className="flex space-x-8">
            {TAB_OPTIONS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        {activeTab === "overview" && renderOverview()}
        {activeTab === "timeline" && renderTimelineAndTasks()}
        {activeTab === "documents" && renderDocuments()}
        {activeTab === "contacts" && renderContacts()}
        {activeTab === "information" && renderCaseInformation()}
      </div>

      {/* Task Creation Modal */}
      <TaskCreationModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        caseId={case_?.id}
        relatedCase={case_}
        onTaskCreated={(newTask) => {
          console.log("New task created:", newTask);
          // Refresh tasks
          currentStore.getTasks().then((allTasks) => {
            const caseTasks = allTasks.filter(
              (task) => task.caseId === case_?.id,
            );
            setTasks(caseTasks);
          });
        }}
      />
    </div>
  );
}
