import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Database,
  Key,
  Settings,
  Copy,
  CheckCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function SupabaseSetupGuide() {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    step1: true,
    step2: false,
    step3: false,
    step4: false,
  });
  const { toast } = useToast();

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: `${label} copied to clipboard`,
    });
  };

  const sqlSchema = `-- Claire H. Kim Law Practice Management System Database Schema
-- Run this in your Supabase SQL editor to create the required tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Cases table
CREATE TABLE IF NOT EXISTS cases (
    id TEXT PRIMARY KEY DEFAULT ('CASE-' || LPAD((EXTRACT(EPOCH FROM NOW()) * 1000)::TEXT, 15, '0')),
    client_id TEXT NOT NULL,
    client_name TEXT NOT NULL,
    case_title TEXT NOT NULL,
    type TEXT CHECK (type IN ('idco', 'private', 'general')) NOT NULL,
    status TEXT NOT NULL,
    priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent')) NOT NULL DEFAULT 'medium',
    created_date DATE NOT NULL DEFAULT CURRENT_DATE,
    last_activity DATE NOT NULL DEFAULT CURRENT_DATE,
    assigned_attorney TEXT NOT NULL,
    description TEXT,
    charges TEXT[],
    conviction_date DATE,
    sentence TEXT,
    jurisdiction TEXT,
    court_name TEXT,
    -- IDCO specific fields
    idoc_number TEXT,
    facility TEXT,
    expected_release DATE,
    eligibility_status TEXT CHECK (eligibility_status IN ('eligible', 'ineligible', 'under-review', 'pending')),
    -- Private case specific fields
    retainer_amount DECIMAL(10,2),
    hourly_rate DECIMAL(10,2),
    time_logged DECIMAL(10,2),
    total_billed DECIMAL(10,2),
    outstanding_balance DECIMAL(10,2),
    client_tier TEXT CHECK (client_tier IN ('standard', 'premium', 'platinum')),
    satisfaction_score INTEGER CHECK (satisfaction_score >= 1 AND satisfaction_score <= 5),
    referral_source TEXT,
    -- Metadata
    documents INTEGER DEFAULT 0,
    communications INTEGER DEFAULT 0,
    next_hearing DATE,
    deadline DATE,
    tags TEXT[],
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by TEXT
);

-- Enable realtime for all tables
ALTER publication supabase_realtime ADD TABLE cases;
-- Repeat for other tables: clients, tasks, calendar_events, documents, user_activity`;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Supabase Setup Guide</h2>
        <p className="text-muted-foreground">
          Follow these steps to enable real-time collaboration for your legal
          practice management system
        </p>
      </div>

      {/* Step 1: Create Supabase Project */}
      <Card>
        <Collapsible
          open={openSections.step1}
          onOpenChange={() => toggleSection("step1")}
        >
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge className="w-8 h-8 rounded-full flex items-center justify-center p-0">
                    1
                  </Badge>
                  <div>
                    <CardTitle className="text-left">
                      Create Supabase Project
                    </CardTitle>
                    <CardDescription>
                      Set up a new Supabase project for your legal practice
                    </CardDescription>
                  </div>
                </div>
                {openSections.step1 ? (
                  <ChevronDown className="h-5 w-5" />
                ) : (
                  <ChevronRight className="h-5 w-5" />
                )}
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <p className="text-sm">
                  1. Go to{" "}
                  <a
                    href="https://supabase.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline inline-flex items-center gap-1"
                  >
                    supabase.com <ExternalLink className="h-3 w-3" />
                  </a>{" "}
                  and sign up for a free account
                </p>
                <p className="text-sm">
                  2. Click "New Project" and choose your organization
                </p>
                <p className="text-sm">3. Enter project details:</p>
                <div className="ml-4 space-y-1 text-sm">
                  <p>
                    • <strong>Name:</strong> "Claire H Kim Law Practice"
                  </p>
                  <p>
                    • <strong>Database Password:</strong> Generate a strong
                    password
                  </p>
                  <p>
                    • <strong>Region:</strong> Choose closest to your location
                  </p>
                </div>
                <p className="text-sm">
                  4. Click "Create new project" and wait for setup to complete
                </p>
              </div>

              <Button asChild className="w-full">
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open Supabase Dashboard
                </a>
              </Button>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Step 2: Get Project Credentials */}
      <Card>
        <Collapsible
          open={openSections.step2}
          onOpenChange={() => toggleSection("step2")}
        >
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge className="w-8 h-8 rounded-full flex items-center justify-center p-0">
                    2
                  </Badge>
                  <div>
                    <CardTitle className="text-left flex items-center gap-2">
                      <Key className="h-5 w-5" />
                      Get Project Credentials
                    </CardTitle>
                    <CardDescription>
                      Find your project URL and API keys
                    </CardDescription>
                  </div>
                </div>
                {openSections.step2 ? (
                  <ChevronDown className="h-5 w-5" />
                ) : (
                  <ChevronRight className="h-5 w-5" />
                )}
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <p className="text-sm">
                  1. In your Supabase project dashboard, go to{" "}
                  <strong>Settings</strong> → <strong>API</strong>
                </p>
                <p className="text-sm">2. Copy the following values:</p>

                <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                  <div>
                    <p className="text-sm font-medium mb-1">Project URL:</p>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-background px-2 py-1 rounded flex-1">
                        https://your-project-id.supabase.co
                      </code>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          copyToClipboard(
                            "https://your-project-id.supabase.co",
                            "Project URL template",
                          )
                        }
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium mb-1">Anon/Public Key:</p>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-background px-2 py-1 rounded flex-1">
                        eyJ...your-anon-key...
                      </code>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          copyToClipboard(
                            "Find this in your Supabase dashboard under Settings > API",
                            "Anon key location",
                          )
                        }
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Step 3: Create Database Schema */}
      <Card>
        <Collapsible
          open={openSections.step3}
          onOpenChange={() => toggleSection("step3")}
        >
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge className="w-8 h-8 rounded-full flex items-center justify-center p-0">
                    3
                  </Badge>
                  <div>
                    <CardTitle className="text-left flex items-center gap-2">
                      <Database className="h-5 w-5" />
                      Create Database Schema
                    </CardTitle>
                    <CardDescription>
                      Set up tables for cases, clients, tasks, and more
                    </CardDescription>
                  </div>
                </div>
                {openSections.step3 ? (
                  <ChevronDown className="h-5 w-5" />
                ) : (
                  <ChevronRight className="h-5 w-5" />
                )}
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <p className="text-sm">
                  1. In your Supabase dashboard, go to{" "}
                  <strong>SQL Editor</strong>
                </p>
                <p className="text-sm">
                  2. Create a new query and paste the following SQL schema:
                </p>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium">Database Schema</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(sqlSchema, "SQL Schema")}
                    >
                      <Copy className="h-3 w-3 mr-1" />
                      Copy SQL
                    </Button>
                  </div>
                  <pre className="text-xs overflow-x-auto bg-background p-3 rounded max-h-48">
                    {sqlSchema}
                  </pre>
                </div>

                <p className="text-sm">
                  3. Click <strong>"Run"</strong> to execute the schema
                </p>
                <p className="text-sm">
                  4. Verify that all tables were created successfully
                </p>
              </div>

              <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
                <p className="text-sm">
                  <strong>Note:</strong> The complete schema is also available
                  in the <code>supabase-schema.sql</code> file in your project
                  root.
                </p>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Step 4: Configure Application */}
      <Card>
        <Collapsible
          open={openSections.step4}
          onOpenChange={() => toggleSection("step4")}
        >
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge className="w-8 h-8 rounded-full flex items-center justify-center p-0">
                    4
                  </Badge>
                  <div>
                    <CardTitle className="text-left flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      Configure Application
                    </CardTitle>
                    <CardDescription>
                      Connect your app to Supabase
                    </CardDescription>
                  </div>
                </div>
                {openSections.step4 ? (
                  <ChevronDown className="h-5 w-5" />
                ) : (
                  <ChevronRight className="h-5 w-5" />
                )}
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <p className="text-sm">
                  1. In the collaboration setup above, enter your:
                </p>
                <div className="ml-4 space-y-1 text-sm">
                  <p>• Supabase Project URL</p>
                  <p>• Supabase Anon Key</p>
                </div>
                <p className="text-sm">
                  2. Click <strong>"Test Connection"</strong> to verify
                  connectivity
                </p>
                <p className="text-sm">
                  3. Click <strong>"Migrate to Supabase"</strong> to upload your
                  existing data
                </p>
                <p className="text-sm">
                  4. Enable <strong>"Real-time Mode"</strong> to start
                  collaboration
                </p>
              </div>

              <div className="bg-green-50 dark:bg-green-950/20 p-4 rounded-lg">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-green-800 dark:text-green-200">
                      You're all set!
                    </p>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Once configured, your team can collaborate in real-time
                      with instant updates across all devices.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Features Overview */}
      <Card>
        <CardHeader>
          <CardTitle>What You'll Get</CardTitle>
          <CardDescription>Real-time collaboration features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Instant Updates</p>
                <p className="text-xs text-muted-foreground">
                  See changes from team members in real-time
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Activity Tracking</p>
                <p className="text-xs text-muted-foreground">
                  Know who changed what and when
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Multi-user Editing</p>
                <p className="text-xs text-muted-foreground">
                  Multiple attorneys working simultaneously
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Cloud Backup</p>
                <p className="text-xs text-muted-foreground">
                  Automatic backup and data security
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
