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
  localOnly?: boolean;
  lastSaved?: string;
}

interface PersistentTaskManagerProps {
  caseId: string;
  caseName?: string;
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
const PRIORITIES = [
  { value: "low", label: "Low", color: "bg-green-100 text-green-800" },
  { value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-800" },
  { value: "high", label: "High", color: "bg-orange-100 text-orange-800" },
  { value: "urgent", label: "Urgent", color: "bg-red-100 text-red-800" },
];

export function PersistentTaskManager({
  caseId,
  caseName,
}: PersistentTaskManagerProps) {
  const { currentStore } = useStoreOrFallback();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium" as const,
    assignedTo: "Claire",
    dueDate: "",
  });
  const [saveStatus, setSaveStatus] = useState<string>("");
  const [debugInfo, setDebugInfo] = useState<string>("");

  const STORAGE_KEY = `persistent_tasks_${caseId}`;

  // Enhanced local storage with version tracking
  const saveToLocalStorage = (tasksToSave: Task[]) => {
    try {
      const storageData = {
        tasks: tasksToSave,
        lastUpdated: new Date().toISOString(),
        caseId: caseId,
        version: Date.now(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storageData));
      console.log(
        `💾 SAVED ${tasksToSave.length} tasks to localStorage for case ${caseId}`,
      );
      return true;
    } catch (error) {
      console.error("❌ Failed to save to localStorage:", error);
      return false;
    }
  };

  const loadFromLocalStorage = (): Task[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];

