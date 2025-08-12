import React, { useState, useEffect } from "react";
import {
  Users,
  Circle,
  Eye,
  Edit,
  MessageSquare,
  Crown,
  Shield,
  User,
  Clock,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useCollaboration,
  type UserPresence,
} from "@/lib/collaborationService";

interface UserPresenceProps {
  className?: string;
  showDetails?: boolean;
}

export function UserPresence({
  className = "",
  showDetails = true,
}: UserPresenceProps) {
  const { onlineUsers, isConnected, currentUser } = useCollaboration();
  const [showAllUsers, setShowAllUsers] = useState(false);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "online":
        return <Circle className="h-2 w-2 fill-green-500 text-green-500" />;
      case "away":
        return <Circle className="h-2 w-2 fill-yellow-500 text-yellow-500" />;
      case "busy":
        return <Circle className="h-2 w-2 fill-red-500 text-red-500" />;
      default:
        return <Circle className="h-2 w-2 fill-gray-400 text-gray-400" />;
    }
  };

  const getRoleIcon = (email: string) => {
    if (email.includes("claire"))
      return <Crown className="h-3 w-3 text-purple-600" />;
    if (email.includes("brad"))
      return <Shield className="h-3 w-3 text-blue-600" />;
    return <User className="h-3 w-3 text-gray-600" />;
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const then = new Date(timestamp);
    const diffMinutes = Math.floor(
      (now.getTime() - then.getTime()) / (1000 * 60),
    );

    if (diffMinutes < 1) return "just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  if (!isConnected && onlineUsers.length === 0) {
    return (
      <div className={`flex items-center gap-2 text-gray-500 ${className}`}>
        <WifiOff className="h-4 w-4" />
        <span className="text-sm">Offline</span>
      </div>
    );
  }

  if (!showDetails) {
    // Compact view for header
    return (
      <TooltipProvider>
        <div className={`flex items-center gap-2 ${className}`}>
          <div className="flex items-center gap-1">
            <Wifi className="h-4 w-4 text-green-500" />
            <Badge
              variant="outline"
              className="text-xs bg-green-50 text-green-700 border-green-200"
            >
              {onlineUsers.length} online
            </Badge>
          </div>

          <div className="flex -space-x-2">
            {onlineUsers.slice(0, 4).map((user) => (
              <Tooltip key={user.user_id}>
                <TooltipTrigger>
                  <div className="relative">
                    <Avatar className="h-6 w-6 border-2 border-white ring-1 ring-gray-200">
                      <AvatarImage
                        src={user.user_avatar}
                        alt={user.user_name}
                      />
                      <AvatarFallback
                        className="text-xs font-semibold"
                        style={{ backgroundColor: user.color, color: "white" }}
                      >
                        {getInitials(user.user_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-0.5 -right-0.5">
                      {getStatusIcon(user.status)}
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-center">
                    <div className="font-semibold">{user.user_name}</div>
                    <div className="text-xs text-gray-600">{user.status}</div>
                    <div className="text-xs text-gray-500">
                      {user.current_page === "/tasks"
                        ? "📋 Tasks"
                        : "🏠 Dashboard"}
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            ))}

            {onlineUsers.length > 4 && (
              <div className="h-6 w-6 bg-gray-100 rounded-full border-2 border-white ring-1 ring-gray-200 flex items-center justify-center">
                <span className="text-xs font-semibold text-gray-600">
                  +{onlineUsers.length - 4}
                </span>
              </div>
            )}
          </div>
        </div>
      </TooltipProvider>
    );
  }

  // Full detailed view
  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-blue-600" />
            <span>Active Users</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Wifi className="h-3 w-3 text-green-500" />
              <Badge
                variant="outline"
                className="text-xs bg-green-50 text-green-700 border-green-200"
              >
                {onlineUsers.length} online
              </Badge>
            </div>
            {onlineUsers.length > 3 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 text-xs"
                onClick={() => setShowAllUsers(!showAllUsers)}
              >
                {showAllUsers ? "Show Less" : "Show All"}
              </Button>
            )}
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-2">
        {(showAllUsers ? onlineUsers : onlineUsers.slice(0, 3)).map((user) => (
          <div
            key={user.user_id}
            className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50"
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.user_avatar} alt={user.user_name} />
                  <AvatarFallback
                    className="text-sm font-semibold"
                    style={{ backgroundColor: user.color, color: "white" }}
                  >
                    {getInitials(user.user_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-0.5 -right-0.5">
                  {getStatusIcon(user.status)}
                </div>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{user.user_name}</span>
                  {getRoleIcon(user.user_email)}
                  {user.user_id === currentUser?.user_id && (
                    <Badge variant="secondary" className="text-xs">
                      You
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span>{user.status}</span>
                  <span>•</span>
                  <span>
                    {user.current_page === "/tasks"
                      ? "📋 Tasks & Deadlines"
                      : "🏠 Dashboard"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Clock className="h-3 w-3" />
              <span>{getTimeAgo(user.last_seen)}</span>
            </div>
          </div>
        ))}

        {onlineUsers.length === 0 && (
          <div className="text-center py-4 text-gray-500">
            <Users className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm">No other users online</p>
          </div>
        )}

        {onlineUsers.length === 1 && currentUser && (
          <div className="text-center py-2 text-gray-500">
            <p className="text-sm">You're the only one online right now</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Editing indicator component for showing who's editing what
interface EditingIndicatorProps {
  taskId: string;
  field: string;
  className?: string;
}

export function EditingIndicator({
  taskId,
  field,
  className = "",
}: EditingIndicatorProps) {
  const { isUserEditing, onlineUsers } = useCollaboration();
  const editingInfo = isUserEditing(taskId, field);

  if (!editingInfo) return null;

  const editingUser = onlineUsers.find(
    (u) => u.user_id === editingInfo.user_id,
  );
  if (!editingUser) return null;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <div className={`flex items-center gap-1 text-xs ${className}`}>
            <div
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: editingUser.color }}
            />
            <Edit className="h-3 w-3" style={{ color: editingUser.color }} />
            <span style={{ color: editingUser.color }}>
              {editingUser.user_name} is editing
            </span>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <div className="text-center">
            <div className="font-semibold">{editingUser.user_name}</div>
            <div className="text-xs">Currently editing {field}</div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Real-time cursor component
interface RealtimeCursorProps {
  user: UserPresence;
  position: { x: number; y: number };
}

export function RealtimeCursor({ user, position }: RealtimeCursorProps) {
  return (
    <div
      className="fixed pointer-events-none z-50 transition-all duration-75"
      style={{
        left: position.x,
        top: position.y,
        transform: "translate(-2px, -2px)",
      }}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M5 3L19 12L12 19L9 10L5 3Z"
          fill={user.color}
          stroke="white"
          strokeWidth="1"
        />
      </svg>
      <div
        className="absolute top-6 left-3 px-2 py-1 rounded text-white text-xs font-medium whitespace-nowrap"
        style={{ backgroundColor: user.color }}
      >
        {user.user_name}
      </div>
    </div>
  );
}

export default UserPresence;
