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
} from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { Textarea } from "./textarea";
import { Badge } from "./badge";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { useStoreOrFallback } from "@/lib/storeContext";

interface Task {
  id: string;
  title: string;
  description?: string;
  status: "pending" | "in-progress" | "completed";
  priority: "low" | "medium" | "high" | "urgent";
  assignedTo: string;
  caseId: string;
  dueDate?: string;
  createdDate: string;
  localOnly?: boolean; // Flag for tasks that haven't been saved to DB yet
}

interface ReliableTaskManagerProps {
  caseId: string;
  caseName?: string;
}

const TEAM_MEMBERS = ["Claire H. Kim", "Kyana", "Adrianna", "Itzel", "Brad"];
const PRIORITIES = [
  { value: "low", label: "Low", color: "bg-green-100 text-green-800" },
  { value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-800" },
  { value: "high", label: "High", color: "bg-orange-100 text-orange-800" },
  { value: "urgent", label: "Urgent", color: "bg-red-100 text-red-800" },
];

export function ReliableTaskManager({
  caseId,
  caseName,
}: ReliableTaskManagerProps) {
  const { currentStore } = useStoreOrFallback();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium" as const,
    assignedTo: "Claire H. Kim",
    dueDate: "",
  });
  const [saveStatus, setSaveStatus] = useState<string>("");

  // Load tasks from database and local storage
  const loadTasks = async () => {
    console.log("🔄 RELIABLE TASK MANAGER: Loading tasks for case", caseId);
    setLoading(true);
    try {
      // Load from database
      const allTasks = await currentStore.getTasks();
      const dbTasks = allTasks.filter((task) => task.caseId === caseId);
      console.log("📋 DB Tasks loaded:", dbTasks.length, dbTasks);

      // Load from local storage (backup for unsaved tasks)
      const localKey = `tasks_${caseId}`;
      const localTasksJson = localStorage.getItem(localKey);
      const localTasks = localTasksJson ? JSON.parse(localTasksJson) : [];
      console.log("💾 Local Tasks loaded:", localTasks.length, localTasks);

      // Combine and dedupe (DB takes priority)
      const dbTaskIds = new Set(dbTasks.map((t) => t.id));
      const uniqueLocalTasks = localTasks.filter(
        (t: Task) => !dbTaskIds.has(t.id),
      );

      const allTasksCombined = [
        ...dbTasks.map((t: any) => ({ ...t, localOnly: false })),
        ...uniqueLocalTasks.map((t: Task) => ({ ...t, localOnly: true })),
      ];

      setTasks(allTasksCombined);
      console.log("✅ Total tasks loaded:", allTasksCombined.length);
    } catch (error) {
      console.error("❌ Error loading tasks:", error);
      setSaveStatus("Error loading tasks");
    } finally {
      setLoading(false);
    }
  };

  // Save task to database with local storage backup
  const saveTaskToDatabase = async (task: Task): Promise<boolean> => {
    try {
      console.log("💾 Saving task to database:", task.title);

      const taskData = {
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        assignedTo: task.assignedTo,
        caseId: caseId,
        dueDate: task.dueDate,
        billable: false,
      };

      const savedTask = await currentStore.addTask(taskData);

      if (savedTask) {
        console.log("✅ Task saved to database:", savedTask);

        // Update local task with DB version
        setTasks((prev) =>
          prev.map((t) =>
            t.id === task.id ? { ...savedTask, localOnly: false } : t,
          ),
        );

        // Remove from local storage since it's now in DB
        const localKey = `tasks_${caseId}`;
        const localTasks = JSON.parse(localStorage.getItem(localKey) || "[]");
        const filteredTasks = localTasks.filter((t: Task) => t.id !== task.id);
        localStorage.setItem(localKey, JSON.stringify(filteredTasks));

        return true;
      }
      return false;
    } catch (error) {
      console.error("❌ Database save failed:", error);
      return false;
    }
  };

  // Save task to local storage (immediate backup)
  const saveTaskToLocalStorage = (task: Task) => {
    const localKey = `tasks_${caseId}`;
    const existingTasks = JSON.parse(localStorage.getItem(localKey) || "[]");
    const filteredTasks = existingTasks.filter((t: Task) => t.id !== task.id);
    const updatedTasks = [...filteredTasks, task];
    localStorage.setItem(localKey, JSON.stringify(updatedTasks));
    console.log("💾 Task saved to local storage:", task.title);
  };

  // Add new task
  const addTask = async () => {
    if (!newTask.title.trim()) {
      alert("Task title is required");
      return;
    }

    const task: Task = {
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: newTask.title.trim(),
      description: newTask.description.trim() || undefined,
      status: "pending",
      priority: newTask.priority,
      assignedTo: newTask.assignedTo,
      caseId: caseId,
      dueDate: newTask.dueDate || undefined,
      createdDate: new Date().toISOString(),
      localOnly: true,
    };

    console.log("➕ Adding new task:", task);

    // Add to local state immediately
    setTasks((prev) => [...prev, task]);

    // Save to local storage immediately (backup)
    saveTaskToLocalStorage(task);

    // Clear form
    setNewTask({
      title: "",
      description: "",
      priority: "medium",
      assignedTo: "Claire H. Kim",
      dueDate: "",
    });

    setSaveStatus("Saving...");

    // Attempt to save to database
    const success = await saveTaskToDatabase(task);

    if (success) {
      setSaveStatus("✅ Saved to database");
    } else {
      setSaveStatus("⚠️ Saved locally only - will retry");
      // Retry save in background
      setTimeout(() => saveTaskToDatabase(task), 5000);
    }

    // Clear status after 3 seconds
    setTimeout(() => setSaveStatus(""), 3000);
  };

  // Update task status
  const updateTaskStatus = async (
    taskId: string,
    newStatus: Task["status"],
  ) => {
    console.log("🔄 Updating task status:", taskId, newStatus);

    // Update local state immediately
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)),
    );

    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const updatedTask = { ...task, status: newStatus };

    // Save to local storage
    saveTaskToLocalStorage(updatedTask);

    // Try to save to database if it's not a local-only task
    if (!task.localOnly) {
      try {
        await currentStore.updateTask(taskId, { status: newStatus });
        console.log("✅ Task status updated in database");
      } catch (error) {
        console.error("❌ Failed to update status in database:", error);
      }
    }
  };

  // Retry saving all local-only tasks
  const retryUnsavedTasks = async () => {
    setSaveStatus("Retrying unsaved tasks...");
    let saved = 0;

    for (const task of tasks.filter((t) => t.localOnly)) {
      const success = await saveTaskToDatabase(task);
      if (success) saved++;
    }

    setSaveStatus(`✅ Saved ${saved} tasks to database`);
    setTimeout(() => setSaveStatus(""), 3000);
  };

  // Delete task
  const deleteTask = (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    console.log("🗑️ Deleting task:", taskId);

    // Remove from local state
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    // Remove from local storage
    const localKey = `tasks_${caseId}`;
    const localTasks = JSON.parse(localStorage.getItem(localKey) || "[]");
    const filteredTasks = localTasks.filter((t: Task) => t.id !== taskId);
    localStorage.setItem(localKey, JSON.stringify(filteredTasks));

    // TODO: Delete from database if not local-only
  };

  useEffect(() => {
    if (caseId) {
      loadTasks();
    }
  }, [caseId]);

  const pendingTasks = tasks.filter((t) => t.status === "pending");
  const inProgressTasks = tasks.filter((t) => t.status === "in-progress");
  const completedTasks = tasks.filter((t) => t.status === "completed");
  const localOnlyCount = tasks.filter((t) => t.localOnly).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Task Manager {caseName && `- ${caseName}`}
            </span>
            <div className="flex items-center gap-2">
              {saveStatus && (
                <span className="text-sm text-muted-foreground">
                  {saveStatus}
                </span>
              )}
              <Button variant="outline" onClick={loadTasks} disabled={loading}>
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>
              {localOnlyCount > 0 && (
                <Button variant="outline" onClick={retryUnsavedTasks}>
                  <Save className="h-4 w-4 mr-2" />
                  Retry Save ({localOnlyCount})
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {pendingTasks.length}
              </div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {inProgressTasks.length}
              </div>
              <div className="text-sm text-muted-foreground">In Progress</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {completedTasks.length}
              </div>
              <div className="text-sm text-muted-foreground">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {localOnlyCount}
              </div>
              <div className="text-sm text-muted-foreground">Unsaved</div>
            </div>
          </div>

          {/* Add new task form */}
          <div className="border rounded-lg p-4 space-y-4">
            <h3 className="font-medium">Add New Task</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="Task title"
                value={newTask.title}
                onChange={(e) =>
                  setNewTask((prev) => ({ ...prev, title: e.target.value }))
                }
              />
              <select
                value={newTask.assignedTo}
                onChange={(e) =>
                  setNewTask((prev) => ({
                    ...prev,
                    assignedTo: e.target.value,
                  }))
                }
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {TEAM_MEMBERS.map((member) => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select
                value={newTask.priority}
                onChange={(e) =>
                  setNewTask((prev) => ({
                    ...prev,
                    priority: e.target.value as any,
                  }))
                }
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </select>
              <Input
                type="date"
                value={newTask.dueDate}
                onChange={(e) =>
                  setNewTask((prev) => ({ ...prev, dueDate: e.target.value }))
                }
              />
            </div>
            <Textarea
              placeholder="Task description (optional)"
              value={newTask.description}
              onChange={(e) =>
                setNewTask((prev) => ({ ...prev, description: e.target.value }))
              }
              rows={2}
            />
            <Button onClick={addTask} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Task Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              <span>Pending ({pendingTasks.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={updateTaskStatus}
                onDelete={deleteTask}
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
              <span>In Progress ({inProgressTasks.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {inProgressTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={updateTaskStatus}
                onDelete={deleteTask}
              />
            ))}
            {inProgressTasks.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No tasks in progress</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Completed Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              <span>Completed ({completedTasks.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {completedTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={updateTaskStatus}
                onDelete={deleteTask}
              />
            ))}
            {completedTasks.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Check className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No completed tasks</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Individual Task Card Component
function TaskCard({
  task,
  onStatusChange,
  onDelete,
}: {
  task: Task;
  onStatusChange: (id: string, status: Task["status"]) => void;
  onDelete: (id: string) => void;
}) {
  const priorityColor =
    PRIORITIES.find((p) => p.value === task.priority)?.color || "bg-gray-100";

  return (
    <div
      className={`p-3 border rounded-lg ${task.localOnly ? "border-red-200 bg-red-50" : "border-gray-200 bg-white"}`}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-sm">{task.title}</h4>
        <div className="flex items-center gap-1">
          {task.localOnly && (
            <Badge
              variant="outline"
              className="text-xs text-red-600 border-red-300"
            >
              Unsaved
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={() => onDelete(task.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-gray-600 mb-2">{task.description}</p>
      )}

      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{task.assignedTo}</span>
        <Badge className={priorityColor}>{task.priority}</Badge>
      </div>

      {task.dueDate && (
        <div className="text-xs text-gray-500 mt-1">
          Due: {new Date(task.dueDate).toLocaleDateString()}
        </div>
      )}

      <div className="flex gap-1 mt-2">
        <Button
          size="sm"
          variant={task.status === "pending" ? "default" : "outline"}
          className="flex-1 text-xs h-6"
          onClick={() => onStatusChange(task.id, "pending")}
        >
          Pending
        </Button>
        <Button
          size="sm"
          variant={task.status === "in-progress" ? "default" : "outline"}
          className="flex-1 text-xs h-6"
          onClick={() => onStatusChange(task.id, "in-progress")}
        >
          In Progress
        </Button>
        <Button
          size="sm"
          variant={task.status === "completed" ? "default" : "outline"}
          className="flex-1 text-xs h-6"
          onClick={() => onStatusChange(task.id, "completed")}
        >
          Done
        </Button>
      </div>
    </div>
  );
}
