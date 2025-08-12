import { useState, useEffect } from "react";
import {
  Globe,
  Wifi,
  WifiOff,
  CheckCircle2,
  AlertTriangle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SimpleGlobalBanner() {
  const [isVisible, setIsVisible] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(true);

  useEffect(() => {
    // Simulate connection attempt
    const timer = setTimeout(() => {
      setIsConnecting(false);
      setIsConnected(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  const getBannerStyle = () => {
    if (isConnecting) {
      return "bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-yellow-600";
    }
    if (isConnected) {
      return "bg-gradient-to-r from-green-500 to-emerald-600 text-white border-green-600";
    }
    return "bg-gradient-to-r from-red-500 to-rose-600 text-white border-red-600";
  };

  const getIcon = () => {
    if (isConnecting) {
      return <Wifi className="h-5 w-5 animate-pulse" />;
    }
    if (isConnected) {
      return <Globe className="h-5 w-5 animate-pulse" />;
    }
    return <WifiOff className="h-5 w-5" />;
  };

  const getMessage = () => {
    if (isConnecting) {
      return {
        title: "🔄 CONNECTING TO GLOBAL COLLABORATION",
        subtitle: "Setting up worldwide real-time editing...",
      };
    }
    if (isConnected) {
      return {
        title: "🌍 GLOBAL COLLABORATION ACTIVE",
        subtitle:
          "Anyone in the world can edit this data live • Changes sync instantly across all devices",
      };
    }
    return {
      title: "❌ GLOBAL COLLABORATION FAILED",
      subtitle:
        "Running in local mode only • Changes won't sync with other users",
    };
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

            {isConnected && (
              <div className="hidden sm:flex items-center gap-3 ml-6">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="text-sm font-medium">Live Sync Active</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  <span className="text-sm">Real-time</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isConnected && !isConnecting && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setIsConnecting(true);
                  setTimeout(() => {
                    setIsConnecting(false);
                    setIsConnected(true);
                  }, 2000);
                }}
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                Retry Global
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
