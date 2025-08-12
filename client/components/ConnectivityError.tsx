import { useState } from "react";
import { AlertTriangle, RefreshCw, ExternalLink, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ConnectivityErrorProps {
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function ConnectivityError({
  onRetry,
  onDismiss,
}: ConnectivityErrorProps) {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    if (onRetry) {
      setIsRetrying(true);
      try {
        await onRetry();
      } finally {
        setIsRetrying(false);
      }
    }
  };

  return (
    <Card className="border-red-200 bg-red-50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-red-800">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Database Connection Failed
          </div>
          {onDismiss && (
            <Button variant="ghost" size="sm" onClick={onDismiss}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-red-700">
          Unable to connect to the Supabase database. The application is running
          in offline mode with limited functionality.
        </p>

        <div className="bg-white border border-red-200 rounded-lg p-3">
          <h4 className="font-medium text-red-800 mb-2">Common Solutions:</h4>
          <ul className="text-xs text-red-700 space-y-1">
            <li>• Check if your Supabase project is active and not paused</li>
            <li>• Verify your internet connection</li>
            <li>• Ensure environment variables are set correctly</li>
            <li>• Try refreshing the page</li>
          </ul>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRetry}
            disabled={isRetrying}
            className="border-red-300 text-red-700 hover:bg-red-100"
          >
            {isRetrying ? (
              <>
                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                Retrying...
              </>
            ) : (
              <>
                <RefreshCw className="h-3 w-3 mr-1" />
                Retry Connection
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open("https://app.supabase.com", "_blank")}
            className="border-red-300 text-red-700 hover:bg-red-100"
          >
            <ExternalLink className="h-3 w-3 mr-1" />
            Check Supabase
          </Button>
        </div>

        <div className="text-xs text-red-600 bg-red-100 p-2 rounded">
          <strong>Technical Details:</strong> "Failed to fetch" error indicates
          network connectivity issues with the Supabase server.
        </div>
      </CardContent>
    </Card>
  );
}
