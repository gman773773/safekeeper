import { useState, useEffect } from "react";
import {
  Globe,
  Users,
  Wifi,
  WifiOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStoreOrFallback } from "@/lib/storeContext";

export default function GlobalCollaborationBanner() {
  const { isSupabaseMode, connectionStatus, toggleMode } = useStoreOrFallback();
  const [isVisible, setIsVisible] = useState(true);
  const [userCount, setUserCount] = useState(1);

  // Simulate other users being online (in a real app, this would come from Supabase presence)
  useEffect(() => {
    if (connectionStatus === "connected") {
      const interval = setInterval(() => {
        setUserCount(Math.floor(Math.random() * 3) + 1); // 1-3 users online
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [connectionStatus]);

  if (!isVisible) return null;

  const getBannerStyle = () => {
    switch (connectionStatus) {
      case "connected":
        return "bg-gradient-to-r from-green-500 to-emerald-600 text-white border-green-600";
      case "connecting":
        return "bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-yellow-600";
      case "failed":
        return "bg-gradient-to-r from-red-500 to-rose-600 text-white border-red-600";
      default:
        return "bg-gradient-to-r from-gray-500 to-slate-600 text-white border-gray-600";
    }
  };

  const getIcon = () => {
    switch (connectionStatus) {
      case "connected":
        return <Globe className="h-5 w-5 animate-pulse" />;
      case "connecting":
        return <Loader2 className="h-5 w-5 animate-spin" />;
      case "failed":
        return <WifiOff className="h-5 w-5" />;
      default:
        return <Wifi className="h-5 w-5" />;
    }
  };

  const getMessage = () => {
    switch (connectionStatus) {
      case "connected":
        return {
          title: "🌍 GLOBAL COLLABORATION ACTIVE",
          subtitle: `Anyone in the world can edit this data live • ${userCount} user${userCount !== 1 ? "s" : ""} online • Changes sync instantly`,
        };
      case "connecting":
        return {
          title: "🔄 CONNECTING TO GLOBAL COLLABORATION",
          subtitle: "Setting up worldwide real-time editing...",
        };
      case "failed":
        return {
          title: "❌ GLOBAL COLLABORATION FAILED",
          subtitle:
            "Running in local mode only • Click to retry global connection",
        };
      default:
        return {
          title: "💻 LOCAL MODE ONLY",
          subtitle:
            "Changes are saved locally • Click to enable global collaboration",
        };
    }
  };

  const message = getMessage();

  return (
    <div className={`w-full border-b-2 ${getBannerStyle()} shadow-lg`}>
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {getIcon()}
            <div>
              <div className="font-bold text-sm sm:text-base">
                {message.title}
              </div>
              <div className="text-xs sm:text-sm opacity-90">
                {message.subtitle}
              </div>
            </div>

            {connectionStatus === "connected" && (
              <div className="hidden sm:flex items-center gap-3 ml-6">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    {userCount} Online
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  <span className="text-sm">Live Sync</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {connectionStatus === "failed" && (
              <Button
                variant="secondary"
                size="sm"
                onClick={toggleMode}
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                Retry Global
              </Button>
            )}

            {connectionStatus !== "connected" &&
              connectionStatus !== "connecting" && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={toggleMode}
                  className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                >
                  Enable Global
                </Button>
              )}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsVisible(false)}
              className="text-white hover:bg-white/20 p-1"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
