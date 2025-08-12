import React from "react";
import { supabase } from "./supabase";
import { RealtimeChannel } from "@supabase/supabase-js";

export interface UserPresence {
  user_id: string;
  user_name: string;
  user_email: string;
  user_avatar?: string;
  status: "online" | "away" | "busy";
  current_page: string;
  current_task?: string;
  cursor_position?: { x: number; y: number };
  last_seen: string;
  color: string;
}

export interface EditingIndicator {
  user_id: string;
  task_id: string;
  field: string;
  timestamp: string;
}

export interface CollaborationEvent {
  type:
    | "task_update"
    | "case_update"
    | "user_presence"
    | "editing_start"
    | "editing_end";
  user_id: string;
  user_name: string;
  data: any;
  timestamp: string;
}

class CollaborationService {
  private presenceChannel: RealtimeChannel | null = null;
  private tasksChannel: RealtimeChannel | null = null;
  private currentUser: UserPresence | null = null;
  private onlineUsers: Map<string, UserPresence> = new Map();
  private editingIndicators: Map<string, EditingIndicator> = new Map();
  private eventSubscribers: Map<string, Function[]> = new Map();

  // User colors for presence indicators
  private userColors = [
    "#3B82F6", // Blue
    "#EF4444", // Red
    "#10B981", // Green
    "#F59E0B", // Yellow
    "#8B5CF6", // Purple
    "#F97316", // Orange
    "#EC4899", // Pink
    "#06B6D4", // Cyan
    "#84CC16", // Lime
    "#6366F1", // Indigo
  ];

  private getColorForUser(userId: string): string {
    const hash = Array.from(userId).reduce((a, b) => {
      a = (a << 5) - a + b.charCodeAt(0);
      return a & a;
    }, 0);
    return this.userColors[Math.abs(hash) % this.userColors.length];
  }

  async initialize(user: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  }) {
    try {
      console.log("🚀 Initializing collaboration service for user:", user.name);

      this.currentUser = {
        user_id: user.id,
        user_name: user.name,
        user_email: user.email,
        user_avatar: user.avatar,
        status: "online",
        current_page: window.location.pathname,
        last_seen: new Date().toISOString(),
        color: this.getColorForUser(user.id),
      };

      await this.setupPresenceChannel();
      await this.setupTasksChannel();
      await this.joinPresence();

      console.log("✅ Collaboration service initialized successfully");
      return true;
    } catch (error) {
      console.error("❌ Failed to initialize collaboration service:", error);
      return false;
    }
  }

  private async setupPresenceChannel() {
    this.presenceChannel = supabase.channel("presence", {
      config: {
        presence: { key: this.currentUser?.user_id },
      },
    });

    this.presenceChannel
      .on("presence", { event: "sync" }, () => {
        const presenceState = this.presenceChannel?.presenceState();
        console.log("👥 Presence sync:", presenceState);
        this.updateOnlineUsers(presenceState);
      })
      .on("presence", { event: "join" }, ({ key, newPresences }) => {
        console.log("👋 User joined:", key, newPresences);
        this.emitEvent("user_presence", {
          type: "join",
          users: newPresences,
        });
      })
      .on("presence", { event: "leave" }, ({ key, leftPresences }) => {
        console.log("👋 User left:", key, leftPresences);
        this.emitEvent("user_presence", {
          type: "leave",
          users: leftPresences,
        });
      });

    await this.presenceChannel.subscribe();
  }

  private async setupTasksChannel() {
    this.tasksChannel = supabase.channel("tasks-realtime");

    this.tasksChannel
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tasks",
        },
        (payload) => {
          console.log("📋 Task change detected:", payload);
          this.handleTaskChange(payload);
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "cases",
        },
        (payload) => {
          console.log("⚖️ Case change detected:", payload);
          this.handleCaseChange(payload);
        },
      )
      .on("broadcast", { event: "editing" }, (payload) => {
        console.log("✏️ Editing indicator:", payload);
        this.handleEditingIndicator(payload);
      });

    await this.tasksChannel.subscribe();
  }

  private async joinPresence() {
    if (!this.presenceChannel || !this.currentUser) return;

    await this.presenceChannel.track(this.currentUser);
  }

  private updateOnlineUsers(presenceState: any) {
    this.onlineUsers.clear();

    Object.entries(presenceState).forEach(
      ([userId, presences]: [string, any]) => {
        if (presences && presences.length > 0) {
          const user = presences[0] as UserPresence;
          this.onlineUsers.set(userId, user);
        }
      },
    );

    this.emitEvent("presence_updated", {
      onlineUsers: Array.from(this.onlineUsers.values()),
      count: this.onlineUsers.size,
    });
  }

  private handleTaskChange(payload: any) {
    this.emitEvent("task_change", {
      event: payload.eventType,
      task: payload.new || payload.old,
      oldTask: payload.old,
    });
  }

  private handleCaseChange(payload: any) {
    this.emitEvent("case_change", {
      event: payload.eventType,
      case: payload.new || payload.old,
      oldCase: payload.old,
    });
  }

  private handleEditingIndicator(payload: any) {
    const { user_id, task_id, field, action } = payload.payload;

    if (action === "start") {
      this.editingIndicators.set(`${task_id}-${field}`, {
        user_id,
        task_id,
        field,
        timestamp: new Date().toISOString(),
      });
    } else if (action === "end") {
      this.editingIndicators.delete(`${task_id}-${field}`);
    }

    this.emitEvent("editing_indicator", {
      action,
      user_id,
      task_id,
      field,
      indicators: Array.from(this.editingIndicators.values()),
    });
  }

  // Public methods for components to use

  async updatePresence(updates: Partial<UserPresence>) {
    if (!this.presenceChannel || !this.currentUser) return;

    this.currentUser = { ...this.currentUser, ...updates };
    await this.presenceChannel.track(this.currentUser);
  }

  async broadcastEditingStart(taskId: string, field: string) {
    if (!this.tasksChannel || !this.currentUser) return;

    await this.tasksChannel.send({
      type: "broadcast",
      event: "editing",
      payload: {
        user_id: this.currentUser.user_id,
        user_name: this.currentUser.user_name,
        task_id: taskId,
        field,
        action: "start",
      },
    });
  }

  async broadcastEditingEnd(taskId: string, field: string) {
    if (!this.tasksChannel || !this.currentUser) return;

    await this.tasksChannel.send({
      type: "broadcast",
      event: "editing",
      payload: {
        user_id: this.currentUser.user_id,
        user_name: this.currentUser.user_name,
        task_id: taskId,
        field,
        action: "end",
      },
    });
  }

  getOnlineUsers(): UserPresence[] {
    return Array.from(this.onlineUsers.values());
  }

  getEditingIndicators(): EditingIndicator[] {
    return Array.from(this.editingIndicators.values());
  }

  isUserEditing(taskId: string, field: string): EditingIndicator | null {
    return this.editingIndicators.get(`${taskId}-${field}`) || null;
  }

  getCurrentUser(): UserPresence | null {
    return this.currentUser;
  }

  // Event subscription system
  subscribe(event: string, callback: Function): () => void {
    if (!this.eventSubscribers.has(event)) {
      this.eventSubscribers.set(event, []);
    }
    this.eventSubscribers.get(event)!.push(callback);

    // Return unsubscribe function
    return () => {
      const subscribers = this.eventSubscribers.get(event);
      if (subscribers) {
        const index = subscribers.indexOf(callback);
        if (index > -1) {
          subscribers.splice(index, 1);
        }
      }
    };
  }

  private emitEvent(event: string, data: any) {
    const subscribers = this.eventSubscribers.get(event);
    if (subscribers) {
      subscribers.forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error(
            `Error in collaboration event callback for ${event}:`,
            error,
          );
        }
      });
    }
  }

  async disconnect() {
    console.log("🔌 Disconnecting collaboration service");

    if (this.presenceChannel) {
      await this.presenceChannel.untrack();
      await this.presenceChannel.unsubscribe();
    }

    if (this.tasksChannel) {
      await this.tasksChannel.unsubscribe();
    }

    this.onlineUsers.clear();
    this.editingIndicators.clear();
    this.eventSubscribers.clear();
  }
}

