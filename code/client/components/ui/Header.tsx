import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  Search,
  Menu,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Calendar,
  Database,
  Wifi,
  Globe,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
} from "lucide-react";
import { Button } from "./button";
import { Badge } from "./badge";
import { cn } from "@/lib/utils";
import { useStoreOrFallback } from "@/lib/storeContext";

interface HeaderProps {
  onMenuToggle?: () => void;
  isSidebarOpen?: boolean;
}

export function Header({ onMenuToggle, isSidebarOpen }: HeaderProps) {
  const navigate = useNavigate();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Use the fallback hook to prevent crashes
  const { isSupabaseMode, toggleMode, connectionStatus, currentStore } =
    useStoreOrFallback();

  // Mock data for now to ensure UI works
  const mockNotifications = [
    {
      id: "1",
      title: "Welcome to Global Collaboration",
      message:
        "Your law practice management system is ready for worldwide real-time editing",
      urgent: false,
      icon: <CheckCircle2 className="h-4 w-4 text-green-500" />,
    },
  ];

  const getConnectionIcon = () => {
    switch (connectionStatus) {
      case "connecting":
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case "connected":
        return <Globe className="h-4 w-4" />;
      case "failed":
        return <Database className="h-4 w-4" />;
      default:
        return <Database className="h-4 w-4" />;
    }
  };

  const getConnectionText = () => {
    switch (connectionStatus) {
      case "connecting":
        return "Connecting...";
      case "connected":
        return "Global Live";
      case "failed":
        return "Failed";
      default:
        return "Local";
    }
  };

  const getConnectionColor = () => {
    switch (connectionStatus) {
      case "connecting":
        return "text-yellow-600 bg-yellow-100";
      case "connected":
        return "text-green-600 bg-green-100";
      case "failed":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".notifications-dropdown")) {
        setIsNotificationsOpen(false);
      }
      if (!event.target.closest(".profile-dropdown")) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      <div className="flex h-16 items-center justify-between px-4 lg:px-6">
        {/* Left Section - Logo and Navigation Toggle */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onMenuToggle}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <Link to="/" className="flex items-center gap-3">
            <img
              src="https://cdn.builder.io/api/v1/image/assets%2F40fd7c315ac6415395e7f2d5231afbde%2F552cd203c80f4e8ebc46d70afe81b685?format=webp&width=800"
              alt="CHK Law"
              className="h-10 w-auto"
            />
            <div className="hidden sm:block">
              <div className="text-lg font-bold text-foreground">
                Claire H. Kim Law
              </div>
              <div className="text-xs text-muted-foreground">
                Global Practice Management
              </div>
            </div>
          </Link>
        </div>

        {/* Center Section - Search */}
        <div className="flex-1 max-w-md mx-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search cases, clients, documents..."
              className="w-full rounded-lg border bg-background pl-10 pr-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        {/* Right Section - Actions and User Menu */}
        <div className="flex items-center gap-2">
          {/* Global Collaboration Status - MOST PROMINENT */}
          <div
            className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 ${getConnectionColor()}`}
          >
            {getConnectionIcon()}
            <span className="hidden sm:inline">{getConnectionText()}</span>
            {connectionStatus === "connected" && (
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="hidden md:flex items-center gap-1">
            {/* Calendar Quick Access */}
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => navigate("/calendar")}
              title="Calendar"
            >
              <Calendar className="h-5 w-5" />
            </Button>

            {/* Tasks Quick Access */}
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => navigate("/tasks")}
              title="Tasks"
            >
              <CheckCircle2 className="h-5 w-5" />
            </Button>

            {/* Collaboration Toggle Button */}
            <Button
              variant={connectionStatus === "connected" ? "default" : "outline"}
              size="sm"
              onClick={toggleMode}
              className="flex items-center gap-2 px-3"
              title="Toggle global collaboration"
            >
              {getConnectionIcon()}
              <span className="hidden lg:inline">
                {connectionStatus === "connected" ? "Live Global" : "Go Global"}
              </span>
            </Button>
          </div>

          {/* Notifications */}
          <div className="relative notifications-dropdown">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
              {connectionStatus === "connected" && (
                <Badge
                  variant="default"
                  className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-xs bg-green-600"
                >
                  1
                </Badge>
              )}
            </Button>

            {/* Notifications Dropdown */}
            {isNotificationsOpen && (
              <div className="absolute right-0 top-full mt-2 w-96 rounded-lg border bg-card shadow-xl z-50">
                <div className="p-4 border-b flex items-center justify-between">
                  <h3 className="font-semibold">System Status</h3>
                  {connectionStatus === "connected" && (
                    <Badge
                      variant="outline"
                      className="text-xs bg-green-50 text-green-700"
                    >
                      Global Live
                    </Badge>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {mockNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className="p-4 border-b hover:bg-muted/50 cursor-pointer transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        {notification.icon}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm">
                            {notification.title}
                          </h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            {notification.message}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 border-t bg-muted/30">
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        navigate("/tasks");
                        setIsNotificationsOpen(false);
                      }}
                    >
                      View Tasks
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        navigate("/calendar");
                        setIsNotificationsOpen(false);
                      }}
                    >
                      View Calendar
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Menu */}
          <div className="relative profile-dropdown">
            <Button
              variant="ghost"
              className="flex items-center gap-2 pl-2"
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            >
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-4 w-4 text-primary" />
              </div>
              <div className="hidden md:block text-left">
                <div className="text-sm font-medium">Claire H. Kim</div>
              </div>
              <ChevronDown className="h-4 w-4" />
            </Button>

            {/* Profile Dropdown */}
            {isProfileMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 rounded-lg border bg-card shadow-lg z-50">
                <div className="p-4 border-b">
                  <div className="font-medium">Claire H. Kim</div>
                  <div className="text-sm text-muted-foreground">
                    claire@chklaw.com
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    CHK Law
                  </div>
                </div>
                <div className="p-2">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 w-full p-2 text-sm rounded hover:bg-muted/50"
                    onClick={() => setIsProfileMenuOpen(false)}
                  >
                    <User className="h-4 w-4" />
                    Profile Settings
                  </Link>
                  <Link
                    to="/settings"
                    className="flex items-center gap-2 w-full p-2 text-sm rounded hover:bg-muted/50"
                    onClick={() => setIsProfileMenuOpen(false)}
                  >
                    <Settings className="h-4 w-4" />
                    System Settings
                  </Link>
                  <hr className="my-2" />
                  <button className="flex items-center gap-2 w-full p-2 text-sm rounded hover:bg-muted/50 text-destructive">
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
