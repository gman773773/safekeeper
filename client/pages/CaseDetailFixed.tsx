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
import { useCaseUpdater } from "@/hooks/useCaseRefresh";
import { Case, Task, Client } from "@/lib/dataStore";

const TAB_OPTIONS = [
  { id: "overview", label: "Overview", icon: Eye },
  { id: "timeline", label: "Timeline & Tasks", icon: Activity },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "contacts", label: "Contacts", icon: Users },
  { id: "information", label: "Case Information", icon: Folder },
];

const TEAM_MEMBERS = ["Claire H. Kim", "Kyana", "Adrianna", "Itzel", "Brad"];

export default function CaseDetailFixed() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentStore } = useStoreOrFallback();
  const { updateCase } = useCaseUpdater();

  // Add error state for debugging
  const [error, setError] = useState<string | null>(null);

  // Debug: Log the case ID being accessed
  console.log("🆔 CaseDetailFixed component mounted with ID:", id);

  const [activeTab, setActiveTab] = useState("overview");
  const [case_, setCase] = useState<Case | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editableCase, setEditableCase] = useState<Partial<Case>>({});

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
          console.log("��� No case found with ID:", id);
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

  const handleSaveCase = async () => {
    if (!case_?.id) {
      alert("No case ID found - cannot save");
      return;
    }

    try {
      console.log("💾 Saving case:", editableCase);
      const updatedCase = await updateCase(case_.id, editableCase);
      setCase({ ...case_, ...editableCase });
      setIsEditing(false);
      alert(
        "✅ Case information saved successfully! Changes will sync automatically to all views.",
      );
    } catch (error) {
      console.error("Error saving case:", error);
      alert(
        "❌ Error saving case: " +
          (error instanceof Error ? error.message : String(error)),
      );
    }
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
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export PDF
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
            {/* Case Summary */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Case Summary
                </CardTitle>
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
                    <Button size="sm" onClick={handleSaveCase}>
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Case Title
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.caseTitle || ""}
                        onChange={(e) =>
                          setEditableCase({
                            ...editableCase,
                            caseTitle: e.target.value,
                          })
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
                      Client Name
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.clientName || ""}
                        onChange={(e) =>
                          setEditableCase({
                            ...editableCase,
                            clientName: e.target.value,
                          })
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
                      Case Number
                    </label>
                    {isEditing ? (
                      <Input
                        value={editableCase.caseNumber || ""}
                        onChange={(e) =>
                          setEditableCase({
                            ...editableCase,
                            caseNumber: e.target.value,
                          })
                        }
                        placeholder="Enter case number"
                      />
                    ) : (
                      <p className="text-gray-900">
                        {case_.caseNumber || "Not assigned"}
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
                          setEditableCase({
                            ...editableCase,
                            status: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="">Select status</option>
                        <option value="active">Active</option>
                        <option value="motion-filed">Motion Filed</option>
                        <option value="under-review">Under Review</option>
                        <option value="completed">Completed</option>
                        <option value="intake">Intake</option>
                      </select>
                    ) : (
                      <Badge
                        className={
                          case_.status === "active"
                            ? "bg-green-100 text-green-800"
                            : case_.status === "motion-filed"
                              ? "bg-blue-100 text-blue-800"
                              : case_.status === "under-review"
                                ? "bg-yellow-100 text-yellow-800"
                                : case_.status === "completed"
                                  ? "bg-gray-100 text-gray-800"
                                  : "bg-purple-100 text-purple-800"
                        }
                      >
                        {case_.status || "Not specified"}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "timeline" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Timeline & Tasks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  Timeline functionality will be implemented here.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "documents" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  Document management will be implemented here.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "contacts" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Contacts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  Contact management will be implemented here.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "information" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Folder className="h-5 w-5" />
                  Case Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">
                  Additional case information will be implemented here.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
