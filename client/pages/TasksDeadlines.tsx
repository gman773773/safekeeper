import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Search,
  Filter,
  Calendar,
  Clock,
  User,
  Flag,
  CheckCircle2,
  Circle,
  PlayCircle,
  Pause,
  AlertTriangle,
  XCircle,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  Save,
  X,
  Grid3X3,
  List,
  Kanban,
  BarChart3,
  CalendarDays,
  SortAsc,
  SortDesc,
  Users,
  FileText,
  MessageSquare,
  Paperclip,
  Target,
  Zap,
  TrendingUp,
  Activity,
  RefreshCw,
  Download,
  Upload,
  Share2,
  Settings,
  Bell,
  Star,
  Archive,
  Copy,
  ChevronDown,
  ChevronRight,
  Layers,
  Hash,
  Timer,
  DollarSign,
  Scale,
  BookOpen,
  Shield,
  Gavel,
  Building,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuSub,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useStoreOrFallback } from "@/lib/storeContext";
import {
  useCollaboration,
  collaborationService,
} from "@/lib/collaborationService";
import UserPresence, { EditingIndicator } from "@/components/UserPresence";

// Mock data for development - replace with real store data
const MOCK_LEGAL_TASKS = [
  {
    id: "task-001",
    title: "Draft Motion to Dismiss",
    description:
      "Prepare comprehensive motion to dismiss charges based on procedural violations",
    status: "in-progress",
    priority: "high",
    assignedTo: "Claire",
    caseId: "case-001",
    caseName: "People v. Johnson",
    clientName: "Marcus Johnson",
    dueDate: "2024-08-10",
    createdDate: "2024-08-01",
    estimatedHours: 8,
    actualHours: 4.5,
    billable: true,
    hourlyRate: 350,
    category: "motions",
    tags: ["criminal", "motion", "urgent"],
    dependencies: [],
    subtasks: [
      { id: "sub-001", title: "Research case law", completed: true },
      { id: "sub-002", title: "Draft initial motion", completed: false },
      { id: "sub-003", title: "Review with client", completed: false },
    ],
    comments: [
      {
        id: "comment-001",
        author: "Claire H. Kim",
        content: "Need to focus on 4th amendment violations",
        timestamp: "2024-08-05T10:30:00Z",
      },
    ],
    attachments: [
      { id: "att-001", name: "case_law_research.pdf", size: "2.3 MB" },
    ],
  },
  {
    id: "task-002",
    title: "Client Interview - Immigration Case",
    description: "Conduct detailed interview for asylum application",
    status: "pending",
    priority: "urgent",
    assignedTo: "Kyana",
    caseId: "case-002",
    caseName: "Matter of Rodriguez",
    clientName: "Maria Rodriguez",
    dueDate: "2024-08-07",
    createdDate: "2024-08-03",
    estimatedHours: 3,
    actualHours: 0,
    billable: true,
    hourlyRate: 250,
    category: "client-relations",
    tags: ["immigration", "asylum", "interview"],
    dependencies: ["task-003"],
    subtasks: [
      { id: "sub-004", title: "Prepare interview questions", completed: true },
      { id: "sub-005", title: "Schedule interpreter", completed: false },
      { id: "sub-006", title: "Conduct interview", completed: false },
    ],
    comments: [],
    attachments: [],
  },
  {
    id: "task-003",
    title: "Document Translation Review",
    description:
      "Review and verify accuracy of translated documents for asylum case",
    status: "completed",
    priority: "medium",
    assignedTo: "Adrianna",
    caseId: "case-002",
    caseName: "Matter of Rodriguez",
    clientName: "Maria Rodriguez",
    dueDate: "2024-08-05",
    createdDate: "2024-07-28",
    estimatedHours: 2,
    actualHours: 2.5,
    billable: true,
    hourlyRate: 150,
    category: "document-review",
    tags: ["immigration", "translation", "documents"],
    dependencies: [],
    subtasks: [
      { id: "sub-007", title: "Review birth certificate", completed: true },
      { id: "sub-008", title: "Review police reports", completed: true },
      { id: "sub-009", title: "Certify translations", completed: true },
    ],
    comments: [
      {
        id: "comment-002",
        author: "Adrianna",
        content: "All translations verified and certified",
        timestamp: "2024-08-05T14:20:00Z",
      },
    ],
    attachments: [
      { id: "att-002", name: "birth_cert_translation.pdf", size: "1.1 MB" },
      { id: "att-003", name: "police_report_translation.pdf", size: "3.4 MB" },
    ],
  },
  {
    id: "task-004",
    title: "Court Filing - Summary Judgment",
    description: "File motion for summary judgment in civil litigation case",
    status: "pending",
    priority: "high",
    assignedTo: "Brad",
    caseId: "case-003",
    caseName: "Smith v. ABC Corp",
    clientName: "John Smith",
    dueDate: "2024-08-12",
    createdDate: "2024-08-04",
    estimatedHours: 4,
    actualHours: 0,
    billable: true,
    hourlyRate: 400,
    category: "court-filings",
    tags: ["civil", "summary-judgment", "litigation"],
    dependencies: ["task-005"],
    subtasks: [
      { id: "sub-010", title: "Finalize motion", completed: false },
      { id: "sub-011", title: "Prepare exhibits", completed: false },
      { id: "sub-012", title: "File with court", completed: false },
    ],
    comments: [],
    attachments: [],
  },
  {
    id: "task-005",
    title: "Discovery Response Review",
    description: "Review and analyze opposing counsel's discovery responses",
    status: "in-progress",
    priority: "medium",
    assignedTo: "Itzel",
    caseId: "case-003",
    caseName: "Smith v. ABC Corp",
    clientName: "John Smith",
    dueDate: "2024-08-09",
    createdDate: "2024-08-02",
    estimatedHours: 6,
    actualHours: 3,
    billable: true,
    hourlyRate: 200,
    category: "discovery",
    tags: ["civil", "discovery", "analysis"],
    dependencies: [],
    subtasks: [
      {
        id: "sub-013",
        title: "Review interrogatory responses",
        completed: true,
      },
      { id: "sub-014", title: "Analyze document production", completed: false },
      { id: "sub-015", title: "Prepare summary memo", completed: false },
    ],
    comments: [
      {
        id: "comment-003",
        author: "Itzel",
        content: "Found several inconsistencies in their responses",
        timestamp: "2024-08-06T11:15:00Z",
      },
    ],
    attachments: [
      { id: "att-004", name: "discovery_responses.pdf", size: "12.7 MB" },
    ],
  },
];

