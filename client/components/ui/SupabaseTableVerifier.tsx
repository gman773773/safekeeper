import { useState } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import {
  CheckCircle,
  XCircle,
  Database,
  AlertTriangle,
  Copy,
} from "lucide-react";
import {
  checkSupabaseTables,
  getTableCreationSQL,
  TableCheckResult,
} from "@/lib/supabaseTableChecker";

export function SupabaseTableVerifier() {
  const [tableStatuses, setTableStatuses] = useState<TableCheckResult[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [showSQL, setShowSQL] = useState(false);

  const checkTables = async () => {
    setIsChecking(true);
    try {
      const results = await checkSupabaseTables();
      setTableStatuses(results);
    } catch (error) {
      console.error("Error checking tables:", error);
    } finally {
      setIsChecking(false);
    }
  };

  const copySQL = () => {
    navigator.clipboard.writeText(getTableCreationSQL());
    alert("SQL copied to clipboard!");
  };

  const getStatusIcon = (status: TableCheckResult) => {
    if (status.exists) {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    } else {
      return <XCircle className="h-4 w-4 text-red-600" />;
    }
  };

  const getStatusBadge = (status: TableCheckResult) => {
    if (status.exists) {
      return <Badge className="bg-green-100 text-green-800">✓ Exists</Badge>;
    } else if (status.needsCreation) {
      return (
        <Badge className="bg-orange-100 text-orange-800">
          🔧 Needs Creation
        </Badge>
      );
    } else {
      return <Badge className="bg-red-100 text-red-800">❌ Error</Badge>;
    }
  };

  const allTablesExist =
    tableStatuses.length > 0 && tableStatuses.every((t) => t.exists);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Supabase Tables Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={checkTables} disabled={isChecking} className="w-full">
          {isChecking ? "Checking Tables..." : "Check All Tables"}
        </Button>

        {tableStatuses.length > 0 && (
          <div className="space-y-2">
            {allTablesExist && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 text-green-800">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    All Tables Ready! Global collaboration can work.
                  </span>
                </div>
              </div>
            )}

            {!allTablesExist && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-800">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    Some tables are missing. Global collaboration may not work
                    properly.
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-1">
              {tableStatuses.map((status) => (
                <div
                  key={status.name}
                  className="flex items-center justify-between p-2 border rounded"
                >
                  <div className="flex items-center gap-2">
                    {getStatusIcon(status)}
                    <span className="text-sm font-medium">{status.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(status)}
                  </div>
                </div>
              ))}
            </div>

            {tableStatuses.some((t) => !t.exists) && (
              <div className="space-y-3">
                <div className="text-xs text-muted-foreground">
                  <p className="font-medium mb-1">To fix missing tables:</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Go to your Supabase dashboard</li>
                    <li>Open the SQL Editor</li>
                    <li>Copy and run the SQL script below</li>
                    <li>Refresh this page to test again</li>
                  </ol>
                </div>

                <div className="p-2 bg-blue-50 border border-blue-200 rounded text-xs">
                  <p className="font-medium text-blue-800 mb-1">🔧 Quick Fix for ID Column Error:</p>
                  <p className="text-blue-700">If you get "null value in column id" error, run this in your Supabase SQL Editor:</p>
                  <code className="block mt-1 p-1 bg-blue-100 rounded text-xs">
                    ALTER TABLE cases ALTER COLUMN id SET DEFAULT gen_random_uuid();
                  </code>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">Full SQL Creation Script:</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copySQL}
                      className="text-xs"
                    >
                      <Copy className="h-3 w-3 mr-1" />
                      Copy SQL
                    </Button>
                  </div>

                  <div className="max-h-32 overflow-y-auto bg-gray-50 p-2 rounded text-xs font-mono border">
                    <pre className="whitespace-pre-wrap text-xs">
                      {getTableCreationSQL().substring(0, 500)}...
                      {getTableCreationSQL().length > 500 && (
                        <span
                          className="text-blue-600 cursor-pointer"
                          onClick={() => setShowSQL(!showSQL)}
                        >
                          {showSQL
                            ? " (show less)"
                            : " (click Copy SQL for full script)"}
                        </span>
                      )}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
