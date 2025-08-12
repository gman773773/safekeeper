import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Badge } from "./ui/badge";
import {
  Wifi,
  WifiOff,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
} from "lucide-react";
import { connectivityHandler } from "../lib/connectivityHandler";

export const ConnectivityStatus: React.FC = () => {
  const [isOnline, setIsOnline] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [lastCheck, setLastCheck] = useState<Date | null>(null);
  const [failureCount, setFailureCount] = useState(0);

  useEffect(() => {
    // Subscribe to connectivity changes
    const unsubscribe = connectivityHandler.subscribe((online) => {
      setIsOnline(online);
      setFailureCount(connectivityHandler.failureCount);
      setLastCheck(new Date());
    });

    // Initial state
    setIsOnline(connectivityHandler.online);
    setFailureCount(connectivityHandler.failureCount);

    return unsubscribe;
  }, []);

  const handleRecheck = async () => {
    setIsChecking(true);
    try {
      const result = await connectivityHandler.recheckConnectivity();
      setIsOnline(result);
      setLastCheck(new Date());
    } catch (error) {
      console.error("Error rechecking connectivity:", error);
    } finally {
      setIsChecking(false);
    }
  };

  // Don't show anything if everything is working fine
  if (isOnline && failureCount === 0) {
    return null;
  }

  return (
    <Alert
      className={`mb-4 ${isOnline ? "border-yellow-200 bg-yellow-50" : "border-red-200 bg-red-50"}`}
    >
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
          {isOnline ? (
            <Wifi className="h-4 w-4 text-yellow-600" />
          ) : (
            <WifiOff className="h-4 w-4 text-red-600" />
          )}

          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">
                {isOnline ? "Connection Unstable" : "Connection Lost"}
              </span>

              {failureCount > 0 && (
                <Badge
                  variant={isOnline ? "secondary" : "destructive"}
                  className="text-xs"
                >
                  {failureCount} failures
                </Badge>
              )}
            </div>

            <AlertDescription className="mt-1">
              {isOnline ? (
                <>
                  <span>
                    Network issues detected. Some data may be outdated.
                  </span>
                  {lastCheck && (
                    <span className="text-xs text-gray-500 ml-2">
                      Last check: {lastCheck.toLocaleTimeString()}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span>
                    Cannot connect to server. Working in offline mode.
                  </span>
                  <br />
                  <span className="text-xs text-gray-600">
                    Check your internet connection or try refreshing the page.
                  </span>
                </>
              )}
            </AlertDescription>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isOnline && failureCount > 0 && (
            <div className="flex items-center gap-1 text-xs text-yellow-600">
              <Clock className="h-3 w-3" />
              <span>Retrying...</span>
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={handleRecheck}
            disabled={isChecking}
            className="ml-2"
          >
            {isChecking ? (
              <>
                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                Checking...
              </>
            ) : (
              <>
                <RefreshCw className="h-3 w-3 mr-1" />
                Retry
              </>
            )}
          </Button>
        </div>
      </div>
    </Alert>
  );
};

// Mini connectivity indicator for the header
export const ConnectivityIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(true);
  const [failureCount, setFailureCount] = useState(0);

  useEffect(() => {
    const unsubscribe = connectivityHandler.subscribe((online) => {
      setIsOnline(online);
      setFailureCount(connectivityHandler.failureCount);
    });

    setIsOnline(connectivityHandler.online);
    setFailureCount(connectivityHandler.failureCount);

    return unsubscribe;
  }, []);

  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-2 h-2 rounded-full ${
          isOnline
            ? failureCount > 0
              ? "bg-yellow-500"
              : "bg-green-500"
            : "bg-red-500"
        }`}
      />
      <span className="text-xs text-gray-600">
        {isOnline ? (failureCount > 0 ? "Unstable" : "Online") : "Offline"}
      </span>
    </div>
  );
};
