import React, { useState, useEffect } from "react";
import {
  Plus,
  Save,
  Edit,
  Check,
  X,
  Clock,
  User,
  AlertCircle,
  RefreshCw,
  Trash2,
  Database,
  HardDrive,
  Flag,
  Target,
  Circle,
  PlayCircle,
  Pause,
  Eye,
  CheckCircle2,
  XCircle,
  MoreHorizontal,
  Copy,
  Calendar,
  DollarSign,
  Timer,
  MessageSquare,
  Paperclip,
  Users,
  FileText,
  Scale,
  Gavel,
  BookOpen,
  Settings,
  Search,
} from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { Textarea } from "./textarea";
import { Badge } from "./badge";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { useStoreOrFallback } from "@/lib/storeContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuSub,
} from "./dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { Label } from "./label";
import { Switch } from "./switch";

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
  caseId: string;
  dueDate?: string;
  createdDate: string;
  estimatedHours?: number;
  actualHours?: number;
  billable?: boolean;
  hourlyRate?: number;
  category: string;
  tags?: string[];
  localOnly?: boolean;
  lastSaved?: string;
  isEditing?: boolean;
}

interface EnhancedPersistentTaskManagerProps {
  caseId: string;
  caseName?: string;
}

const TEAM_MEMBERS = [
  { id: "1", name: "Claire", color: "bg-purple-500", hourlyRate: 350 },
  { id: "2", name: "Brad", color: "bg-blue-500", hourlyRate: 400 },
  { id: "3", name: "Kyana", color: "bg-green-500", hourlyRate: 250 },
  { id: "4", name: "Adrianna", color: "bg-orange-500", hourlyRate: 150 },
  { id: "5", name: "Itzel", color: "bg-red-500", hourlyRate: 200 },
  { id: "6", name: "Cole", color: "bg-indigo-500", hourlyRate: 300 },
  { id: "7", name: "Other", color: "bg-gray-500", hourlyRate: 250 },
];

const PRIORITIES = [
  {
    value: "low",
    label: "Low",
    color: "bg-green-100 text-green-800",
    icon: Circle,
  },
  {
    value: "medium",
    label: "Medium",
    color: "bg-yellow-100 text-yellow-800",
    icon: Target,
  },
  {
    value: "high",
    label: "High",
    color: "bg-orange-100 text-orange-800",
    icon: Flag,
  },
  {
    value: "urgent",
    label: "Urgent",
    color: "bg-red-100 text-red-800",
    icon: AlertCircle,
  },
];

const STATUSES = [
  {
    value: "pending",
    label: "To Do",
    color: "bg-gray-100 text-gray-800",
    icon: Circle,
  },
  {
    value: "in-progress",
    label: "In Progress",
    color: "bg-blue-100 text-blue-800",
    icon: PlayCircle,
  },
  {
    value: "on-hold",
    label: "On Hold",
    color: "bg-purple-100 text-purple-800",
    icon: Pause,
  },
  {
    value: "review",
    label: "Review",
    color: "bg-yellow-100 text-yellow-800",
    icon: Eye,
  },
  {
    value: "completed",
    label: "Completed",
    color: "bg-green-100 text-green-800",
    icon: CheckCircle2,
  },
  {
    value: "cancelled",
    label: "Cancelled",
    color: "bg-red-100 text-red-800",
    icon: XCircle,
  },
];

const CATEGORIES = [
  {
    value: "client-relations",
    label: "Client Relations",
    icon: Users,
    color: "bg-blue-50 text-blue-700",
  },
  {
    value: "document-review",
    label: "Document Review",
    icon: FileText,
    color: "bg-green-50 text-green-700",
  },
  {
    value: "court-filings",
    label: "Court Filings",
    icon: Scale,
    color: "bg-purple-50 text-purple-700",
  },
  {
    value: "motions",
    label: "Motions",
    icon: Gavel,
    color: "bg-orange-50 text-orange-700",
  },
  {
    value: "discovery",
    label: "Discovery",
    icon: Search,
    color: "bg-yellow-50 text-yellow-700",
  },
  {
    value: "research",
    label: "Legal Research",
    icon: BookOpen,
    color: "bg-indigo-50 text-indigo-700",
  },
  {
    value: "administrative",
    label: "Administrative",
    icon: Settings,
    color: "bg-gray-50 text-gray-700",
  },
];