const TEAM_MEMBERS = [
  {
    id: "member-001",
    name: "Claire",
    email: "claire@chklaw.com",
    avatar: "",
    color: "bg-purple-500",
    expertise: ["Criminal Law", "Immigration", "Civil Rights"],
    hourlyRate: 350,
  },
  {
    id: "member-002",
    name: "Brad",
    email: "brad@chklaw.com",
    avatar: "",
    color: "bg-blue-500",
    hourlyRate: 400,
  },
  {
    id: "member-003",
    name: "Kyana",
    email: "kyana@chklaw.com",
    avatar: "",
    color: "bg-green-500",
    hourlyRate: 250,
  },
  {
    id: "member-004",
    name: "Adrianna",
    email: "adrianna@chklaw.com",
    avatar: "",
    color: "bg-orange-500",
    hourlyRate: 150,
  },
  {
    id: "member-005",
    name: "Itzel",
    email: "itzel@chklaw.com",
    avatar: "",
    color: "bg-red-500",
    hourlyRate: 200,
  },
  {
    id: "member-006",
    name: "Cole",
    email: "cole@chklaw.com",
    avatar: "",
    color: "bg-indigo-500",
    hourlyRate: 300,
  },
  {
    id: "member-other",
    name: "Other",
    email: "",
    avatar: "",
    color: "bg-gray-500",
    hourlyRate: 250,
  },
];

const PRIORITY_LEVELS = {
  low: {
    label: "Low",
    color: "bg-green-100 text-green-800 border-green-200",
    icon: Circle,
    score: 1,
  },
  medium: {
    label: "Medium",
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    icon: Target,
    score: 2,
  },
  high: {
    label: "High",
    color: "bg-orange-100 text-orange-800 border-orange-200",
    icon: Flag,
    score: 3,
  },
  urgent: {
    label: "Urgent",
    color: "bg-red-100 text-red-800 border-red-200",
    icon: AlertTriangle,
    score: 4,
  },
};

const STATUS_TYPES = {
  pending: {
    label: "To Do",
    color: "bg-gray-100 text-gray-800 border-gray-200",
    icon: Circle,
    description: "Tasks waiting to be started",
  },
  "in-progress": {
    label: "In Progress",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    icon: PlayCircle,
    description: "Tasks currently being worked on",
  },
  "on-hold": {
    label: "On Hold",
    color: "bg-purple-100 text-purple-800 border-purple-200",
    icon: Pause,
    description: "Tasks temporarily paused",
  },
  review: {
    label: "Under Review",
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    icon: Eye,
    description: "Tasks awaiting review or approval",
  },
  completed: {
    label: "Completed",
    color: "bg-green-100 text-green-800 border-green-200",
    icon: CheckCircle2,
    description: "Successfully completed tasks",
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-red-100 text-red-800 border-red-200",
    icon: XCircle,
    description: "Tasks that were cancelled",
  },
};

const TASK_CATEGORIES = {
  "client-relations": {
    label: "Client Relations",
    icon: Users,
    color: "bg-blue-50 text-blue-700",
  },
  "document-review": {
    label: "Document Review",
    icon: FileText,
    color: "bg-green-50 text-green-700",
  },
  "court-filings": {
    label: "Court Filings",
    icon: Scale,
    color: "bg-purple-50 text-purple-700",
  },
  motions: {
    label: "Motions",
    icon: Gavel,
    color: "bg-orange-50 text-orange-700",
  },
  discovery: {
    label: "Discovery",
    icon: Search,
    color: "bg-yellow-50 text-yellow-700",
  },
  research: {
    label: "Legal Research",
    icon: BookOpen,
    color: "bg-indigo-50 text-indigo-700",
  },
  administrative: {
    label: "Administrative",
    icon: Settings,
    color: "bg-gray-50 text-gray-700",
  },
};

const VIEW_MODES = [
  {
    id: "board",
    label: "Board",
    icon: Kanban,
    description: "Kanban-style board view",
  },
  {
    id: "table",
    label: "Table",
    icon: Grid3X3,
    description: "Detailed table view",
  },
  {
    id: "list",
    label: "List",
    icon: List,
    description: "Simple list view",
  },
  {
    id: "calendar",
    label: "Calendar",
    icon: CalendarDays,
    description: "Calendar view with due dates",
  },
  {
    id: "timeline",
    label: "Timeline",
    icon: BarChart3,
    description: "Gantt chart timeline view",
  },
];

