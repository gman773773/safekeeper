import { useState, useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Globe,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useStoreOrFallback } from "@/lib/storeContext";

export default function GlobalCollaborationStatus() {
  const { isSupabaseMode, connectionStatus, toggleMode } = useStoreOrFallback();
  const [retryCount, setRetryCount] = useState(0);
  const [lastActivity, setLastActivity] = useState(new Date());

  // Update last activity timestamp
  useEffect(() => {
    const interval = setInterval(() => {
      if (connectionStatus === "connected") {
        setLastActivity(new Date());
      }
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [connectionStatus]);

  const handleRetry = () => {
    setRetryCount((prev) => prev + 1);
    toggleMode(); // Toggle off then on to reconnect
    setTimeout(() => {
      toggleMode();
    }, 1000);
  };

  if (connectionStatus === "connected") {
    return (
      <Alert className="border-green-200 bg-green-50">
        <CheckCircle2 className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800">
          <strong>🌍 Global Collaboration Active!</strong> Anyone worldwide can
          edit this data and see changes instantly.
          <span className="text-sm text-green-600 ml-2">
            Last sync: {lastActivity.toLocaleTimeString()}
          </span>
        </AlertDescription>
      </Alert>
    );
  }

  if (connectionStatus === "connecting") {
    return (
      <Alert className="border-yellow-200 bg-yellow-50">
        <RefreshCw className="h-4 w-4 text-yellow-600 animate-spin" />
        <AlertDescription className="text-yellow-800">
          <strong>🔄 Connecting to Global Collaboration...</strong> Setting up
          worldwide real-time editing.
          {retryCount > 0 && (
            <span className="ml-2">(Attempt {retryCount + 1})</span>
          )}
        </AlertDescription>
      </Alert>
    );
  }

  if (connectionStatus === "failed") {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800 flex items-center justify-between">
          <div>
            <strong>❌ Global Collaboration Failed</strong> - Running in local
            mode only. Changes won't sync with other users.
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRetry}
            className="ml-4 text-red-700 border-red-300 hover:bg-red-100"
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  // Local mode
  return (
    <Alert className="border-blue-200 bg-blue-50">
      <Wifi className="h-4 w-4 text-blue-600" />
      <AlertDescription className="text-blue-800 flex items-center justify-between">
        <div>
          <strong>💻 Local Mode Only</strong> - Changes are saved locally.
          Enable global collaboration for worldwide real-time editing.
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={toggleMode}
          className="ml-4 text-blue-700 border-blue-300 hover:bg-blue-100"
        >
          <Globe className="h-3 w-3 mr-1" />
          Go Global
        </Button>
      </AlertDescription>
    </Alert>
  );
}
