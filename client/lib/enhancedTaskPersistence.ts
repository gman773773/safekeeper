import { useStoreOrFallback } from "./storeContext";

// Enhanced Task Interface that matches both components
export interface EnhancedTask {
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
  tags?: string[];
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

// Enhanced Task Persistence Service
export class EnhancedTaskPersistence {
  private currentStore: any;
  private saveQueue: Map<string, EnhancedTask> = new Map();
  private saveInProgress: Set<string> = new Set();
  private saveCallbacks: Map<
    string,
    (success: boolean, error?: string) => void
  > = new Map();
  private autoSaveInterval: NodeJS.Timeout | null = null;

  constructor(storeContext: any) {
    this.currentStore = storeContext?.currentStore;
    this.startAutoSave();
  }

  // Start auto-save interval
  private startAutoSave() {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
    }

    this.autoSaveInterval = setInterval(() => {
      this.processQueue();
    }, 5000); // Auto-save every 5 seconds
  }

  // Stop auto-save interval
  public stopAutoSave() {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
      this.autoSaveInterval = null;
    }
  }

  // Enhanced task save with local storage backup
  public async saveTask(
    task: EnhancedTask,
    callback?: (success: boolean, error?: string) => void,
  ): Promise<boolean> {
    console.log(`🔄 Enhanced task save requested for: ${task.title}`);

    // Immediately save to local storage as backup
    this.saveToLocalStorage(task);

    // Add to save queue
    this.saveQueue.set(task.id, task);
    if (callback) {
      this.saveCallbacks.set(task.id, callback);
    }

    // If not currently saving this task, process immediately
    if (!this.saveInProgress.has(task.id)) {
      return this.saveTaskToDatabase(task);
    }

    return true; // Queued for saving
  }

  // Enhanced task update with field-level precision
  public async updateTaskField(
    taskId: string,
    field: keyof EnhancedTask,
    value: any,
    callback?: (success: boolean, error?: string) => void,
  ): Promise<boolean> {
    console.log(`🔄 Enhanced task field update: ${taskId}.${field} = ${value}`);

    try {
      if (!this.currentStore) {
        console.warn("No store available for task update");
        return false;
      }

      // Build minimal update object for database
      const updates: any = { [field]: value };

      // Map camelCase to what the database expects
      const dbUpdate: any = {};
      if (field === "assignedTo") dbUpdate.assignedTo = value;
      else if (field === "dueDate") dbUpdate.dueDate = value;
      else if (field === "estimatedHours") dbUpdate.estimatedHours = value;
      else if (field === "actualHours") dbUpdate.actualHours = value;
      else dbUpdate[field] = value;

      // Save to database
      const result = await this.currentStore.updateTask(taskId, dbUpdate);

      if (result) {
        console.log(`✅ Enhanced task field updated successfully: ${field}`);
        if (callback) callback(true);
        return true;
      } else {
        console.error(`❌ Failed to update task field: ${field}`);
        if (callback) callback(false, "Database update failed");
        return false;
      }
    } catch (error) {
      console.error(`❌ Exception updating task field ${field}:`, error);
      if (callback)
        callback(false, error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  // Enhanced task creation with immediate feedback
  public async createTask(
    taskData: Partial<EnhancedTask>,
  ): Promise<EnhancedTask | null> {
    console.log(`➕ Enhanced task creation requested: ${taskData.title}`);

    const enhancedTask: EnhancedTask = {
      id: `enhanced_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: taskData.title || "Untitled Task",
      description: taskData.description || "",
      status: taskData.status || "pending",
      priority: taskData.priority || "medium",
      assignedTo: taskData.assignedTo || "Claire",
      caseId: taskData.caseId,
      caseName: taskData.caseName,
      clientName: taskData.clientName,
      dueDate: taskData.dueDate,
      createdDate: new Date().toISOString(),
      estimatedHours: taskData.estimatedHours,
      actualHours: taskData.actualHours || 0,
      billable: taskData.billable || false,
      hourlyRate: taskData.hourlyRate || 250,
      category: taskData.category || "client-relations",
      tags: taskData.tags || [],
      dependencies: taskData.dependencies || [],
      subtasks: taskData.subtasks || [],
      comments: taskData.comments || [],
      attachments: taskData.attachments || [],
      localOnly: true,
      lastSaved: new Date().toISOString(),
    };

    // Save to local storage immediately
    this.saveToLocalStorage(enhancedTask);

    // Save to database
    const success = await this.saveTaskToDatabase(enhancedTask);

    if (success) {
      enhancedTask.localOnly = false;
    }

    return enhancedTask;
  }

  // Process the save queue
  private async processQueue() {
    if (this.saveQueue.size === 0) {
      return;
    }

    console.log(
      `🔄 Processing enhanced task save queue: ${this.saveQueue.size} items`,
    );

    const tasks = Array.from(this.saveQueue.values());
    this.saveQueue.clear();

    for (const task of tasks) {
      if (!this.saveInProgress.has(task.id)) {
        await this.saveTaskToDatabase(task);
      }
    }
  }

  // Save task to database
  private async saveTaskToDatabase(task: EnhancedTask): Promise<boolean> {
    if (!this.currentStore) {
      console.warn(`No store available for enhanced task save: ${task.title}`);
      return false;
    }

    if (this.saveInProgress.has(task.id)) {
      console.log(`Enhanced task ${task.id} already being saved`);
      return true;
    }

    this.saveInProgress.add(task.id);
    const callback = this.saveCallbacks.get(task.id);

    try {
      console.log(`💾 Saving enhanced task to database: ${task.title}`);

      // Prepare data for database (map to expected format)
      const taskData = {
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        assignedTo: task.assignedTo,
        caseId: task.caseId,
        dueDate: task.dueDate,
        estimatedHours: task.estimatedHours,
        actualHours: task.actualHours,
        billable: task.billable || false,
      };

      let result;
      if (task.localOnly) {
        // Create new task
        result = await this.currentStore.addTask(taskData);
      } else {
        // Update existing task
        result = await this.currentStore.updateTask(task.id, taskData);
      }

      if (result) {
        console.log(
          `✅ Enhanced task saved to database successfully: ${task.title}`,
        );

        // Update local storage with database ID if it's a new task
        if (task.localOnly && result.id) {
          task.id = result.id;
          task.localOnly = false;
          task.lastSaved = new Date().toISOString();
          this.saveToLocalStorage(task);
        }

        if (callback) callback(true);
        return true;
      } else {
        throw new Error("Database save returned null");
      }
    } catch (error) {
      console.error(
        `❌ Failed to save enhanced task to database: ${task.title}`,
        error,
      );
      if (callback)
        callback(false, error instanceof Error ? error.message : String(error));
      return false;
    } finally {
      this.saveInProgress.delete(task.id);
      this.saveCallbacks.delete(task.id);
    }
  }

  // Load tasks with enhanced format conversion
  public async loadTasks(caseId?: string): Promise<EnhancedTask[]> {
    console.log(
      `🔄 Loading enhanced tasks${caseId ? ` for case ${caseId}` : ""}`,
    );

    try {
      // Load from local storage first (fast)
      const localTasks = this.loadFromLocalStorage(caseId);

      // Load from database (authoritative)
      if (this.currentStore) {
        const dbTasks = caseId
          ? await this.currentStore.getTasksForCase(caseId)
          : await this.currentStore.getTasks();

        // Convert database tasks to enhanced format
        const enhancedDbTasks: EnhancedTask[] = dbTasks.map((task) => ({
          id: task.id,
          title: task.title,
          description: task.description,
          status: task.status || "pending",
          priority: task.priority || "medium",
          assignedTo: task.assignedTo || "Claire H. Kim",
          caseId: task.caseId,
          caseName: task.caseName,
          clientName: task.clientName,
          dueDate: task.dueDate,
          createdDate: task.createdDate,
          estimatedHours: task.estimatedHours,
          actualHours: task.actualHours,
          billable: task.billable,
          hourlyRate: task.hourlyRate || 250,
          category: task.category || "client-relations",
          tags: task.tags || [],
          dependencies: task.dependencies || [],
          subtasks: task.subtasks || [],
          comments: task.comments || [],
          attachments: task.attachments || [],
          localOnly: false,
          lastSaved: new Date().toISOString(),
        }));

        console.log(
          `✅ Loaded ${enhancedDbTasks.length} enhanced tasks from database`,
        );

        // Save to local storage for faster future access
        enhancedDbTasks.forEach((task) => this.saveToLocalStorage(task));

        return enhancedDbTasks;
      }

      console.log(
        `📱 Using ${localTasks.length} enhanced tasks from local storage (no database)`,
      );
      return localTasks;
    } catch (error) {
      console.error("❌ Error loading enhanced tasks:", error);
      return this.loadFromLocalStorage(caseId);
    }
  }

  // Local storage operations
  private saveToLocalStorage(task: EnhancedTask) {
    try {
      const key = `enhanced_task_${task.id}`;
      const data = {
        ...task,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(key, JSON.stringify(data));
      console.log(`💾 Enhanced task saved to localStorage: ${task.title}`);
    } catch (error) {
      console.error("❌ Failed to save enhanced task to localStorage:", error);
    }
  }

  private loadFromLocalStorage(caseId?: string): EnhancedTask[] {
    try {
      const tasks: EnhancedTask[] = [];

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("enhanced_task_")) {
          const data = localStorage.getItem(key);
          if (data) {
            const task = JSON.parse(data);
            if (!caseId || task.caseId === caseId) {
              tasks.push(task);
            }
          }
        }
      }

      console.log(`📱 Loaded ${tasks.length} enhanced tasks from localStorage`);
      return tasks.sort(
        (a, b) =>
          new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime(),
      );
    } catch (error) {
      console.error(
        "❌ Failed to load enhanced tasks from localStorage:",
        error,
      );
      return [];
    }
  }

  // Delete task
  public async deleteTask(taskId: string): Promise<boolean> {
    console.log(`🗑️ Deleting enhanced task: ${taskId}`);

    try {
      // Remove from local storage
      localStorage.removeItem(`enhanced_task_${taskId}`);

      // Remove from database if it exists
      if (this.currentStore) {
        // Note: We'd need a deleteTask method in the store
        // For now, we'll just mark it as deleted in status
        await this.currentStore.updateTask(taskId, { status: "cancelled" });
      }

      console.log(`✅ Enhanced task deleted successfully: ${taskId}`);
      return true;
    } catch (error) {
      console.error(`❌ Failed to delete enhanced task: ${taskId}`, error);
      return false;
    }
  }

  // Cleanup method
  public cleanup() {
    this.stopAutoSave();
    this.saveQueue.clear();
    this.saveInProgress.clear();
    this.saveCallbacks.clear();
  }
}

// Hook for using enhanced task persistence
export function useEnhancedTaskPersistence() {
  const storeContext = useStoreOrFallback();

  // Create a single instance that will be reused
  // const persistence = React.useMemo(() => {
  //   return new EnhancedTaskPersistence(storeContext);
  // }, [storeContext]);

  // // Cleanup on unmount
  // React.useEffect(() => {
  //   return () => {
  //     persistence.cleanup();
  //   };
  // }, [persistence]);

  // return persistence;

  // Simplified version without React hooks for now
  return new EnhancedTaskPersistence(storeContext);
}

// Utility function to check if a task needs saving
export function taskNeedsSaving(task: EnhancedTask): boolean {
  return (
    task.localOnly ||
    !task.lastSaved ||
    Date.now() - new Date(task.lastSaved).getTime() > 60000
  ); // 1 minute old
}

// Utility function to get save status display
export function getSaveStatusDisplay(task: EnhancedTask): {
  text: string;
  color: string;
  icon: string;
} {
  if (task.localOnly) {
    return {
      text: "Local Only",
      color: "text-orange-600 bg-orange-100",
      icon: "HardDrive",
    };
  }

  if (task.lastSaved) {
    const minutesAgo = Math.floor(
      (Date.now() - new Date(task.lastSaved).getTime()) / 60000,
    );
    if (minutesAgo < 1) {
      return {
        text: "Just Saved",
        color: "text-green-600 bg-green-100",
        icon: "CheckCircle",
      };
    } else if (minutesAgo < 60) {
      return {
        text: `Saved ${minutesAgo}m ago`,
        color: "text-blue-600 bg-blue-100",
        icon: "Database",
      };
    } else {
      return {
        text: `Saved ${Math.floor(minutesAgo / 60)}h ago`,
        color: "text-gray-600 bg-gray-100",
        icon: "Clock",
      };
    }
  }

  return {
    text: "Not Saved",
    color: "text-red-600 bg-red-100",
    icon: "AlertCircle",
  };
}
