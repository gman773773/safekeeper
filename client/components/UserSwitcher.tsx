import React, { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  ChevronDown,
  User,
  LogOut,
  Settings,
  Crown,
  Scale,
  FileText,
  Users,
  RefreshCw,
} from "lucide-react";
import { useAuth, TEAM_MEMBERS } from "../lib/authService";

export function UserSwitcher() {
  const { user, switchUser, logout, isLoading } = useAuth();
  const [isSwitching, setIsSwitching] = useState(false);

  if (!user) return null;

  const handleSwitchUser = async (email: string) => {
    if (email === user.email) return;

    setIsSwitching(true);
    try {
      await switchUser(email);
    } catch (error) {
      console.error("Failed to switch user:", error);
    } finally {
      setIsSwitching(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Failed to logout:", error);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Crown className="h-3 w-3" />;
      case "attorney":
        return <Scale className="h-3 w-3" />;
      case "paralegal":
        return <FileText className="h-3 w-3" />;
      case "assistant":
        return <Settings className="h-3 w-3" />;
      default:
        return <User className="h-3 w-3" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-800";
      case "attorney":
        return "bg-blue-100 text-blue-800";
      case "paralegal":
        return "bg-green-100 text-green-800";
      case "assistant":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center gap-2 min-w-[200px]"
        >
          <Avatar className="h-6 w-6">
            <AvatarFallback className="text-xs">
              {user.avatar || user.name.substring(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 text-left">
            <div className="text-sm font-medium truncate">{user.name}</div>
            <div className="text-xs text-gray-500 truncate">{user.email}</div>
          </div>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="pb-2">
          <div className="flex items-center gap-3">
            <div className="text-2xl">{user.avatar}</div>
            <div className="flex-1">
              <div className="font-semibold">{user.name}</div>
              <div className="text-xs text-gray-500">{user.email}</div>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuLabel className="text-xs text-gray-500 uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <Users className="h-3 w-3" />
            Switch User (Demo)
          </div>
        </DropdownMenuLabel>

        {TEAM_MEMBERS.map((member) => (
          <DropdownMenuItem
            key={member.email}
            className={`cursor-pointer ${member.email === user.email ? "bg-blue-50" : ""}`}
            onClick={() => handleSwitchUser(member.email)}
            disabled={isSwitching || member.email === user.email}
          >
            <div className="flex items-center gap-3 w-full">
              <div className="text-lg">{member.avatar}</div>
              <div className="flex-1">
                <div className="text-sm font-medium">{member.name}</div>
                <div className="text-xs text-gray-500">{member.email}</div>
              </div>
              <div className="flex items-center gap-1">
                {member.email === user.email && (
                  <Badge variant="secondary" className="text-xs">
                    Current
                  </Badge>
                )}
              </div>
            </div>
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        <DropdownMenuItem
          className="cursor-pointer text-red-600"
          onClick={handleLogout}
          disabled={isLoading}
        >
          <LogOut className="h-4 w-4 mr-2" />
          {isLoading ? "Logging out..." : "Logout"}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <div className="px-2 py-1">
          <div className="text-xs text-gray-500 text-center">
            🌍 Real-time collaboration active
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
