import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Search,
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
  Check,
  Target,
  Scale,
  BookOpen,
  Settings,
  Bell,
  Star,
  Archive,
  Copy,
  ChevronDown,
  Timer,
  DollarSign,
  Building,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  Layers,
  Hash,
  RefreshCw,
  Download,
  Upload,
  Share2,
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
  Zap,
  TrendingUp,
  Activity,
  Gavel,
  Shield,
  Database,
  HardDrive,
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useStoreOrFallback } from "@/lib/storeContext";

// Enhanced Task Interface
interface EnhancedTask {
  id: string;
  title: string;
  description?: string;
  status:
    | "pending"
    | "in-progress"
    | "on-hold"
    | "review"
    | "completed"
    | "cancelled";
  priority: "low" | "medium" | "high" | "urgent";
  assignedTo: string;
  caseId?: string;
  caseName?: string;
  clientName?: string;
  dueDate?: string;
  createdDate: string;
  estimatedHours?: number;
  actualHours?: number;
  billable?: boolean;
  hourlyRate?: number;
  category: string;
  tags: string[];
  dependencies?: string[];
  subtasks?: Array<{ id: string; title: string; completed: boolean }>;
  comments?: Array<{
    id: string;
    author: string;
    content: string;
    timestamp: string;
  }>;
  attachments?: Array<{ id: string; name: string; size: string }>;
  localOnly?: boolean;
  lastSaved?: string;
  isEditing?: boolean;
}

// Mock data with enhanced structure
const ENHANCED_MOCK_TASKS: EnhancedTask[] = [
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
];

