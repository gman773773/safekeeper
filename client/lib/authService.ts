import React from "react";
import { supabase } from "./supabase";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: "admin" | "attorney" | "paralegal" | "assistant" | "guest";
  department?: string;
  isOnline: boolean;
  lastSeen: string;
  preferences: {
    theme: "light" | "dark";
    notifications: boolean;
    autoSave: boolean;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: User["role"];
  department?: string;
}

// Predefined team members for quick login
export const TEAM_MEMBERS: Omit<User, "id" | "isOnline" | "lastSeen">[] = [
  {
    name: "Claire",
    email: "claire@chklaw.com",
    avatar: "👩‍💼",
    role: "admin",
    preferences: { theme: "light", notifications: true, autoSave: true },
  },
  {
    name: "Brad",
    email: "brad@chklaw.com",
    avatar: "👨‍💼",
    role: "guest",
    preferences: { theme: "light", notifications: true, autoSave: true },
  },
  {
    name: "Kyana",
    email: "kyana@chklaw.com",
    avatar: "👩‍⚖️",
    role: "guest",
    preferences: { theme: "dark", notifications: true, autoSave: true },
  },
  {
    name: "Adrianna",
    email: "adrianna@chklaw.com",
    avatar: "👩‍💻",
    role: "guest",
    preferences: { theme: "light", notifications: true, autoSave: false },
  },
  {
    name: "Itzel",
    email: "itzel@chklaw.com",
    avatar: "📋",
    role: "guest",
    preferences: { theme: "light", notifications: false, autoSave: true },
  },
  {
    name: "Cole",
    email: "collerroller@gmail.com",
    avatar: "👨‍💻",
    role: "guest",
    preferences: { theme: "dark", notifications: true, autoSave: true },
  },
  {
    name: "Isi",
    email: "isi@chklaw.com",
    avatar: "🌟",
    role: "guest",
    preferences: { theme: "light", notifications: true, autoSave: true },
  },
  {
    name: "Grant",
    email: "grantrothman7@gmail.com",
    avatar: "👑",
    role: "admin",
    preferences: { theme: "dark", notifications: true, autoSave: true },
  },
];

class AuthService {
  private currentUser: User | null = null;
  private listeners: ((user: User | null) => void)[] = [];
  private sessionId: string = "";

  constructor() {
    this.loadUserFromStorage();
    this.generateSessionId();
  }

  private generateSessionId() {
    this.sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private loadUserFromStorage() {
    try {
      const stored = localStorage.getItem("currentUser");
      if (stored) {
        const user = JSON.parse(stored);
        this.currentUser = {
          ...user,
          isOnline: true,
          lastSeen: new Date().toISOString(),
        };
      }
    } catch (error) {
      console.warn("Failed to load user from storage:", error);
    }
  }

  private saveUserToStorage(user: User | null) {
    try {
      if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user));
      } else {
        localStorage.removeItem("currentUser");
      }
    } catch (error) {
      console.warn("Failed to save user to storage:", error);
    }
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener(this.currentUser));
  }

  // Quick login for demo/development
  async quickLogin(teamMemberEmail: string): Promise<User> {
    const teamMember = TEAM_MEMBERS.find(
      (member) => member.email === teamMemberEmail,
    );
    if (!teamMember) {
      throw new Error("Team member not found");
    }

    const user: User = {
      ...teamMember,
      id: `user-${teamMemberEmail.split("@")[0]}-${Date.now()}`,
      isOnline: true,
      lastSeen: new Date().toISOString(),
    };

    this.currentUser = user;
    this.saveUserToStorage(user);
    this.notifyListeners();

    console.log(`✅ Quick login successful for ${user.name}`);
    return user;
  }

  // Traditional login (for production use)
  async login(credentials: LoginCredentials): Promise<User> {
    try {
      // In a real app, this would validate against Supabase auth
      // For now, check against team members
      const teamMember = TEAM_MEMBERS.find(
        (member) => member.email === credentials.email,
      );
      if (!teamMember) {
        throw new Error("Invalid email or password");
      }

      // Simple password check (in production, use proper auth)
      if (credentials.password.length < 4) {
        throw new Error("Invalid email or password");
      }

      const user: User = {
        ...teamMember,
        id: `user-${teamMember.email.split("@")[0]}-${Date.now()}`,
        isOnline: true,
        lastSeen: new Date().toISOString(),
      };

      this.currentUser = user;
      this.saveUserToStorage(user);
      this.notifyListeners();

      console.log(`✅ Login successful for ${user.name}`);
      return user;
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  }

  // Register new user
  async register(userData: RegisterData): Promise<User> {
    try {
      // In production, this would create a new user in Supabase
      const user: User = {
        id: `user-${userData.email.split("@")[0]}-${Date.now()}`,
        name: userData.name,
        email: userData.email,
        role: userData.role,
        department: userData.department,
        isOnline: true,
        lastSeen: new Date().toISOString(),
        preferences: { theme: "light", notifications: true, autoSave: true },
      };

      this.currentUser = user;
      this.saveUserToStorage(user);
      this.notifyListeners();

      console.log(`✅ Registration successful for ${user.name}`);
      return user;
    } catch (error) {
      console.error("Registration failed:", error);
      throw error;
    }
  }

  // Logout
  async logout(): Promise<void> {
    this.currentUser = null;
    this.saveUserToStorage(null);
    this.notifyListeners();
    console.log("✅ Logout successful");
  }

  // Switch user (for testing multiple users)
  async switchUser(teamMemberEmail: string): Promise<User> {
    return this.quickLogin(teamMemberEmail);
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.currentUser !== null;
  }

  // Update user preferences
  async updatePreferences(
    preferences: Partial<User["preferences"]>,
  ): Promise<void> {
    if (!this.currentUser) throw new Error("No user logged in");

    this.currentUser = {
      ...this.currentUser,
      preferences: { ...this.currentUser.preferences, ...preferences },
    };

    this.saveUserToStorage(this.currentUser);
    this.notifyListeners();
  }

  // Subscribe to auth state changes
  subscribe(listener: (user: User | null) => void): () => void {
    this.listeners.push(listener);
    // Immediately call with current state
    listener(this.currentUser);

    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Get session info
  getSessionInfo() {
    return {
      sessionId: this.sessionId,
      user: this.currentUser,
      isAuthenticated: this.isAuthenticated(),
      loginTime: this.currentUser?.lastSeen,
    };
  }
}

// Create singleton instance
export const authService = new AuthService();

// React hook for authentication
export function useAuth() {
  const [user, setUser] = React.useState<User | null>(
    authService.getCurrentUser(),
  );
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    const unsubscribe = authService.subscribe((newUser) => {
      setUser(newUser);
    });

    return unsubscribe;
  }, []);

  const login = React.useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const user = await authService.login(credentials);
      return user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const quickLogin = React.useCallback(async (email: string) => {
    setIsLoading(true);
    try {
      const user = await authService.quickLogin(email);
      return user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = React.useCallback(async (userData: RegisterData) => {
    setIsLoading(true);
    try {
      const user = await authService.register(userData);
      return user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = React.useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.logout();
    } finally {
      setIsLoading(false);
    }
  }, []);

  const switchUser = React.useCallback(async (email: string) => {
    setIsLoading(true);
    try {
      const user = await authService.switchUser(email);
      return user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    quickLogin,
    register,
    logout,
    switchUser,
    updatePreferences: authService.updatePreferences.bind(authService),
    sessionInfo: authService.getSessionInfo(),
  };
}

export default authService;
