import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";
import {
  Users,
  Circle,
  Eye,
  Edit3,
  Clock,
  ChevronDown,
  ChevronUp,
  Wifi,
  WifiOff,
  X,
  Minimize2,
} from "lucide-react";
import { useCollaboration } from "../lib/collaborationService";
import { useAuth } from "../lib/authService";

export function PresenceIndicator() {
  const { onlineUsers, editingIndicators, isConnected, currentUser } =
    useCollaboration();
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!user) return null;

  const getRelativeTime = (timestamp: string) => {
    const now = currentTime.getTime();
    const time = new Date(timestamp).getTime();
    const diff = Math.floor((now - time) / 1000);

    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const getUserEditingInfo = (userId: string) => {
    const userEditing = editingIndicators.filter(
      (indicator) => indicator.user_id === userId,
    );
    return userEditing;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-500";
      case "away":
        return "bg-yellow-500";
      case "busy":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const totalOnline = onlineUsers.length;
  const othersOnline = onlineUsers.filter(
    (u) => u.user_id !== currentUser?.user_id,
  );

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isConnected ? (
              <Wifi className="h-4 w-4 text-green-500" />
            ) : (
              <WifiOff className="h-4 w-4 text-red-500" />
            )}
            <span className="text-sm">Collaboration</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant={isConnected ? "default" : "destructive"}
              className="text-xs"
            >
              {totalOnline} online
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMinimized(!isMinimized)}
              className="h-6 w-6 p-0"
            >
              {isMinimized ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <Minimize2 className="h-3 w-3" />
              )}
            </Button>
          </div>
        </CardTitle>
      </CardHeader>

      {!isMinimized && (
        <CardContent className="space-y-3">
          {/* Current User */}
          {currentUser && (
            <div className="flex items-center gap-3 p-2 bg-blue-50 rounded-lg border-2 border-blue-200">
              <div className="relative">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">
                    {user.avatar || user.name.substring(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div
                  className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${getStatusColor("online")}`}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">
                  {user.name} (You)
                </div>
                <div className="text-xs text-gray-500 truncate">
                  {user.email}
                </div>
              </div>
              <Badge variant="secondary" className="text-xs">
                <Circle className="h-2 w-2 mr-1 fill-green-500 text-green-500" />
                Active
              </Badge>
            </div>
          )}

          {/* Other Users */}
          {othersOnline.length > 0 && (
            <>
              <div className="space-y-2">
                {othersOnline
                  .slice(0, isExpanded ? othersOnline.length : 3)
                  .map((otherUser) => {
                    const editing = getUserEditingInfo(otherUser.user_id);

                    return (
                      <div
                        key={otherUser.user_id}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50"
                      >
                        <div className="relative">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">
                              {otherUser.user_name.substring(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div
                            className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(otherUser.status || "online")}`}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">
                            {otherUser.user_name}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Clock className="h-3 w-3" />
                            <span>
                              Active {getRelativeTime(otherUser.last_seen)}
                            </span>
                          </div>

                          {editing.length > 0 && (
                            <div className="flex items-center gap-1 mt-1">
                              <Edit3 className="h-3 w-3 text-orange-500" />
                              <span className="text-xs text-orange-600">
                                Editing {editing.length} item
                                {editing.length > 1 ? "s" : ""}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          {otherUser.current_page && (
                            <Badge variant="outline" className="text-xs">
                              <Eye className="h-2 w-2 mr-1" />
                              Viewing
                            </Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>

              {othersOnline.length > 3 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp className="h-3 w-3 mr-1" />
                      Show Less
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3 w-3 mr-1" />
                      Show {othersOnline.length - 3} More
                    </>
                  )}
                </Button>
              )}
            </>
          )}

          {/* No other users online */}
          {othersOnline.length === 0 && (
            <div className="text-center py-4 text-gray-500">
              <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <div className="text-xs">No other users online</div>
              <div className="text-xs">Share this link to collaborate!</div>
            </div>
          )}

          {/* Connection Status */}
          <div className="pt-2 border-t">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>
                {isConnected ? "Real-time sync active" : "Reconnecting..."}
              </span>
              <div className="flex items-center gap-1">
                <div
                  className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500 animate-pulse" : "bg-red-500"}`}
                />
                <span>{isConnected ? "Live" : "Offline"}</span>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
