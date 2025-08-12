import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Alert, AlertDescription } from "./ui/alert";
import { Copy, ExternalLink, CheckCircle } from "lucide-react";

export const DatabaseSetup: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const sqlScript = `-- Add missing client contact fields to the cases table
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_address TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_email TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_phone TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_date_of_birth DATE;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_notes TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS emergency_contact TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS preferred_language TEXT;`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(sqlScript);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🔧 Database Setup Required
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertDescription>
            <strong>Contact information isn't saving</strong> because your
            database is missing required columns. Run this SQL script in your
            Supabase dashboard to fix it.
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <h4 className="font-semibold">Step 1: Copy the SQL Script</h4>
          <div className="relative">
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-x-auto">
              {sqlScript}
            </pre>
            <Button
              onClick={copyToClipboard}
              size="sm"
              variant="outline"
              className="absolute top-2 right-2"
            >
              {copied ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-semibold">Step 2: Run in Supabase</h4>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>
              Go to your{" "}
              <a
                href="https://app.supabase.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline inline-flex items-center"
              >
                Supabase dashboard <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </li>
            <li>
              Select your project:{" "}
              <code className="bg-gray-100 px-1 rounded">
                gltooeymlxotkkavrteq
              </code>
            </li>
            <li>
              Go to <strong>SQL Editor</strong> (left sidebar)
            </li>
            <li>Paste the copied SQL script</li>
            <li>
              Click <strong>"Run"</strong>
            </li>
          </ol>
        </div>

        <div className="bg-green-50 border border-green-200 rounded p-4">
          <h4 className="font-semibold text-green-800 mb-2">
            After running the script:
          </h4>
          <ul className="text-sm text-green-700 space-y-1">
            <li>✅ Contact information will save properly</li>
            <li>✅ Address, email, phone will persist</li>
            <li>✅ No more "field removed" console warnings</li>
          </ul>
        </div>

        <Alert>
          <AlertDescription>
            <strong>Why this happened:</strong> The frontend expects certain
            database columns that don't exist yet. The system automatically
            removes missing fields to prevent errors, which is why contact
            changes aren't saving.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
};