// Create singleton instance
export const collaborationService = new CollaborationService();

// React hook for using collaboration features
export function useCollaboration() {
  const [onlineUsers, setOnlineUsers] = React.useState<UserPresence[]>([]);
  const [editingIndicators, setEditingIndicators] = React.useState<
    EditingIndicator[]
  >([]);
  const [isConnected, setIsConnected] = React.useState(false);

  React.useEffect(() => {
    const unsubscribePresence = collaborationService.subscribe(
      "presence_updated",
      (data: any) => {
        setOnlineUsers(data.onlineUsers);
        setIsConnected(data.count > 0);
      },
    );

    const unsubscribeEditing = collaborationService.subscribe(
      "editing_indicator",
      (data: any) => {
        setEditingIndicators(data.indicators);
      },
    );

    // Initialize with current state
    setOnlineUsers(collaborationService.getOnlineUsers());
    setEditingIndicators(collaborationService.getEditingIndicators());

    return () => {
      unsubscribePresence();
      unsubscribeEditing();
    };
  }, []);

  const startEditing = React.useCallback((taskId: string, field: string) => {
    collaborationService.broadcastEditingStart(taskId, field);
  }, []);

  const stopEditing = React.useCallback((taskId: string, field: string) => {
    collaborationService.broadcastEditingEnd(taskId, field);
  }, []);

  const updatePresence = React.useCallback((updates: Partial<UserPresence>) => {
    collaborationService.updatePresence(updates);
  }, []);

  const isUserEditing = React.useCallback(
    (taskId: string, field: string) => {
      return collaborationService.isUserEditing(taskId, field);
    },
    [editingIndicators],
  );

  return {
    onlineUsers,
    editingIndicators,
    isConnected,
    startEditing,
    stopEditing,
    updatePresence,
    isUserEditing,
    currentUser: collaborationService.getCurrentUser(),
  };
}

export default collaborationService;