      const storageData = JSON.parse(stored);
      const tasks = storageData.tasks || [];
      console.log(
        `💾 LOADED ${tasks.length} tasks from localStorage for case ${caseId}`,
      );
      return tasks;
    } catch (error) {
      console.error("❌ Failed to load from localStorage:", error);
      return [];
    }
  };

  // Load tasks from both database and localStorage
  const loadTasks = async () => {
    console.log(`🔄 LOADING TASKS for case: ${caseId}`);
    setLoading(true);
    setSaveStatus("Loading tasks...");

    try {
      // Load from localStorage immediately (fast)
      const localTasks = loadFromLocalStorage();
      if (localTasks.length > 0) {
        setTasks(localTasks);
        setDebugInfo(`Loaded ${localTasks.length} tasks from local storage`);
      }

      // Load from database (slower, authoritative)
      const allDbTasks = await currentStore.getTasks();
      const dbTasks = allDbTasks.filter((task) => task.caseId === caseId);

      console.log(
        `📋 Database returned ${allDbTasks.length} total tasks, ${dbTasks.length} for this case`,
      );
      console.log(
        "📋 Case tasks from DB:",
        dbTasks.map((t) => ({ id: t.id, title: t.title, caseId: t.caseId })),
      );

      // If we have database tasks, use those as the source of truth
      if (dbTasks.length > 0) {
        const tasksWithMeta = dbTasks.map((task) => ({
          ...task,
          localOnly: false,
          lastSaved: new Date().toISOString(),
        }));

        setTasks(tasksWithMeta);
        saveToLocalStorage(tasksWithMeta);
        setDebugInfo(
          `Loaded ${dbTasks.length} tasks from database, saved to local storage`,
        );
      } else if (localTasks.length === 0) {
        setTasks([]);
        setDebugInfo("No tasks found in database or local storage");
      }

      setSaveStatus("Tasks loaded successfully");
    } catch (error) {
      console.error("❌ Error loading tasks:", error);
      setSaveStatus(
        `Error loading tasks: ${error instanceof Error ? error.message : String(error)}`,
      );

      // Fallback to localStorage
      const localTasks = loadFromLocalStorage();
      setTasks(localTasks);
      setDebugInfo(`Database failed, using ${localTasks.length} local tasks`);
    } finally {
      setLoading(false);
      setTimeout(() => setSaveStatus(""), 3000);
    }
  };

  // Save individual task to database
  const saveTaskToDatabase = async (task: Task): Promise<boolean> => {
    try {
      console.log(`💾 SAVING TASK to database: ${task.title}`);
      setSaveStatus(`Saving "${task.title}"...`);

      const taskData = {
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        assignedTo: task.assignedTo,
        caseId: caseId, // Ensure caseId is always set
        dueDate: task.dueDate,
        billable: false,
      };

      console.log("💾 Task data being sent to DB:", taskData);

      const savedTask = await currentStore.addTask(taskData);

      if (savedTask && savedTask.id) {
        console.log(`✅ TASK SAVED to database with ID: ${savedTask.id}`);

        // Update the task in our local state with the database version
        const updatedTask = {
          ...savedTask,
          localOnly: false,
          lastSaved: new Date().toISOString(),
        };

        setTasks((prevTasks) => {
          const newTasks = prevTasks.map((t) =>
            t.id === task.id ? updatedTask : t,
          );
          saveToLocalStorage(newTasks);
          return newTasks;
        });

        setSaveStatus(`✅ "${task.title}" saved to database`);
        setDebugInfo(`Task ${savedTask.id} saved to database successfully`);
        return true;
      } else {
        throw new Error("No task returned from database");
      }
    } catch (error) {
      console.error(`❌ FAILED to save task "${task.title}":`, error);
      setSaveStatus(
        `❌ Failed to save "${task.title}": ${error instanceof Error ? error.message : String(error)}`,
      );
      setDebugInfo(
        `Save failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      return false;
    }
  };

  // Add new task with guaranteed persistence
  const addTask = async () => {
    if (!newTask.title.trim()) {
      alert("Task title is required");
      return;
    }

    const task: Task = {
      id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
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

    console.log(`➕ ADDING NEW TASK: ${task.title} for case ${caseId}`);

    // 1. Add to local state immediately (instant UI update)
    setTasks((prevTasks) => {
      const newTasks = [...prevTasks, task];
      saveToLocalStorage(newTasks); // 2. Save to localStorage immediately (backup)
      return newTasks;
    });

    // 3. Clear form
    setNewTask({
      title: "",
      description: "",
      priority: "medium",
      assignedTo: "Claire",
      dueDate: "",
    });

    // 4. Save to database in background
    await saveTaskToDatabase(task);

    // 5. Verify persistence by reloading
    setTimeout(() => {
      console.log("🔍 VERIFYING task persistence...");
      loadTasks();
    }, 1000);
  };

  // Update task status with immediate persistence
  const updateTaskStatus = async (
    taskId: string,
    newStatus: Task["status"],
  ) => {
    console.log(`🔄 UPDATING TASK STATUS: ${taskId} -> ${newStatus}`);

    setTasks((prevTasks) => {
      const updatedTasks = prevTasks.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task,
      );
      saveToLocalStorage(updatedTasks);
      return updatedTasks;
    });

    // Try to update in database if not local-only
    const task = tasks.find((t) => t.id === taskId);
    if (task && !task.localOnly) {
      try {
        await currentStore.updateTask(taskId, { status: newStatus });
        console.log(`✅ Task status updated in database`);
      } catch (error) {
        console.error(`❌ Failed to update status in database:`, error);
      }
    }
  };

  // Delete task
  const deleteTask = (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    console.log(`🗑️ DELETING TASK: ${taskId}`);

    setTasks((prevTasks) => {
      const filteredTasks = prevTasks.filter((t) => t.id !== taskId);
      saveToLocalStorage(filteredTasks);
      return filteredTasks;
    });

    // TODO: Delete from database if not local-only
  };

  // Force save all unsaved tasks
  const saveAllUnsavedTasks = async () => {
    const unsavedTasks = tasks.filter((t) => t.localOnly);
    if (unsavedTasks.length === 0) {
      setSaveStatus("No unsaved tasks to save");
      setTimeout(() => setSaveStatus(""), 2000);
      return;
    }

    setSaveStatus(`Saving ${unsavedTasks.length} unsaved tasks...`);
    let saved = 0;

    for (const task of unsavedTasks) {
      const success = await saveTaskToDatabase(task);
      if (success) saved++;
    }

    setSaveStatus(`✅ Saved ${saved}/${unsavedTasks.length} tasks to database`);
    setTimeout(() => setSaveStatus(""), 3000);

    // Reload to verify
    setTimeout(() => loadTasks(), 1000);
  };

  // Load tasks when component mounts or caseId changes
  useEffect(() => {
    if (caseId) {
      console.log(`🎯 PERSISTENT TASK MANAGER mounted for case: ${caseId}`);
      loadTasks();
    }
  }, [caseId]);

  // Auto-save unsaved tasks every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const unsavedTasks = tasks.filter((t) => t.localOnly);
      if (unsavedTasks.length > 0) {
        console.log(`🔄 Auto-saving ${unsavedTasks.length} unsaved tasks...`);
        saveAllUnsavedTasks();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [tasks]);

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
              Persistent Task Manager {caseName && `- ${caseName}`}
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
              {unsavedCount > 0 && (
                <Button variant="outline" onClick={saveAllUnsavedTasks}>
                  <Save className="h-4 w-4 mr-2" />
                  Save All ({unsavedCount})
                </Button>
              )}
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

          {/* Add new task form */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 space-y-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Plus className="h-4 w-4 text-blue-600" />
                </div>
                Create New Task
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
                  <select
                    value={newTask.assignedTo}
                    onChange={(e) =>
                      setNewTask((prev) => ({
                        ...prev,
                        assignedTo: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                  >
                    {TEAM_MEMBERS.map((member) => (
                      <option key={member} value={member}>
                        {member}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority Level
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) =>
                      setNewTask((prev) => ({
                        ...prev,
                        priority: e.target.value as any,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                  >
                    {PRIORITIES.map((priority) => (
                      <option key={priority.value} value={priority.value}>
                        {priority.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Due Date (Optional)
                </label>
                <Input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) =>
                    setNewTask((prev) => ({ ...prev, dueDate: e.target.value }))
                  }
                  className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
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
                  Create Task
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    setNewTask({
                      title: "",
                      description: "",
                      priority: "medium",
                      assignedTo: "Claire",
                      dueDate: "",
                    })
                  }
                  className="px-4 border-gray-300 text-gray-600 hover:bg-gray-50"
                >
                  Clear
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Task Lists */}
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
              <span className="flex items-center gap-2">
                <User className="h-4 w-4" />
                In Progress ({inProgressTasks.length})
              </span>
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
              <span className="flex items-center gap-2">
                <Check className="h-4 w-4" />
                Completed ({completedTasks.length})
              </span>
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
      className={`p-3 border rounded-lg transition-all ${
        task.localOnly
          ? "border-orange-200 bg-orange-50 shadow-sm"
          : "border-gray-200 bg-white hover:shadow-md"
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-sm flex-1 pr-2">{task.title}</h4>
        <div className="flex items-center gap-1">
          {task.localOnly && (
            <Badge
              variant="outline"
              className="text-xs text-orange-600 border-orange-300"
            >
              <HardDrive className="h-3 w-3 mr-1" />
              Local
            </Badge>
          )}
          {!task.localOnly && (
            <Badge
              variant="outline"
              className="text-xs text-green-600 border-green-300"
            >
              <Database className="h-3 w-3 mr-1" />
              Saved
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

      <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
        <span>{task.assignedTo}</span>
        <Badge className={priorityColor}>{task.priority}</Badge>
      </div>

      {task.dueDate && (
        <div className="text-xs text-gray-500 mb-2">
          Due: {new Date(task.dueDate).toLocaleDateString()}
        </div>
      )}

      <div className="flex gap-1">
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
          Progress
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
