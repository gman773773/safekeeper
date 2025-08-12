import React, { useState, useEffect } from "react";
import {
  Plus,
  Save,
  Clock,
  User,
  RefreshCw,
  Trash2,
  Database,
  HardDrive,
  CheckCircle2,
  PlayCircle,
  Edit,
  X,
  Check,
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
}

interface WorkingTaskManagerProps {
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

export function WorkingTaskManager({
  caseId,
  caseName,
}: WorkingTaskManagerProps) {
  const { currentStore } = useStoreOrFallback();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string>("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, any>>({});

  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium" as const,
    assignedTo: "Claire",
    dueDate: "",
  });

  const STORAGE_KEY = `working_tasks_${caseId}`;

  // Save to localStorage
  const saveToLocalStorage = (tasksToSave: Task[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasksToSave));
      return true;
    } catch (error) {
      console.error("Failed to save to localStorage:", error);
      return false;
    }
  };

  // Load from localStorage
  const loadFromLocalStorage = (): Task[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error("Failed to load from localStorage:", error);
      return [];
    }
  };

  // Load tasks
  const loadTasks = async () => {
    setLoading(true);
    setSaveStatus("Loading tasks...");

    try {
      // Load from localStorage first
      const localTasks = loadFromLocalStorage();
      if (localTasks.length > 0) {
        setTasks(localTasks);
      }

      // Load from database if available
      if (currentStore) {
        const allTasks = await currentStore.getTasks();
        const caseTasks = allTasks.filter((task) => task.caseId === caseId);

        if (caseTasks.length > 0) {
          const formattedTasks: Task[] = caseTasks.map((task) => ({
            id: task.id,
            title: task.title,
            description: task.description,
            status: task.status || "pending",
            priority: task.priority || "medium",
            assignedTo: task.assignedTo || "Claire",
            caseId: task.caseId,
            dueDate: task.dueDate,
            createdDate: task.createdDate,
            localOnly: false,
          }));

          setTasks(formattedTasks);
          saveToLocalStorage(formattedTasks);
        }
      }

      setSaveStatus("Tasks loaded successfully");
    } catch (error) {
      console.error("Error loading tasks:", error);
      setSaveStatus("Error loading tasks");

      // Fallback to localStorage
      const localTasks = loadFromLocalStorage();
      setTasks(localTasks);
    } finally {
      setLoading(false);
      setTimeout(() => setSaveStatus(""), 3000);
    }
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
    });

    setShowCreateForm(false);
    setSaveStatus("Task created");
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
          billable: false,
        };

        const savedTask = await currentStore.addTask(taskData);
        if (savedTask && savedTask.id) {
          // Update task with database ID
          setTasks((prev) =>
            prev.map((t) =>
              t.id === task.id
                ? { ...t, id: savedTask.id, localOnly: false }
                : t,
            ),
          );
        }
      }
    } catch (error) {
      console.error("Failed to save task to database:", error);
    }
  };

  // Update task status
  const updateTaskStatus = (taskId: string, newStatus: Task["status"]) => {
    setTasks((prevTasks) => {
      const updatedTasks = prevTasks.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task,
      );
      saveToLocalStorage(updatedTasks);
      return updatedTasks;
    });

    setSaveStatus("Task updated");
    setTimeout(() => setSaveStatus(""), 2000);
  };

  // Start editing a task
  const startEditing = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      setEditingTaskId(taskId);
      setEditValues({
        title: task.title,
        description: task.description || "",
        assignedTo: task.assignedTo,
        priority: task.priority,
        dueDate: task.dueDate || "",
      });
    }
  };

  // Save task edits
  const saveTaskEdits = async () => {
    if (!editingTaskId) return;

    const updatedTask = tasks.find((t) => t.id === editingTaskId);
    if (!updatedTask) return;

    const updates = {
      title: editValues.title,
      description: editValues.description,
      assignedTo: editValues.assignedTo,
      priority: editValues.priority,
      dueDate: editValues.dueDate,
    };

    setTasks((prevTasks) => {
      const updatedTasks = prevTasks.map((task) =>
        task.id === editingTaskId ? { ...task, ...updates } : task,
      );
      saveToLocalStorage(updatedTasks);
      return updatedTasks;
    });

    // Try to save to database
    try {
      if (currentStore && !updatedTask.localOnly) {
        await currentStore.updateTask(editingTaskId, updates);
      }
    } catch (error) {
      console.error("Failed to save task edits to database:", error);
    }

    setEditingTaskId(null);
    setEditValues({});
    setSaveStatus("Task updated");
    setTimeout(() => setSaveStatus(""), 2000);
  };

  // Cancel task edits
  const cancelTaskEdits = () => {
    setEditingTaskId(null);
    setEditValues({});
  };

  // Delete task
  const deleteTask = (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    setTasks((prevTasks) => {
      const filteredTasks = prevTasks.filter((t) => t.id !== taskId);
      saveToLocalStorage(filteredTasks);
      return filteredTasks;
    });

    setSaveStatus("Task deleted");
    setTimeout(() => setSaveStatus(""), 2000);
  };

  // Load tasks when component mounts
  useEffect(() => {
    if (caseId) {
      loadTasks();
    }
  }, [caseId]);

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
              Working Task Manager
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

          {/* Create task form */}
          {showCreateForm && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 space-y-4 shadow-sm mb-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Plus className="h-4 w-4 text-blue-600" />
                Create New Task
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Task Title *
                  </label>
                  <Input
                    placeholder="Enter task title..."
                    value={newTask.title}
                    onChange={(e) =>
                      setNewTask((prev) => ({ ...prev, title: e.target.value }))
                    }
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
                      Priority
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
                      setNewTask((prev) => ({
                        ...prev,
                        dueDate: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (Optional)
                  </label>
                  <Textarea
                    placeholder="Add task details..."
                    value={newTask.description}
                    onChange={(e) =>
                      setNewTask((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    rows={3}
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
          <CardContent className="space-y-3 max-h-[400px] overflow-y-auto">
            {pendingTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={updateTaskStatus}
                onDelete={deleteTask}
                isEditing={editingTaskId === task.id}
                onStartEditing={() => startEditing(task.id)}
                onSaveEdits={saveTaskEdits}
                onCancelEdits={cancelTaskEdits}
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
          <CardContent className="space-y-3 max-h-[400px] overflow-y-auto">
            {inProgressTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={updateTaskStatus}
                onDelete={deleteTask}
                isEditing={editingTaskId === task.id}
                onStartEditing={() => startEditing(task.id)}
                onSaveEdits={saveTaskEdits}
                onCancelEdits={cancelTaskEdits}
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
          <CardContent className="space-y-3 max-h-[400px] overflow-y-auto">
            {completedTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={updateTaskStatus}
                onDelete={deleteTask}
                isEditing={editingTaskId === task.id}
                onStartEditing={() => startEditing(task.id)}
                onSaveEdits={saveTaskEdits}
                onCancelEdits={cancelTaskEdits}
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

// Task Card Component with Inline Editing
function TaskCard({
  task,
  onStatusChange,
  onDelete,
  isEditing,
  onStartEditing,
  onSaveEdits,
  onCancelEdits,
  editValues,
  setEditValues,
}: {
  task: Task;
  onStatusChange: (id: string, status: Task["status"]) => void;
  onDelete: (id: string) => void;
  isEditing: boolean;
  onStartEditing: () => void;
  onSaveEdits: () => void;
  onCancelEdits: () => void;
  editValues: Record<string, any>;
  setEditValues: (values: Record<string, any>) => void;
}) {
  const priorityConfig = PRIORITIES.find((p) => p.value === task.priority);

  return (
    <div
      className={`p-3 border rounded-lg transition-all hover:shadow-md ${
        task.localOnly
          ? "border-orange-200 bg-orange-50 shadow-sm"
          : "border-gray-200 bg-white"
      } ${isEditing ? "ring-2 ring-blue-300 bg-blue-50" : ""}`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-2">
                <Input
                  value={editValues.title || ""}
                  onChange={(e) =>
                    setEditValues({ ...editValues, title: e.target.value })
                  }
                  className="font-medium text-sm"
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
                      <option key={member} value={member}>
                        {member}
                      </option>
                    ))}
                  </select>
                  <select
                    value={editValues.priority || task.priority}
                    onChange={(e) =>
                      setEditValues({ ...editValues, priority: e.target.value })
                    }
                    className="text-xs px-2 py-1 border border-gray-300 rounded"
                  >
                    {PRIORITIES.map((priority) => (
                      <option key={priority.value} value={priority.value}>
                        {priority.label}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  type="date"
                  value={editValues.dueDate || ""}
                  onChange={(e) =>
                    setEditValues({ ...editValues, dueDate: e.target.value })
                  }
                  className="text-xs"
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
              <div
                onClick={onStartEditing}
                className="cursor-pointer space-y-2"
              >
                <h4 className="font-medium text-sm text-gray-900 line-clamp-2 hover:bg-gray-50 p-1 rounded">
                  {task.title}
                </h4>
                {task.description && (
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2 hover:bg-gray-50 p-1 rounded">
                    {task.description}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  {priorityConfig && (
                    <Badge className={`text-xs ${priorityConfig.color}`}>
                      {priorityConfig.label}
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
            )}
          </div>

          <div className="flex items-center gap-1">
            {!isEditing && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={onStartEditing}
                title="Edit task"
              >
                <Edit className="h-3 w-3" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 text-red-600"
              onClick={() => onDelete(task.id)}
              title="Delete task"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {!isEditing && (
          <>
            <div className="text-xs text-gray-500">
              <div>Assigned to: {task.assignedTo}</div>
              {task.dueDate && (
                <div>Due: {new Date(task.dueDate).toLocaleDateString()}</div>
              )}
            </div>

            <div className="flex gap-1">
              <Button
                size="sm"
                variant={task.status === "pending" ? "default" : "outline"}
                className="flex-1 text-xs h-6"
                onClick={() => onStatusChange(task.id, "pending")}
              >
                To Do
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
          </>
        )}
      </div>
    </div>
  );
}