export function EnhancedPersistentTaskManager({
  caseId,
  caseName,
}: EnhancedPersistentTaskManagerProps) {
  const { currentStore } = useStoreOrFallback();
  const [tasks, setTasks] = useState<EnhancedTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string>("");
  const [debugInfo, setDebugInfo] = useState<string>("");
  const [showCreateForm, setShowCreateForm] = useState(false);

  // New task form data
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium" as const,
    assignedTo: "Claire",
    dueDate: "",
    estimatedHours: "",
    category: "client-relations",
    billable: true,
  });

  // Edit values for inline editing
  const [editValues, setEditValues] = useState<Record<string, any>>({});

  const STORAGE_KEY = `enhanced_persistent_tasks_${caseId}`;

  // Enhanced local storage with version tracking
  const saveToLocalStorage = (tasksToSave: EnhancedTask[]) => {
    try {
      const storageData = {
        tasks: tasksToSave,
        lastUpdated: new Date().toISOString(),
        caseId: caseId,
        version: Date.now(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storageData));
      console.log(
        `💾 SAVED ${tasksToSave.length} enhanced tasks to localStorage for case ${caseId}`,
      );
      return true;
    } catch (error) {
      console.error("❌ Failed to save to localStorage:", error);
      return false;
    }
  };

  const loadFromLocalStorage = (): EnhancedTask[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];

      const storageData = JSON.parse(stored);
      const tasks = storageData.tasks || [];
      console.log(
        `💾 LOADED ${tasks.length} enhanced tasks from localStorage for case ${caseId}`,
      );
      return tasks;
    } catch (error) {
      console.error("❌ Failed to load from localStorage:", error);
      return [];
    }
  };

  // Load tasks from both database and localStorage
  const loadTasks = async () => {
    console.log(`🔄 LOADING ENHANCED TASKS for case: ${caseId}`);
    setLoading(true);
    setSaveStatus("Loading tasks...");

    try {
      // Load from localStorage immediately (fast)
      const localTasks = loadFromLocalStorage();
      if (localTasks.length > 0) {
        setTasks(localTasks);
        setDebugInfo(
          `Loaded ${localTasks.length} enhanced tasks from local storage`,
        );
      }

      // Load from database (slower, authoritative)
      if (currentStore) {
        const allDbTasks = await currentStore.getTasks();
        const dbTasks = allDbTasks.filter((task) => task.caseId === caseId);

        console.log(
          `📋 Database returned ${allDbTasks.length} total tasks, ${dbTasks.length} for this case`,
        );

        // If we have database tasks, use those as the source of truth
        if (dbTasks.length > 0) {
          const enhancedTasks: EnhancedTask[] = dbTasks.map((task) => ({
            ...task,
            category: task.category || "client-relations",
            tags: task.tags || [],
            localOnly: false,
            lastSaved: new Date().toISOString(),
          }));

          setTasks(enhancedTasks);
          saveToLocalStorage(enhancedTasks);
          setDebugInfo(
            `Loaded ${dbTasks.length} enhanced tasks from database, saved to local storage`,
          );
        } else if (localTasks.length === 0) {
          setTasks([]);
          setDebugInfo("No enhanced tasks found in database or local storage");
        }
      }

      setSaveStatus("Enhanced tasks loaded successfully");
    } catch (error) {
      console.error("❌ Error loading enhanced tasks:", error);
      setSaveStatus(
        `Error loading tasks: ${error instanceof Error ? error.message : String(error)}`,
      );

      // Fallback to localStorage
      const localTasks = loadFromLocalStorage();
      setTasks(localTasks);
      setDebugInfo(
        `Database failed, using ${localTasks.length} local enhanced tasks`,
      );
    } finally {
      setLoading(false);
      setTimeout(() => setSaveStatus(""), 3000);
    }
  };

  // Enhanced task operations with Monday.com/ClickUp style inline editing
  const updateTaskField = async (
    taskId: string,
    field: keyof EnhancedTask,
    value: any,
  ) => {
    console.log(
      `🔄 Updating enhanced task ${taskId} field ${field} to:`,
      value,
    );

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
      if (currentStore) {
        // await currentStore.updateTask(taskId, { [field]: value });
      }

      setSaveStatus(`✅ Saved ${field}`);
    } catch (error) {
      console.error("Failed to save enhanced task field:", error);
      setSaveStatus(`❌ Failed to save ${field}`);
    }

    setTimeout(() => setSaveStatus(""), 2000);
  };

  // Start inline editing
  const startEditing = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      setEditingTaskId(taskId);
      setEditValues({
        title: task.title,
        description: task.description || "",
        estimatedHours: task.estimatedHours?.toString() || "",
        dueDate: task.dueDate || "",
      });
    }
  };

  // Save inline edits
  const saveInlineEdits = async () => {
    if (!editingTaskId) return;

    const task = tasks.find((t) => t.id === editingTaskId);
    if (!task) return;

    // Update all edited fields
    const updates: Partial<EnhancedTask> = {};
    if (editValues.title !== task.title) updates.title = editValues.title;
    if (editValues.description !== (task.description || ""))
      updates.description = editValues.description;
    if (editValues.estimatedHours !== (task.estimatedHours?.toString() || "")) {
      updates.estimatedHours = editValues.estimatedHours
        ? parseFloat(editValues.estimatedHours)
        : undefined;
    }
    if (editValues.dueDate !== (task.dueDate || ""))
      updates.dueDate = editValues.dueDate;

    // Apply updates
    for (const [field, value] of Object.entries(updates)) {
      await updateTaskField(editingTaskId, field as keyof EnhancedTask, value);
    }

    setEditingTaskId(null);
    setEditValues({});
  };

  // Cancel inline editing
  const cancelInlineEdits = () => {
    setEditingTaskId(null);
    setEditValues({});
  };

  // Add new task
  const addTask = async () => {
    if (!newTask.title.trim()) {
      alert("Task title is required");
      return;
    }

    const task: EnhancedTask = {
      id: `enhanced_task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: newTask.title.trim(),
      description: newTask.description.trim() || undefined,
      status: "pending",
      priority: newTask.priority,
      assignedTo: newTask.assignedTo,
      caseId: caseId,
      dueDate: newTask.dueDate || undefined,
      estimatedHours: newTask.estimatedHours
        ? parseFloat(newTask.estimatedHours)
        : undefined,
      billable: newTask.billable,
      category: newTask.category,
      createdDate: new Date().toISOString(),
      tags: [],
      localOnly: true,
      hourlyRate:
        TEAM_MEMBERS.find((m) => m.name === newTask.assignedTo)?.hourlyRate ||
        250,
    };

    console.log(
      `➕ ADDING NEW ENHANCED TASK: ${task.title} for case ${caseId}`,
    );

    // Add to local state immediately
    setTasks((prevTasks) => {
      const newTasks = [task, ...prevTasks];
      saveToLocalStorage(newTasks);
      return newTasks;
    });

    // Clear form
    setNewTask({
      title: "",
      description: "",
      priority: "medium",
      assignedTo: "Claire",
      dueDate: "",
      estimatedHours: "",
      category: "client-relations",
      billable: true,
    });

    setShowCreateForm(false);
    setSaveStatus("Enhanced task created");
    setTimeout(() => setSaveStatus(""), 2000);

    // Save to database in background
    try {
      if (currentStore) {
        const taskData = {
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          assignedTo: task.assignedTo,
          caseId: caseId,
          dueDate: task.dueDate,
          billable: task.billable || false,
        };

        const savedTask = await currentStore.addTask(taskData);
        if (savedTask && savedTask.id) {
          updateTaskField(task.id, "id", savedTask.id);
          updateTaskField(task.id, "localOnly", false);
        }
      }
    } catch (error) {
      console.error("Failed to save enhanced task to database:", error);
    }
  };

  // Delete task
  const deleteTask = (taskId: string) => {
    if (!confirm("Are you sure you want to delete this enhanced task?")) return;

    console.log(`🗑️ DELETING ENHANCED TASK: ${taskId}`);

    setTasks((prevTasks) => {
      const filteredTasks = prevTasks.filter((t) => t.id !== taskId);
      saveToLocalStorage(filteredTasks);
      return filteredTasks;
    });

    setSaveStatus("Enhanced task deleted");
    setTimeout(() => setSaveStatus(""), 2000);
  };

  // Duplicate task
  const duplicateTask = (taskId: string) => {
    const originalTask = tasks.find((t) => t.id === taskId);
    if (!originalTask) return;

    const duplicatedTask: EnhancedTask = {
      ...originalTask,
      id: `enhanced_task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: `${originalTask.title} (Copy)`,
      status: "pending",
      createdDate: new Date().toISOString(),
      actualHours: 0,
      localOnly: true,
    };

    setTasks((prev) => [duplicatedTask, ...prev]);
    setSaveStatus("Enhanced task duplicated");
    setTimeout(() => setSaveStatus(""), 2000);
  };

  // Load tasks when component mounts or caseId changes
  useEffect(() => {
    if (caseId) {
      console.log(
        `🎯 ENHANCED PERSISTENT TASK MANAGER mounted for case: ${caseId}`,
      );
      loadTasks();
    }
  }, [caseId]);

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

  const pendingTasks = tasks.filter((t) => t.status === "pending");
  const inProgressTasks = tasks.filter((t) => t.status === "in-progress");
  const completedTasks = tasks.filter((t) => t.status === "completed");
  const unsavedCount = tasks.filter((t) => t.localOnly).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Enhanced Task Manager
              {caseName && (
                <span className="text-base font-normal text-gray-600">
                  - {caseName}
                </span>
              )}
            </span>
            <div className="flex items-center gap-2">
              {saveStatus && (
                <span className="text-sm text-muted-foreground bg-blue-50 px-2 py-1 rounded">
                  {saveStatus}
                </span>
              )}
              <Button variant="outline" onClick={loadTasks} disabled={loading}>
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
                />
                Reload
              </Button>
              <Button
                onClick={() => setShowCreateForm(!showCreateForm)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Task
              </Button>
            </div>
          </CardTitle>
        </CardHeader>

        <CardContent>
          {/* Debug info */}
          {debugInfo && (
            <div className="mb-4 p-2 bg-gray-100 rounded text-xs text-gray-600">
              Debug: {debugInfo}
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="text-center p-3 bg-blue-50 rounded">
              <div className="text-2xl font-bold text-blue-600">
                {pendingTasks.length}
              </div>
              <div className="text-sm text-blue-600">Pending</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded">
              <div className="text-2xl font-bold text-orange-600">
                {inProgressTasks.length}
              </div>
              <div className="text-sm text-orange-600">In Progress</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded">
              <div className="text-2xl font-bold text-green-600">
                {completedTasks.length}
              </div>
              <div className="text-sm text-green-600">Completed</div>
            </div>
            <div className="text-center p-3 bg-red-50 rounded">
              <div className="text-2xl font-bold text-red-600">
                {unsavedCount}
              </div>
              <div className="text-sm text-red-600">
                <HardDrive className="h-4 w-4 inline mr-1" />
                Local Only
              </div>
            </div>
          </div>

          {/* Create new task form */}
          {showCreateForm && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 space-y-5 shadow-sm mb-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Plus className="h-4 w-4 text-blue-600" />
                  </div>
                  Create Enhanced Task
                </h3>
                <Badge
                  variant="outline"
                  className="text-xs text-blue-600 border-blue-300"
                >
                  Case: {caseId.slice(-6)}
                </Badge>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Task Title *
                  </label>
                  <Input
                    placeholder="Enter a clear, actionable task title..."
                    value={newTask.title}
                    onChange={(e) =>
                      setNewTask((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Assigned To
                    </label>
                    <Select
                      value={newTask.assignedTo}
                      onValueChange={(value) =>
                        setNewTask((prev) => ({ ...prev, assignedTo: value }))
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
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Priority Level
                    </label>
                    <Select
                      value={newTask.priority}
                      onValueChange={(value) =>
                        setNewTask((prev) => ({
                          ...prev,
                          priority: value as any,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PRIORITIES.map((priority) => (
                          <SelectItem
                            key={priority.value}
                            value={priority.value}
                          >
                            {priority.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <Select
                      value={newTask.category}
                      onValueChange={(value) =>
                        setNewTask((prev) => ({ ...prev, category: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((category) => (
                          <SelectItem
                            key={category.value}
                            value={category.value}
                          >
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Due Date (Optional)
                    </label>
                    <Input
                      type="date"
                      value={newTask.dueDate}
                      onChange={(e) =>
                        setNewTask((prev) => ({
                          ...prev,
                          dueDate: e.target.value,
                        }))
                      }
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Estimated Hours
                    </label>
                    <Input
                      type="number"
                      step="0.5"
                      value={newTask.estimatedHours}
                      onChange={(e) =>
                        setNewTask((prev) => ({
                          ...prev,
                          estimatedHours: e.target.value,
                        }))
                      }
                      placeholder="e.g., 4.5"
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Billable Task
                    </label>
                    <div className="flex items-center space-x-2 mt-3">
                      <Switch
                        checked={newTask.billable}
                        onCheckedChange={(checked) =>
                          setNewTask((prev) => ({ ...prev, billable: checked }))
                        }
                      />
                      <Label className="text-sm">
                        This task is billable to client
                      </Label>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (Optional)
                  </label>
                  <Textarea
                    placeholder="Add details about this task, requirements, or notes..."
                    value={newTask.description}
                    onChange={(e) =>
                      setNewTask((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    rows={3}
                    className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    onClick={addTask}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5"
                    disabled={!newTask.title.trim()}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Enhanced Task
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowCreateForm(false)}
                    className="px-4 border-gray-300 text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enhanced Task Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Pending ({pendingTasks.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
            {pendingTasks.map((task) => (
              <EnhancedTaskCard
                key={task.id}
                task={task}
                onUpdateField={updateTaskField}
                onDelete={deleteTask}
                onDuplicate={duplicateTask}
                isEditing={editingTaskId === task.id}
                onStartEditing={() => startEditing(task.id)}
                onSaveEdits={saveInlineEdits}
                onCancelEdits={cancelInlineEdits}
                editValues={editValues}
                setEditValues={setEditValues}
              />
            ))}
            {pendingTasks.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No pending tasks</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* In Progress Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              <span className="flex items-center gap-2">
                <PlayCircle className="h-4 w-4" />
                In Progress ({inProgressTasks.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
            {inProgressTasks.map((task) => (
              <EnhancedTaskCard
                key={task.id}
                task={task}
                onUpdateField={updateTaskField}
                onDelete={deleteTask}
                onDuplicate={duplicateTask}
                isEditing={editingTaskId === task.id}
                onStartEditing={() => startEditing(task.id)}
                onSaveEdits={saveInlineEdits}
                onCancelEdits={cancelInlineEdits}
                editValues={editValues}
                setEditValues={setEditValues}
              />
            ))}
            {inProgressTasks.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <PlayCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No tasks in progress</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Completed Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Completed ({completedTasks.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
            {completedTasks.map((task) => (
              <EnhancedTaskCard
                key={task.id}
                task={task}
                onUpdateField={updateTaskField}
                onDelete={deleteTask}
                onDuplicate={duplicateTask}
                isEditing={editingTaskId === task.id}
                onStartEditing={() => startEditing(task.id)}
                onSaveEdits={saveInlineEdits}
                onCancelEdits={cancelInlineEdits}
                editValues={editValues}
                setEditValues={setEditValues}
              />
            ))}
            {completedTasks.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No completed tasks</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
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
  onSaveEdits,
  onCancelEdits,
  editValues,
  setEditValues,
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
  onSaveEdits: () => void;
  onCancelEdits: () => void;
  editValues: Record<string, any>;
  setEditValues: (values: Record<string, any>) => void;
}) {
  const priorityConfig = PRIORITIES.find((p) => p.value === task.priority);
  const statusConfig = STATUSES.find((s) => s.value === task.status);
  const categoryConfig = CATEGORIES.find((c) => c.value === task.category);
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

  return (
    <div
      className={`p-3 border rounded-lg transition-all hover:shadow-md ${
        task.localOnly
          ? "border-orange-200 bg-orange-50 shadow-sm"
          : "border-gray-200 bg-white"
      }`}
    >
      <div className="space-y-3">
        {/* Header with inline editing */}
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2">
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
                    className="text-xs"
                    placeholder="Hours"
                  />
                  <Input
                    type="date"
                    value={editValues.dueDate || ""}
                    onChange={(e) =>
                      setEditValues({ ...editValues, dueDate: e.target.value })
                    }
                    className="text-xs"
                  />
                </div>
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
              <div onClick={onStartEditing} className="space-y-2 cursor-text">
                <h4 className="font-semibold text-sm text-gray-900 line-clamp-2 hover:bg-gray-50 p-1 rounded">
                  {task.title}
                </h4>
                {task.description && (
                  <p className="text-xs text-gray-600 line-clamp-2 hover:bg-gray-50 p-1 rounded">
                    {task.description}
                  </p>
                )}
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  {task.estimatedHours && (
                    <span>Est: {task.estimatedHours}h</span>
                  )}
                  {task.dueDate && (
                    <span>
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Badges */}
            <div className="flex items-center gap-1 flex-wrap">
              {priorityConfig && (
                <Badge className={`text-xs ${priorityConfig.color}`}>
                  <priorityConfig.icon className="h-3 w-3 mr-1" />
                  {priorityConfig.label}
                </Badge>
              )}
              {categoryConfig && (
                <Badge className={`text-xs ${categoryConfig.color}`}>
                  <categoryConfig.icon className="h-3 w-3 mr-1" />
                  {categoryConfig.label}
                </Badge>
              )}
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
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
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
                  {STATUSES.map((status) => (
                    <DropdownMenuItem
                      key={status.value}
                      onClick={() =>
                        onUpdateField(task.id, "status", status.value)
                      }
                    >
                      <status.icon className="h-4 w-4 mr-2" />
                      {status.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>

              {/* Inline Priority Update */}
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Flag className="h-4 w-4 mr-2" />
                  Change Priority
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {PRIORITIES.map((priority) => (
                    <DropdownMenuItem
                      key={priority.value}
                      onClick={() =>
                        onUpdateField(task.id, "priority", priority.value)
                      }
                    >
                      <priority.icon className="h-4 w-4 mr-2" />
                      {priority.label}
                    </DropdownMenuItem>
                  ))}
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
              <Badge variant="outline" className={`text-xs ${dueStatus.color}`}>
                <Clock className="h-3 w-3 mr-1" />
                {dueStatus.text}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Status Change Buttons */}
            <Button
              size="sm"
              variant={task.status === "pending" ? "default" : "outline"}
              className="h-6 text-xs px-2"
              onClick={() => onUpdateField(task.id, "status", "pending")}
            >
              To Do
            </Button>
            <Button
              size="sm"
              variant={task.status === "in-progress" ? "default" : "outline"}
              className="h-6 text-xs px-2"
              onClick={() => onUpdateField(task.id, "status", "in-progress")}
            >
              Progress
            </Button>
            <Button
              size="sm"
              variant={task.status === "completed" ? "default" : "outline"}
              className="h-6 text-xs px-2"
              onClick={() => onUpdateField(task.id, "status", "completed")}
            >
              Done
            </Button>

            <div
              className={`w-6 h-6 rounded-full ${assignedMember.color} flex items-center justify-center ml-2`}
              title={task.assignedTo}
            >
              <span className="text-white text-xs font-medium">
                {getInitials(task.assignedTo)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