export default function TasksDeadlines() {
  const navigate = useNavigate();

  // Store management with error handling
  let storeConnection = null;
  try {
    storeConnection = useStoreOrFallback();
  } catch (err) {
    console.warn("Store connection failed, using mock data:", err);
  }

  // Component state
  const [legalTasks, setLegalTasks] = useState(MOCK_LEGAL_TASKS);
  const [currentView, setCurrentView] = useState("table");
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [sortField, setSortField] = useState("priority");
  const [sortDirection, setSortDirection] = useState("desc");
  const [selectedTasks, setSelectedTasks] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [taskFormData, setTaskFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    assignedTo: "Claire",
    dueDate: "",
    estimatedHours: "",
    category: "client-relations",
    billable: true,
  });

  // Data processing
  const filteredAndSortedTasks = React.useMemo(() => {
    let result = [...legalTasks];

    // Apply filters
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(query) ||
          task.description.toLowerCase().includes(query) ||
          task.clientName.toLowerCase().includes(query) ||
          task.caseName.toLowerCase().includes(query) ||
          task.assignedTo.toLowerCase().includes(query),
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((task) => task.status === statusFilter);
    }

    if (priorityFilter !== "all") {
      result = result.filter((task) => task.priority === priorityFilter);
    }

    if (assigneeFilter !== "all") {
      result = result.filter((task) => task.assignedTo === assigneeFilter);
    }

    if (categoryFilter !== "all") {
      result = result.filter((task) => task.category === categoryFilter);
    }

    if (dateFilter !== "all") {
      const today = new Date();
      const todayStr = today.toISOString().split("T")[0];

      result = result.filter((task) => {
        if (!task.dueDate) return dateFilter === "no-date";

        const dueDate = new Date(task.dueDate);
        const diffDays = Math.ceil(
          (dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
        );

        switch (dateFilter) {
          case "overdue":
            return diffDays < 0;
          case "today":
            return diffDays === 0;
          case "tomorrow":
            return diffDays === 1;
          case "this-week":
            return diffDays >= 0 && diffDays <= 7;
          case "next-week":
            return diffDays > 7 && diffDays <= 14;
          case "no-date":
            return false;
          default:
            return true;
        }
      });
    }

    // Apply sorting
    result.sort((a, b) => {
      let aValue, bValue;

      switch (sortField) {
        case "priority":
          aValue = PRIORITY_LEVELS[a.priority]?.score || 0;
          bValue = PRIORITY_LEVELS[b.priority]?.score || 0;
          break;
        case "dueDate":
          aValue = a.dueDate ? new Date(a.dueDate).getTime() : 0;
          bValue = b.dueDate ? new Date(b.dueDate).getTime() : 0;
          break;
        case "title":
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case "assignee":
          aValue = a.assignedTo.toLowerCase();
          bValue = b.assignedTo.toLowerCase();
          break;
        case "status":
          aValue = a.status.toLowerCase();
          bValue = b.status.toLowerCase();
          break;
        case "created":
          aValue = new Date(a.createdDate).getTime();
          bValue = new Date(b.createdDate).getTime();
          break;
        default:
          return 0;
      }

      if (sortDirection === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return result;
  }, [
    legalTasks,
    searchQuery,
    statusFilter,
    priorityFilter,
    assigneeFilter,
    categoryFilter,
    dateFilter,
    sortField,
    sortDirection,
  ]);

  // Statistics
  const taskStatistics = React.useMemo(() => {
    const total = legalTasks.length;
    const byStatus = Object.keys(STATUS_TYPES).reduce((acc, status) => {
      acc[status] = legalTasks.filter((task) => task.status === status).length;
      return acc;
    }, {});

    const overdue = legalTasks.filter((task) => {
      if (!task.dueDate || task.status === "completed") return false;
      return new Date(task.dueDate) < new Date();
    }).length;

    const totalBillableHours = legalTasks.reduce(
      (sum, task) => sum + (task.actualHours || 0),
      0,
    );
    const totalEstimatedValue = legalTasks.reduce((sum, task) => {
      return sum + (task.estimatedHours || 0) * (task.hourlyRate || 0);
    }, 0);

    const completionRate =
      total > 0 ? Math.round((byStatus.completed / total) * 100) : 0;

    return {
      total,
      byStatus,
      overdue,
      totalBillableHours,
      totalEstimatedValue,
      completionRate,
    };
  }, [legalTasks]);

  // Utility functions
  const getInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getDueStatus = (dueDate) => {
    if (!dueDate) return null;

    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return {
        status: "overdue",
        text: `${Math.abs(diffDays)} days overdue`,
        color: "text-red-600",
        bgColor: "bg-red-100",
      };
    } else if (diffDays === 0) {
      return {
        status: "today",
        text: "Due today",
        color: "text-orange-600",
        bgColor: "bg-orange-100",
      };
    } else if (diffDays <= 3) {
      return {
        status: "soon",
        text: `Due in ${diffDays} days`,
        color: "text-yellow-600",
        bgColor: "bg-yellow-100",
      };
    }

    return {
      status: "upcoming",
      text: due.toLocaleDateString(),
      color: "text-gray-600",
      bgColor: "bg-gray-100",
    };
  };

  const handleTaskStatusUpdate = (taskId, newStatus) => {
    setLegalTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: newStatus,
              ...(newStatus === "completed" && {
                actualHours: task.estimatedHours || task.actualHours,
              }),
            }
          : task,
      ),
    );
  };

  const handleTaskPriorityUpdate = (taskId, newPriority) => {
    setLegalTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, priority: newPriority } : task,
      ),
    );
  };

  const handleCreateTask = () => {
    const newTask = {
      id: `task-${Date.now()}`,
      ...taskFormData,
      status: "pending",
      createdDate: new Date().toISOString().split("T")[0],
      actualHours: 0,
      tags: [],
      dependencies: [],
      subtasks: [],
      comments: [],
      attachments: [],
      caseName: "New Case",
      clientName: "New Client",
      caseId: `case-${Date.now()}`,
    };

    setLegalTasks((prev) => [newTask, ...prev]);
    setIsCreateTaskOpen(false);
    setTaskFormData({
      title: "",
      description: "",
      priority: "medium",
      assignedTo: "Claire",
      dueDate: "",
      estimatedHours: "",
      category: "client-relations",
      billable: true,
    });
  };

  // Start editing a task
  const startEditingTask = (taskId) => {
    const task = legalTasks.find((t) => t.id === taskId);
    if (task) {
      setEditingTaskId(taskId);
      setEditValues({
        title: task.title,
        description: task.description || "",
        assignedTo: task.assignedTo,
        priority: task.priority,
        dueDate: task.dueDate || "",
        estimatedHours: task.estimatedHours?.toString() || "",
        category: task.category,
      });
    }
  };

  // Save task edits
  const saveTaskEdits = () => {
    if (!editingTaskId) return;

    setLegalTasks((prev) =>
      prev.map((task) =>
        task.id === editingTaskId
          ? {
              ...task,
              title: editValues.title,
              description: editValues.description,
              assignedTo: editValues.assignedTo,
              priority: editValues.priority,
              dueDate: editValues.dueDate,
              estimatedHours: editValues.estimatedHours
                ? parseFloat(editValues.estimatedHours)
                : undefined,
              category: editValues.category,
            }
          : task,
      ),
    );

    setEditingTaskId(null);
    setEditValues({});
  };

  // Cancel task edits
  const cancelTaskEdits = () => {
    setEditingTaskId(null);
    setEditValues({});
  };

  // Delete task
  const deleteTask = async (taskId) => {
    console.log("🗑️ Attempting to delete task:", taskId);
    const task = legalTasks.find((t) => t.id === taskId);

    if (!task) {
      console.error("❌ Task not found for deletion:", taskId);
      alert("Task not found - unable to delete");
      return;
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to delete this task?\n\n` +
        `Task: ${task.title || "Unknown"}\n\n` +
        `This action cannot be undone.`,
    );

    if (!confirmDelete) {
      console.log("🚫 Task deletion cancelled by user");
      return;
    }

    try {
      console.log("🔄 Deleting task from database:", taskId);

      if (!storeConnection?.currentStore) {
        throw new Error("Store connection not available");
      }

      // Try to delete from database
      const success = await storeConnection.currentStore.deleteTask(taskId);

      if (!success) {
        throw new Error("Database deletion returned false");
      }

      console.log("✅ Task deleted from database successfully");

      // Remove from local state
      setLegalTasks((prev) => {
        const filtered = prev.filter((t) => t.id !== taskId);
        console.log(
          `📋 Updated local tasks: ${prev.length} -> ${filtered.length}`,
        );
        return filtered;
      });

      alert("Task deleted successfully!");
      console.log("✅ Task deletion completed");
    } catch (error) {
      console.error("❌ Error deleting task:", error);
      console.error("❌ Error details:", {
        message: error.message,
        stack: error.stack,
        taskId,
        storeAvailable: !!storeConnection?.currentStore,
      });
      alert(`Failed to delete task: ${error.message || "Unknown error"}`);
    }
  };

  // Render functions
  const renderBoardView = () => {
    const statusColumns = Object.entries(STATUS_TYPES).map(
      ([statusKey, statusConfig]) => {
        const columnTasks = filteredAndSortedTasks.filter(
          (task) => task.status === statusKey,
        );
        const Icon = statusConfig.icon;

        return (
          <div key={statusKey} className="flex-shrink-0 w-80">
            <Card className="h-full">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span className="font-medium">{statusConfig.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {columnTasks.length}
                    </Badge>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </CardTitle>
                <p className="text-xs text-gray-500">
                  {statusConfig.description}
                </p>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                {columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onStatusUpdate={handleTaskStatusUpdate}
                    onPriorityUpdate={handleTaskPriorityUpdate}
                    selectedTasks={selectedTasks}
                    onSelectTask={setSelectedTasks}
                    isEditing={editingTaskId === task.id}
                    onStartEditing={() => startEditingTask(task.id)}
                    onSaveEdits={saveTaskEdits}
                    onCancelEdits={cancelTaskEdits}
                    editValues={editValues}
                    setEditValues={setEditValues}
                  />
                ))}

                {columnTasks.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <Icon className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">No tasks</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );
      },
    );

    return (
      <div className="flex gap-6 overflow-x-auto pb-6">{statusColumns}</div>
    );
  };

  const renderTableView = () => (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-gray-50">
              <tr>
                <th className="text-left p-4 font-medium text-sm w-8">
                  <input
                    type="checkbox"
                    checked={
                      selectedTasks.length === filteredAndSortedTasks.length &&
                      filteredAndSortedTasks.length > 0
                    }
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedTasks(
                          filteredAndSortedTasks.map((t) => t.id),
                        );
                      } else {
                        setSelectedTasks([]);
                      }
                    }}
                  />
                </th>
                <th className="text-left p-4 font-medium text-sm cursor-pointer hover:bg-gray-100">
                  Task & Case
                </th>
                <th className="text-left p-4 font-medium text-sm cursor-pointer hover:bg-gray-100">
                  Status
                </th>
                <th className="text-left p-4 font-medium text-sm cursor-pointer hover:bg-gray-100">
                  Priority
                </th>
                <th className="text-left p-4 font-medium text-sm cursor-pointer hover:bg-gray-100">
                  Assignee
                </th>
                <th className="text-left p-4 font-medium text-sm cursor-pointer hover:bg-gray-100">
                  Due Date
                </th>
                <th className="text-left p-4 font-medium text-sm cursor-pointer hover:bg-gray-100">
                  Progress
                </th>
                <th className="text-left p-4 font-medium text-sm cursor-pointer hover:bg-gray-100">
                  Billable
                </th>
                <th className="text-left p-4 font-medium text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedTasks.map((task) => (
                <TaskTableRow
                  key={task.id}
                  task={task}
                  onStatusUpdate={handleTaskStatusUpdate}
                  onPriorityUpdate={handleTaskPriorityUpdate}
                  selectedTasks={selectedTasks}
                  onSelectTask={setSelectedTasks}
                  isEditing={editingTaskId === task.id}
                  onStartEditing={() => startEditingTask(task.id)}
                  onSaveEdits={saveTaskEdits}
                  onCancelEdits={cancelTaskEdits}
                  editValues={editValues}
                  setEditValues={setEditValues}
                  onDelete={() => deleteTask(task.id)}
                />
              ))}
            </tbody>
          </table>

          {filteredAndSortedTasks.length === 0 && (
            <div className="text-center py-12">
              <Scale className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No tasks found</h3>
              <p className="text-gray-500 mb-4">
                {searchQuery ||
                statusFilter !== "all" ||
                priorityFilter !== "all"
                  ? "Try adjusting your filters to see more tasks."
                  : "Create your first legal task to get started."}
              </p>
              <Button onClick={() => setIsCreateTaskOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Legal Task
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="px-6 py-4">
          {/* Top Navigation */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                  <Scale className="h-8 w-8 text-blue-600" />
                  Legal Task Management
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  Professional case management and task tracking for legal
                  practices
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
              <Button
                onClick={() => setIsCreateTaskOpen(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Legal Task
              </Button>
            </div>
          </div>

          {/* Statistics Dashboard */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
            <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-blue-700">
                      {taskStatistics.total}
                    </div>
                    <div className="text-sm text-blue-600">Total Tasks</div>
                  </div>
                  <Scale className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-yellow-700">
                      {taskStatistics.byStatus.pending || 0}
                    </div>
                    <div className="text-sm text-yellow-600">Pending</div>
                  </div>
                  <Circle className="h-8 w-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-orange-700">
                      {taskStatistics.byStatus["in-progress"] || 0}
                    </div>
                    <div className="text-sm text-orange-600">In Progress</div>
                  </div>
                  <PlayCircle className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-green-700">
                      {taskStatistics.byStatus.completed || 0}
                    </div>
                    <div className="text-sm text-green-600">Completed</div>
                  </div>
                  <CheckCircle2 className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-red-700">
                      {taskStatistics.overdue}
                    </div>
                    <div className="text-sm text-red-600">Overdue</div>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-red-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-purple-700">
                      {formatCurrency(taskStatistics.totalEstimatedValue)}
                    </div>
                    <div className="text-sm text-purple-600">Est. Value</div>
                  </div>
                  <DollarSign className="h-8 w-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters and Controls */}
          <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center gap-4 flex-wrap">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search tasks, cases, clients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-80 bg-white"
                />
              </div>

              {/* Quick Filters */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {Object.entries(STATUS_TYPES).map(([status, config]) => (
                    <SelectItem key={status} value={status}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  {Object.entries(PRIORITY_LEVELS).map(([priority, config]) => (
                    <SelectItem key={priority} value={priority}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Assignees" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Assignees</SelectItem>
                  {TEAM_MEMBERS.map((member) => (
                    <SelectItem key={member.id} value={member.name}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {Object.entries(TASK_CATEGORIES).map(([category, config]) => (
                    <SelectItem key={category} value={category}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Bulk Actions */}
              {selectedTasks.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="bg-blue-50 border-blue-200 text-blue-700"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      {selectedTasks.length} selected
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Mark as Complete
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <User className="h-4 w-4 mr-2" />
                      Reassign Tasks
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Flag className="h-4 w-4 mr-2" />
                      Change Priority
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-red-600">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Selected
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            {/* View Mode Toggle */}
            <Tabs
              value={currentView}
              onValueChange={setCurrentView}
              className="w-auto"
            >
              <TabsList className="grid w-full grid-cols-2 bg-white">
                <TabsTrigger value="board" className="flex items-center gap-2">
                  <Kanban className="h-4 w-4" />
                  Board
                </TabsTrigger>
                <TabsTrigger value="table" className="flex items-center gap-2">
                  <Grid3X3 className="h-4 w-4" />
                  Table
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs
          value={currentView}
          onValueChange={setCurrentView}
          className="w-full"
        >
          <TabsContent value="board" className="mt-0">
            {renderBoardView()}
          </TabsContent>
          <TabsContent value="table" className="mt-0">
            {renderTableView()}
          </TabsContent>
          <TabsContent value="list" className="mt-0">
            <Card className="p-8">
              <div className="text-center">
                <List className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">List View</h3>
                <p className="text-gray-500">
                  Simplified list view coming soon!
                </p>
              </div>
            </Card>
          </TabsContent>
          <TabsContent value="calendar" className="mt-0">
            <Card className="p-8">
              <div className="text-center">
                <CalendarDays className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Calendar View</h3>
                <p className="text-gray-500">
                  Calendar view with legal deadlines coming soon!
                </p>
              </div>
            </Card>
          </TabsContent>
          <TabsContent value="timeline" className="mt-0">
            <Card className="p-8">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Timeline View</h3>
                <p className="text-gray-500">
                  Gantt chart timeline for case management coming soon!
                </p>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Task Modal */}
      <Sheet open={isCreateTaskOpen} onOpenChange={setIsCreateTaskOpen}>
        <SheetContent className="w-[600px] sm:max-w-[600px]">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-blue-600" />
              Create New Legal Task
            </SheetTitle>
            <SheetDescription>
              Add a new task to your legal practice management system
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-6 mt-6">
            <div className="space-y-2">
              <Label htmlFor="task-title">Task Title *</Label>
              <Input
                id="task-title"
                value={taskFormData.title}
                onChange={(e) =>
                  setTaskFormData((prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                placeholder="e.g., Draft Motion to Dismiss, Client Interview..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-description">Description</Label>
              <Textarea
                id="task-description"
                value={taskFormData.description}
                onChange={(e) =>
                  setTaskFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Detailed description of the task..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="task-priority">Priority</Label>
                <Select
                  value={taskFormData.priority}
                  onValueChange={(value) =>
                    setTaskFormData((prev) => ({ ...prev, priority: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PRIORITY_LEVELS).map(
                      ([priority, config]) => (
                        <SelectItem key={priority} value={priority}>
                          {config.label}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="task-category">Category</Label>
                <Select
                  value={taskFormData.category}
                  onValueChange={(value) =>
                    setTaskFormData((prev) => ({ ...prev, category: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TASK_CATEGORIES).map(
                      ([category, config]) => (
                        <SelectItem key={category} value={category}>
                          {config.label}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="task-assignee">Assigned To</Label>
                <Select
                  value={taskFormData.assignedTo}
                  onValueChange={(value) =>
                    setTaskFormData((prev) => ({ ...prev, assignedTo: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TEAM_MEMBERS.map((member) => (
                      <SelectItem key={member.id} value={member.name}>
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-2 h-2 rounded-full ${member.color}`}
                          ></div>
                          {member.name} - {member.role}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="task-due-date">Due Date</Label>
                <Input
                  id="task-due-date"
                  type="date"
                  value={taskFormData.dueDate}
                  onChange={(e) =>
                    setTaskFormData((prev) => ({
                      ...prev,
                      dueDate: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="task-hours">Estimated Hours</Label>
                <Input
                  id="task-hours"
                  type="number"
                  step="0.5"
                  value={taskFormData.estimatedHours}
                  onChange={(e) =>
                    setTaskFormData((prev) => ({
                      ...prev,
                      estimatedHours: e.target.value,
                    }))
                  }
                  placeholder="e.g., 4.5"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="task-billable">Billable Task</Label>
                <div className="flex items-center space-x-2 mt-3">
                  <Switch
                    id="task-billable"
                    checked={taskFormData.billable}
                    onCheckedChange={(checked) =>
                      setTaskFormData((prev) => ({
                        ...prev,
                        billable: checked,
                      }))
                    }
                  />
                  <Label htmlFor="task-billable" className="text-sm">
                    This task is billable to client
                  </Label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t">
              <Button
                variant="outline"
                onClick={() => setIsCreateTaskOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateTask}
                disabled={!taskFormData.title.trim()}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Create Legal Task
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

// Task Card Component for Board View with Inline Editing
function TaskCard({
  task,
  onStatusUpdate,
  onPriorityUpdate,
  selectedTasks,
  onSelectTask,
  isEditing,
  onStartEditing,
  onSaveEdits,
  onCancelEdits,
  editValues,
  setEditValues,
}) {
  const priorityConfig = PRIORITY_LEVELS[task.priority];
  const statusConfig = STATUS_TYPES[task.status];
  const categoryConfig = TASK_CATEGORIES[task.category];
  const PriorityIcon = priorityConfig.icon;
  const CategoryIcon = categoryConfig.icon;
  const dueStatus = getDueStatus(task.dueDate);
  const isSelected = selectedTasks.includes(task.id);

  const getMember = (name) =>
    TEAM_MEMBERS.find((m) => m.name === name) || { name, color: "bg-gray-500" };

  const assignedMember = getMember(task.assignedTo);

  return (
    <Card
      className={`group hover:shadow-lg transition-all duration-200 cursor-pointer border-l-4 ${
        priorityConfig.color.includes("red")
          ? "border-red-300"
          : priorityConfig.color.includes("orange")
            ? "border-orange-300"
            : priorityConfig.color.includes("yellow")
              ? "border-yellow-300"
              : "border-green-300"
      } ${isSelected ? "ring-2 ring-blue-300 bg-blue-50" : ""} ${isEditing ? "ring-2 ring-green-300 bg-green-50" : ""}`}
    >
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2 flex-1">
              <input
                type="checkbox"
                checked={isSelected}
                onChange={(e) => {
                  if (e.target.checked) {
                    onSelectTask([...selectedTasks, task.id]);
                  } else {
                    onSelectTask(selectedTasks.filter((id) => id !== task.id));
                  }
                }}
                className="rounded border-gray-300"
              />
              <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-2">
                    <Input
                      value={editValues.title || ""}
                      onChange={(e) =>
                        setEditValues({ ...editValues, title: e.target.value })
                      }
                      className="font-semibold text-sm"
                      placeholder="Task title..."
                    />
                    <Textarea
                      value={editValues.description || ""}
                      onChange={(e) =>
                        setEditValues({
                          ...editValues,
                          description: e.target.value,
                        })
                      }
                      className="text-xs min-h-[60px]"
                      placeholder="Task description..."
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={editValues.assignedTo || task.assignedTo}
                        onChange={(e) =>
                          setEditValues({
                            ...editValues,
                            assignedTo: e.target.value,
                          })
                        }
                        className="text-xs px-2 py-1 border border-gray-300 rounded"
                      >
                        {TEAM_MEMBERS.map((member) => (
                          <option key={member.id} value={member.name}>
                            {member.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={editValues.priority || task.priority}
                        onChange={(e) =>
                          setEditValues({
                            ...editValues,
                            priority: e.target.value,
                          })
                        }
                        className="text-xs px-2 py-1 border border-gray-300 rounded"
                      >
                        {Object.entries(PRIORITY_LEVELS).map(
                          ([key, config]) => (
                            <option key={key} value={key}>
                              {config.label}
                            </option>
                          ),
                        )}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={editValues.category || task.category}
                        onChange={(e) =>
                          setEditValues({
                            ...editValues,
                            category: e.target.value,
                          })
                        }
                        className="text-xs px-2 py-1 border border-gray-300 rounded"
                      >
                        {Object.entries(TASK_CATEGORIES).map(
                          ([key, config]) => (
                            <option key={key} value={key}>
                              {config.label}
                            </option>
                          ),
                        )}
                      </select>
                      <Input
                        type="date"
                        value={editValues.dueDate || ""}
                        onChange={(e) =>
                          setEditValues({
                            ...editValues,
                            dueDate: e.target.value,
                          })
                        }
                        className="text-xs"
                      />
                    </div>
                    <Input
                      type="number"
                      step="0.5"
                      value={editValues.estimatedHours || ""}
                      onChange={(e) =>
                        setEditValues({
                          ...editValues,
                          estimatedHours: e.target.value,
                        })
                      }
                      className="text-xs w-24"
                      placeholder="Hours"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={onSaveEdits}
                        className="h-6 text-xs"
                      >
                        <Save className="h-3 w-3 mr-1" />
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={onCancelEdits}
                        className="h-6 text-xs"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div onClick={onStartEditing} className="cursor-pointer">
                    <h4 className="font-semibold text-sm text-gray-900 line-clamp-2 hover:bg-gray-50 p-1 rounded">
                      {task.title}
                    </h4>
                    <div className="flex items-center gap-1 mt-1">
                      <Badge className={`text-xs ${priorityConfig.color}`}>
                        <PriorityIcon className="h-3 w-3 mr-1" />
                        {priorityConfig.label}
                      </Badge>
                      <Badge className={`text-xs ${categoryConfig.color}`}>
                        <CategoryIcon className="h-3 w-3 mr-1" />
                        {categoryConfig.label}
                      </Badge>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onStartEditing}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Task
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <PlayCircle className="h-4 w-4 mr-2" />
                    Change Status
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {Object.entries(STATUS_TYPES).map(
                      ([statusKey, statusConfig]) => (
                        <DropdownMenuItem
                          key={statusKey}
                          onClick={() => onStatusUpdate(task.id, statusKey)}
                        >
                          <statusConfig.icon className="h-4 w-4 mr-2" />
                          {statusConfig.label}
                        </DropdownMenuItem>
                      ),
                    )}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-600">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Case Information */}
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="flex items-center gap-2 text-sm">
              <Scale className="h-4 w-4 text-gray-500" />
              <div>
                <div className="font-medium text-gray-900">{task.caseName}</div>
                <div className="text-xs text-gray-600">
                  Client: {task.clientName}
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          {task.description && (
            <p className="text-xs text-gray-600 line-clamp-2 bg-gray-50 p-2 rounded">
              {task.description}
            </p>
          )}

          {/* Billing Information */}
          {task.billable && (
            <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 p-2 rounded">
              <DollarSign className="h-3 w-3" />
              <span>
                {task.estimatedHours}h @ ${task.hourlyRate}/hr = $
                {(task.estimatedHours * task.hourlyRate).toLocaleString()}
              </span>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {dueStatus && (
                <Badge
                  variant="outline"
                  className={`text-xs ${dueStatus.color}`}
                >
                  <Clock className="h-3 w-3 mr-1" />
                  {dueStatus.text}
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full ${assignedMember.color} flex items-center justify-center`}
                title={`${task.assignedTo} - ${assignedMember.role}`}
              >
                <span className="text-white text-xs font-medium">
                  {getInitials(task.assignedTo)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Task Table Row Component with Inline Editing
function TaskTableRow({
  task,
  onStatusUpdate,
  onPriorityUpdate,
  selectedTasks,
  onSelectTask,
  isEditing,
  onStartEditing,
  onSaveEdits,
  onCancelEdits,
  editValues,
  setEditValues,
  onDelete,
}) {
  const priorityConfig = PRIORITY_LEVELS[task.priority];
  const statusConfig = STATUS_TYPES[task.status];
  const categoryConfig = TASK_CATEGORIES[task.category];
  const PriorityIcon = priorityConfig.icon;
  const StatusIcon = statusConfig.icon;
  const dueStatus = getDueStatus(task.dueDate);
  const isSelected = selectedTasks.includes(task.id);

  const getMember = (name) =>
    TEAM_MEMBERS.find((m) => m.name === name) || {
      name,
      color: "bg-gray-500",
      role: "Team Member",
    };

  const assignedMember = getMember(task.assignedTo);

  const progress = (() => {
    if (task.status === "completed") return 100;
    if (task.status === "in-progress") return 60;
    if (task.status === "pending") return 20;
    return 0;
  })();

  return (
    <tr
      className={`border-b hover:bg-gray-50 transition-colors ${isSelected ? "bg-blue-50" : ""}`}
    >
      <td className="p-4">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => {
            if (e.target.checked) {
              onSelectTask([...selectedTasks, task.id]);
            } else {
              onSelectTask(selectedTasks.filter((id) => id !== task.id));
            }
          }}
          className="rounded border-gray-300"
        />
      </td>
      <td className="p-4">
        <div className="space-y-1">
          <div className="font-medium text-sm text-gray-900">{task.title}</div>
          <div className="text-xs text-gray-600 flex items-center gap-2">
            <Scale className="h-3 w-3" />
            {task.caseName} • {task.clientName}
          </div>
          <div className="flex items-center gap-1">
            <Badge className={`text-xs ${categoryConfig.color}`}>
              {categoryConfig.label}
            </Badge>
          </div>
        </div>
      </td>
      <td className="p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-3 justify-start"
            >
              <StatusIcon className="h-3 w-3 mr-2" />
              <span className="text-xs">{statusConfig.label}</span>
              <ChevronDown className="h-3 w-3 ml-2" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {Object.entries(STATUS_TYPES).map(([status, config]) => (
              <DropdownMenuItem
                key={status}
                onClick={() => onStatusUpdate(task.id, status)}
              >
                <config.icon className="h-4 w-4 mr-2" />
                {config.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
      <td className="p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-3 justify-start"
            >
              <PriorityIcon className="h-3 w-3 mr-2" />
              <span className="text-xs">{priorityConfig.label}</span>
              <ChevronDown className="h-3 w-3 ml-2" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {Object.entries(PRIORITY_LEVELS).map(([priority, config]) => (
              <DropdownMenuItem
                key={priority}
                onClick={() => onPriorityUpdate(task.id, priority)}
              >
                <config.icon className="h-4 w-4 mr-2" />
                {config.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-full ${assignedMember.color} flex items-center justify-center`}
          >
            <span className="text-white text-xs font-medium">
              {getInitials(task.assignedTo)}
            </span>
          </div>
          <div>
            <div className="text-sm font-medium">{task.assignedTo}</div>
            <div className="text-xs text-gray-500">{assignedMember.role}</div>
          </div>
        </div>
      </td>
      <td className="p-4">
        {dueStatus ? (
          <Badge variant="outline" className={`text-xs ${dueStatus.color}`}>
            {dueStatus.text}
          </Badge>
        ) : (
          <span className="text-sm text-gray-400">No due date</span>
        )}
      </td>
      <td className="p-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </td>
      <td className="p-4">
        {task.billable ? (
          <div className="text-xs text-green-600">
            <div className="font-medium">
              ${(task.estimatedHours * task.hourlyRate).toLocaleString()}
            </div>
            <div>
              {task.estimatedHours}h @ ${task.hourlyRate}/hr
            </div>
          </div>
        ) : (
          <span className="text-xs text-gray-400">Non-billable</span>
        )}
      </td>
      <td className="p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onStartEditing}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Copy className="h-4 w-4 mr-2" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600" onClick={onDelete}>
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  );
}

// Utility functions
function getDueStatus(dueDate) {
  if (!dueDate) return null;

  const due = new Date(dueDate);
  const today = new Date();
  const diffTime = due.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      status: "overdue",
      text: `${Math.abs(diffDays)} days overdue`,
      color: "text-red-600",
      bgColor: "bg-red-100",
    };
  } else if (diffDays === 0) {
    return {
      status: "today",
      text: "Due today",
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    };
  } else if (diffDays <= 3) {
    return {
      status: "soon",
      text: `Due in ${diffDays} days`,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    };
  }

  return {
    status: "upcoming",
    text: due.toLocaleDateString(),
    color: "text-gray-600",
    bgColor: "bg-gray-100",
  };
}

function getInitials(name) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}
