import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Database,
  Users,
  Wifi,
  WifiOff,
  CheckCircle,
  AlertTriangle,
  Settings,
  Download,
  Upload,
  Zap,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { MigrationUtility } from "@/lib/migrationUtility";
import { supabaseStore } from "@/lib/supabaseStore";

interface CollaborationSetupProps {
  isSupabaseMode: boolean;
  onToggleMode: (enabled: boolean) => void;
}

export function CollaborationSetup({
  isSupabaseMode,
  onToggleMode,
}: CollaborationSetupProps) {
  const [supabaseUrl, setSupabaseUrl] = useState("");
  const [supabaseKey, setSupabaseKey] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    "connected" | "disconnected" | "testing"
  >("disconnected");
  const [activeUsers, setActiveUsers] = useState<string[]>(["Claire H. Kim"]);

  const { toast } = useToast();

  useEffect(() => {
    // Load saved Supabase configuration
    const savedUrl = localStorage.getItem("supabase_url");
    const savedKey = localStorage.getItem("supabase_key");

    if (savedUrl) setSupabaseUrl(savedUrl);
    if (savedKey) setSupabaseKey(savedKey);

    // Test connection if credentials exist
    if (savedUrl && savedKey) {
      testConnection();
    }
  }, []);

  const testConnection = async () => {
    setIsLoading(true);
    setConnectionStatus("testing");

    try {
      const connected = await MigrationUtility.testSupabaseConnection();
      setIsConnected(connected);
      setConnectionStatus(connected ? "connected" : "disconnected");

      if (connected) {
        toast({
          title: "Connection Successful",
          description: "Successfully connected to Supabase database",
        });
      } else {
        toast({
          title: "Connection Failed",
          description:
            "Unable to connect to Supabase. Please check your credentials.",
          variant: "destructive",
        });
      }
    } catch (error) {
      setIsConnected(false);
      setConnectionStatus("disconnected");
      toast({
        title: "Connection Error",
        description: "Failed to test Supabase connection",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const saveConfiguration = () => {
    localStorage.setItem("supabase_url", supabaseUrl);
    localStorage.setItem("supabase_key", supabaseKey);

    toast({
      title: "Configuration Saved",
      description: "Supabase configuration has been saved",
    });

    testConnection();
  };

  const migrateToSupabase = async () => {
    if (!isConnected) {
      toast({
        title: "No Connection",
        description: "Please establish a connection to Supabase first",
        variant: "destructive",
      });
      return;
    }

    setIsMigrating(true);

    try {
      await MigrationUtility.migrateToSupabase();

      toast({
        title: "Migration Successful",
        description: "All data has been migrated to Supabase successfully",
      });

      // Automatically switch to Supabase mode after successful migration
      onToggleMode(true);
    } catch (error) {
      toast({
        title: "Migration Failed",
        description: "Failed to migrate data to Supabase. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsMigrating(false);
    }
  };

  const handleModeToggle = (enabled: boolean) => {
    if (enabled && !isConnected) {
      toast({
        title: "No Connection",
        description: "Please configure and test Supabase connection first",
        variant: "destructive",
      });
      return;
    }

    onToggleMode(enabled);

    if (enabled) {
      toast({
        title: "Real-time Mode Enabled",
        description: "All changes will now sync in real-time across all users",
      });
    } else {
      toast({
        title: "Local Mode Enabled",
        description: "Data will be stored locally without real-time sync",
      });
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case "connected":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "testing":
        return <Settings className="h-5 w-5 text-blue-500 animate-spin" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case "connected":
        return "Connected";
      case "testing":
        return "Testing...";
      default:
        return "Disconnected";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Real-time Collaboration Setup</h2>
          <p className="text-muted-foreground">
            Enable instant updates and collaboration with Supabase
          </p>
        </div>
        <Badge
          variant={isSupabaseMode ? "default" : "secondary"}
          className="flex items-center gap-2"
        >
          {isSupabaseMode ? (
            <Wifi className="h-4 w-4" />
          ) : (
            <WifiOff className="h-4 w-4" />
          )}
          {isSupabaseMode ? "Real-time Mode" : "Local Mode"}
        </Badge>
      </div>

      {/* Current Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Connection Status
              </CardTitle>
              <CardDescription>
                Current database connection status
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon()}
              <span className="text-sm font-medium">{getStatusText()}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm">
                {isConnected
                  ? "Successfully connected to Supabase database"
                  : "No active connection to Supabase"}
              </p>
              {isConnected && (
                <p className="text-xs text-muted-foreground mt-1">
                  Real-time collaboration is available
                </p>
              )}
            </div>
            <Switch
              checked={isSupabaseMode}
              onCheckedChange={handleModeToggle}
              disabled={!isConnected}
            />
          </div>
        </CardContent>
      </Card>

      {/* Supabase Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Supabase Configuration
          </CardTitle>
          <CardDescription>
            Configure your Supabase project for real-time collaboration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="supabase-url">Supabase Project URL</Label>
            <Input
              id="supabase-url"
              placeholder="https://your-project.supabase.co"
              value={supabaseUrl}
              onChange={(e) => setSupabaseUrl(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="supabase-key">Supabase Anon Key</Label>
            <Input
              id="supabase-key"
              type="password"
              placeholder="Your anon key"
              value={supabaseKey}
              onChange={(e) => setSupabaseKey(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <Button
              onClick={saveConfiguration}
              disabled={!supabaseUrl || !supabaseKey}
            >
              Save Configuration
            </Button>
            <Button
              variant="outline"
              onClick={testConnection}
              disabled={isLoading || !supabaseUrl || !supabaseKey}
            >
              {isLoading ? "Testing..." : "Test Connection"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Migration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Data Migration
          </CardTitle>
          <CardDescription>
            Migrate your existing data to Supabase for collaboration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              This will upload all your cases, clients, tasks, and events to
              Supabase. Make sure you have a valid connection before proceeding.
            </AlertDescription>
          </Alert>

          <Button
            onClick={migrateToSupabase}
            disabled={!isConnected || isMigrating}
            className="w-full"
          >
            {isMigrating ? (
              <>
                <Settings className="h-4 w-4 mr-2 animate-spin" />
                Migrating Data...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Migrate to Supabase
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Active Users */}
      {isSupabaseMode && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Active Collaborators
            </CardTitle>
            <CardDescription>
              Team members currently working on the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {activeUsers.map((user) => (
                <Badge
                  key={user}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  {user}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Benefits */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Real-time Collaboration Benefits
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Instant Updates</h4>
                <p className="text-sm text-muted-foreground">
                  See changes from other team members in real-time
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Multi-user Editing</h4>
                <p className="text-sm text-muted-foreground">
                  Multiple attorneys can work on cases simultaneously
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Activity Tracking</h4>
                <p className="text-sm text-muted-foreground">
                  See who made what changes and when
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Cloud Backup</h4>
                <p className="text-sm text-muted-foreground">
                  Data is automatically backed up and secure
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
