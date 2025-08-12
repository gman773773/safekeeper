import { useState } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Copy, AlertTriangle, CheckCircle } from "lucide-react";

export function SupabaseIdFix() {
  const [copied, setCopied] = useState(false);

  const fixSQL = `-- Fix for "null value in column id" error
-- Run this in your Supabase SQL Editor:

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
ALTER TABLE cases ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE clients ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE tasks ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE calendar_events ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE documents ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE user_activity ALTER COLUMN id SET DEFAULT gen_random_uuid();`;

  const copyFix = () => {
    navigator.clipboard.writeText(fixSQL);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <Card className="border-red-200 bg-red-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-800">
          <AlertTriangle className="h-5 w-5" />
          Fix ID Column Error
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-white border border-red-200 rounded">
          <p className="text-sm text-red-700 mb-2">
            <strong>Error:</strong> "null value in column id of relation cases violates not-null constraint"
          </p>
          <p className="text-sm text-red-600">
            This means your Supabase tables exist but the ID columns need default UUID values.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Quick Fix SQL:</p>
            <Button
              variant="outline"
              size="sm"
              onClick={copyFix}
              className={copied ? "bg-green-100 text-green-800" : ""}
            >
              {copied ? (
                <>
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 mr-1" />
                  Copy Fix
                </>
              )}
            </Button>
          </div>

          <div className="max-h-40 overflow-y-auto bg-gray-800 text-green-400 p-3 rounded text-xs font-mono">
            <pre className="whitespace-pre-wrap">{fixSQL}</pre>
          </div>
        </div>

        <div className="text-xs text-red-600">
          <p className="font-medium mb-1">Steps to fix:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Go to your Supabase dashboard</li>
            <li>Click "SQL Editor" in the sidebar</li>
            <li>Copy and paste the SQL above</li>
            <li>Click "Run" to execute</li>
            <li>Refresh this page and try creating a case again</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