const TEAM_MEMBERS = [
  {
    id: "member-001",
    name: "Claire",
    email: "claire@chklaw.com",
    avatar: "",
    color: "bg-purple-500",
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

export default function EnhancedTasksDeadlines() {
  const navigate = useNavigate();

  // Store management with error handling
  let storeConnection = null;
  try {
    storeConnection = useStoreOrFallback();
  } catch (err) {
    console.warn("Store connection failed, using mock data:", err);
  }

  // Component state
  const [tasks, setTasks] = useState<EnhancedTask[]>(ENHANCED_MOCK_TASKS);
  const [currentView, setCurrentView] = useState("enhanced-board");
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string>("");

  // Task form data for creating new tasks
  const [taskFormData, setTaskFormData] = useState({
    title: "",
    description: "",
    priority: "medium" as const,
    assignedTo: "Claire",
    dueDate: "",
    estimatedHours: "",
    category: "client-relations",
    billable: true,
  });

  // Enhanced task operations with Monday.com/ClickUp style inline editing
  const updateTaskField = async (
    taskId: string,
    field: keyof EnhancedTask,
    value: any,
  ) => {
    console.log(`🔄 Updating task ${taskId} field ${field} to:`, value);

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? { ...task, [field]: value, lastSaved: new Date().toISOString() }
          : task,
      ),
    );

    // Show save indicator
    setSaveStatus(`Saving ${field}...`);

    // Simulate save to database
    try {
      // Here you would normally save to your database via the store
      if (storeConnection?.currentStore) {
        // await storeConnection.currentStore.updateTask(taskId, { [field]: value });
      }

      setSaveStatus(`✅ Saved ${field}`);
    } catch (error) {
      console.error("Failed to save task field:", error);
      setSaveStatus(`❌ Failed to save ${field}`);
    }

    setTimeout(() => setSaveStatus(""), 2000);
  };

  const deleteTask = async (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    console.log(`🗑️ Deleting task: ${taskId}`);

    setTasks((prev) => prev.filter((task) => task.id !== taskId));
    setSaveStatus("Task deleted");
    setTimeout(() => setSaveStatus(""), 2000);

    // Here you would delete from database
    try {
      if (storeConnection?.currentStore) {
        // await storeConnection.currentStore.deleteTask(taskId);
      }
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  const duplicateTask = (taskId: string) => {
    const originalTask = tasks.find((t) => t.id === taskId);
    if (!originalTask) return;

    const duplicatedTask: EnhancedTask = {
      ...originalTask,
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: `${originalTask.title} (Copy)`,
      status: "pending",
      createdDate: new Date().toISOString(),
      actualHours: 0,
      localOnly: true,
    };

    setTasks((prev) => [duplicatedTask, ...prev]);
    setSaveStatus("Task duplicated");
    setTimeout(() => setSaveStatus(""), 2000);
  };

  const addNewTask = () => {
    if (!taskFormData.title.trim()) {
      alert("Task title is required");
      return;
    }

    const newTask: EnhancedTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: taskFormData.title.trim(),
      description: taskFormData.description.trim() || undefined,
      status: "pending",
      priority: taskFormData.priority,
      assignedTo: taskFormData.assignedTo,
      dueDate: taskFormData.dueDate || undefined,
      estimatedHours: taskFormData.estimatedHours
        ? parseFloat(taskFormData.estimatedHours)
        : undefined,
      billable: taskFormData.billable,
      category: taskFormData.category,
      createdDate: new Date().toISOString(),
      tags: [],
      subtasks: [],
      comments: [],
      attachments: [],
      localOnly: true,
      hourlyRate:
        TEAM_MEMBERS.find((m) => m.name === taskFormData.assignedTo)
          ?.hourlyRate || 250,
    };

    setTasks((prev) => [newTask, ...prev]);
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

    setSaveStatus("Task created");
    setTimeout(() => setSaveStatus(""), 2000);
  };

  // Utility functions
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const getDueStatus = (dueDate?: string) => {
    if (!dueDate) return null;

    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return {
        status: "overdue",
        text: `${Math.abs(diffDays)} days overdue`,
        color: "text-red-600 bg-red-100",
      };
    } else if (diffDays === 0) {
      return {
        status: "today",
        text: "Due today",
        color: "text-orange-600 bg-orange-100",
      };
    } else if (diffDays <= 3) {
      return {
        status: "soon",
        text: `Due in ${diffDays} days`,
        color: "text-yellow-600 bg-yellow-100",
      };
    }

    return {
      status: "upcoming",
      text: due.toLocaleDateString(),
      color: "text-gray-600 bg-gray-100",
    };
  };

  // Filter and sort tasks
  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(query) ||
          task.description?.toLowerCase().includes(query) ||
          task.clientName?.toLowerCase().includes(query) ||
          task.caseName?.toLowerCase().includes(query) ||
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

    return result;
  }, [
    tasks,
    searchQuery,
    statusFilter,
    priorityFilter,
    assigneeFilter,
    categoryFilter,
  ]);

  // Enhanced Board View Component
  const EnhancedBoardView = () => {
    const statusColumns = Object.entries(STATUS_TYPES).map(
      ([statusKey, statusConfig]) => {
        const columnTasks = filteredTasks.filter(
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
                  <EnhancedTaskCard
                    key={task.id}
                    task={task}
                    onUpdateField={updateTaskField}
                    onDelete={deleteTask}
                    onDuplicate={duplicateTask}
                    isEditing={editingTaskId === task.id}
                    onStartEditing={() => setEditingTaskId(task.id)}
                    onStopEditing={() => setEditingTaskId(null)}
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
                  Enhanced Task Management
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  Monday.com & ClickUp inspired task management with inline
                  editing
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {saveStatus && (
                <span className="text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                  {saveStatus}
                </span>
              )}
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Sync
              </Button>
              <Button
                onClick={() => setIsCreateTaskOpen(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Task
              </Button>
            </div>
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

              {/* Filters */}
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

            {/* View Toggle */}
            <Tabs
              value={currentView}
              onValueChange={setCurrentView}
              className="w-auto"
            >
              <TabsList className="grid w-full grid-cols-1 bg-white">
                <TabsTrigger
                  value="enhanced-board"
                  className="flex items-center gap-2"
                >
                  <Kanban className="h-4 w-4" />
                  Enhanced Board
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
          <TabsContent value="enhanced-board" className="mt-0">
            <EnhancedBoardView />
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Task Modal */}
      <Sheet open={isCreateTaskOpen} onOpenChange={setIsCreateTaskOpen}>
        <SheetContent className="w-[600px] sm:max-w-[600px]">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-blue-600" />
              Create New Enhanced Task
            </SheetTitle>
            <SheetDescription>
              Add a new task with inline editing capabilities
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
                    setTaskFormData((prev) => ({
                      ...prev,
                      priority: value as any,
                    }))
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
                          {member.name}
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
                onClick={addNewTask}
                disabled={!taskFormData.title.trim()}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Create Enhanced Task
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

// Enhanced Task Card with Monday.com/ClickUp style inline editing
function EnhancedTaskCard({
  task,
  onUpdateField,
  onDelete,
  onDuplicate,
  isEditing,
  onStartEditing,
  onStopEditing,
}: {
  task: EnhancedTask;
  onUpdateField: (
    taskId: string,
    field: keyof EnhancedTask,
    value: any,
  ) => void;
  onDelete: (taskId: string) => void;
  onDuplicate: (taskId: string) => void;
  isEditing: boolean;
  onStartEditing: () => void;
  onStopEditing: () => void;
}) {
  const [editValues, setEditValues] = useState({
    title: task.title,
    description: task.description || "",
    estimatedHours: task.estimatedHours?.toString() || "",
  });

  const priorityConfig = PRIORITY_LEVELS[task.priority];
  const statusConfig = STATUS_TYPES[task.status];
  const categoryConfig = TASK_CATEGORIES[task.category];
  const PriorityIcon = priorityConfig.icon;
  const CategoryIcon = categoryConfig.icon;
  const dueStatus = getDueStatus(task.dueDate);

  const getMember = (name: string) =>
    TEAM_MEMBERS.find((m) => m.name === name) || { name, color: "bg-gray-500" };

  const assignedMember = getMember(task.assignedTo);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const handleSaveEdit = () => {
    if (editValues.title.trim() !== task.title) {
      onUpdateField(task.id, "title", editValues.title.trim());
    }
    if (editValues.description !== (task.description || "")) {
      onUpdateField(task.id, "description", editValues.description);
    }
    if (editValues.estimatedHours !== (task.estimatedHours?.toString() || "")) {
      onUpdateField(
        task.id,
        "estimatedHours",
        editValues.estimatedHours
          ? parseFloat(editValues.estimatedHours)
          : undefined,
      );
    }
    onStopEditing();
  };

  const handleCancelEdit = () => {
    setEditValues({
      title: task.title,
      description: task.description || "",
      estimatedHours: task.estimatedHours?.toString() || "",
    });
    onStopEditing();
  };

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
      } ${task.localOnly ? "bg-orange-50 border-orange-200" : ""}`}
    >
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Header with inline editing */}
          <div className="flex items-start justify-between">
            <div className="flex-1 space-y-2">
              {isEditing ? (
                <div className="space-y-2">
                  <Input
                    value={editValues.title}
                    onChange={(e) =>
                      setEditValues((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="font-semibold text-sm"
                    placeholder="Task title..."
                  />
                  <Textarea
                    value={editValues.description}
                    onChange={(e) =>
                      setEditValues((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="text-xs min-h-[60px]"
                    placeholder="Task description..."
                  />
                  <Input
                    type="number"
                    step="0.5"
                    value={editValues.estimatedHours}
                    onChange={(e) =>
                      setEditValues((prev) => ({
                        ...prev,
                        estimatedHours: e.target.value,
                      }))
                    }
                    className="text-xs w-24"
                    placeholder="Hours"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={handleSaveEdit}
                      className="h-6 text-xs"
                    >
                      <Save className="h-3 w-3 mr-1" />
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCancelEdit}
                      className="h-6 text-xs"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div onClick={onStartEditing} className="space-y-2 cursor-text">
                  <h4 className="font-semibold text-sm text-gray-900 line-clamp-2 hover:bg-gray-50 p-1 rounded">
                    {task.title}
                  </h4>
                  {task.description && (
                    <p className="text-xs text-gray-600 line-clamp-2 hover:bg-gray-50 p-1 rounded">
                      {task.description}
                    </p>
                  )}
                  {task.estimatedHours && (
                    <div className="text-xs text-gray-500 hover:bg-gray-50 p-1 rounded">
                      Est: {task.estimatedHours}h
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-1">
                <Badge className={`text-xs ${priorityConfig.color}`}>
                  <PriorityIcon className="h-3 w-3 mr-1" />
                  {priorityConfig.label}
                </Badge>
                <Badge className={`text-xs ${categoryConfig.color}`}>
                  <CategoryIcon className="h-3 w-3 mr-1" />
                  {categoryConfig.label}
                </Badge>
                {task.localOnly && (
                  <Badge
                    variant="outline"
                    className="text-xs text-orange-600 border-orange-300"
                  >
                    <HardDrive className="h-3 w-3 mr-1" />
                    Local
                  </Badge>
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
                <DropdownMenuItem onClick={() => onDuplicate(task.id)}>
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />

                {/* Inline Status Update */}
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
                          onClick={() =>
                            onUpdateField(task.id, "status", statusKey)
                          }
                        >
                          <statusConfig.icon className="h-4 w-4 mr-2" />
                          {statusConfig.label}
                        </DropdownMenuItem>
                      ),
                    )}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Inline Priority Update */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <Flag className="h-4 w-4 mr-2" />
                    Change Priority
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {Object.entries(PRIORITY_LEVELS).map(
                      ([priorityKey, priorityConfig]) => (
                        <DropdownMenuItem
                          key={priorityKey}
                          onClick={() =>
                            onUpdateField(task.id, "priority", priorityKey)
                          }
                        >
                          <priorityConfig.icon className="h-4 w-4 mr-2" />
                          {priorityConfig.label}
                        </DropdownMenuItem>
                      ),
                    )}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Inline Assignee Update */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <User className="h-4 w-4 mr-2" />
                    Reassign
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {TEAM_MEMBERS.map((member) => (
                      <DropdownMenuItem
                        key={member.id}
                        onClick={() =>
                          onUpdateField(task.id, "assignedTo", member.name)
                        }
                      >
                        <div
                          className={`w-3 h-3 rounded-full ${member.color} mr-2`}
                        ></div>
                        {member.name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-red-600"
                  onClick={() => onDelete(task.id)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Case Information */}
          {task.caseName && (
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex items-center gap-2 text-sm">
                <Scale className="h-4 w-4 text-gray-500" />
                <div>
                  <div className="font-medium text-gray-900">
                    {task.caseName}
                  </div>
                  {task.clientName && (
                    <div className="text-xs text-gray-600">
                      Client: {task.clientName}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Billing Information */}
          {task.billable && task.estimatedHours && task.hourlyRate && (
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
                title={task.assignedTo}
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
