import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  PlayCircle,
  Clock,
  AlertTriangle,
  Target,
  Users,
  Database,
  Monitor,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EnhancedTasksDeadlines from "./EnhancedTasksDeadlines";
import { EnhancedPersistentTaskManager } from "@/components/ui/EnhancedPersistentTaskManager";

export default function EnhancedTaskTest() {
  const navigate = useNavigate();
  const [testCaseId, setTestCaseId] = useState("test-case-123");
  const [activeTest, setActiveTest] = useState("both");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                  <Monitor className="h-8 w-8 text-blue-600" />
                  Enhanced Task Management Test
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  Test both Enhanced Tasks & Deadlines and Enhanced Persistent
                  Task Manager
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-blue-600">
                Test Case ID: {testCaseId}
              </Badge>
              <Button
                variant="outline"
                onClick={() => navigate("/enhanced-tasks")}
              >
                Go to Enhanced Tasks
              </Button>
            </div>
          </div>

          {/* Test Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-blue-700">✅</div>
                    <div className="text-sm text-blue-600">Enhanced Board</div>
                  </div>
                  <Database className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-green-700">✅</div>
                    <div className="text-sm text-green-600">Inline Editing</div>
                  </div>
                  <Target className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-purple-700">✅</div>
                    <div className="text-sm text-purple-600">Case Timeline</div>
                  </div>
                  <Clock className="h-8 w-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-orange-700">⚠️</div>
                    <div className="text-sm text-orange-600">Persistence</div>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Test Instructions */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Test Instructions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">
                    Enhanced Tasks & Deadlines (Tab 1)
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>
                      • Test Monday.com/ClickUp-style board view with drag &
                      drop columns
                    </li>
                    <li>
                      • Try inline editing by clicking on task titles,
                      descriptions, and fields
                    </li>
                    <li>
                      • Use dropdown menus to change status, priority, and
                      assignee inline
                    </li>
                    <li>
                      • Create new tasks and verify they appear immediately
                    </li>
                    <li>
                      • Test duplicate task functionality and bulk operations
                    </li>
                  </ul>
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">
                    Enhanced Case Timeline (Tab 2)
                  </h4>
                  <ul className="text-sm text-green-800 space-y-1">
                    <li>
                      • Test case-specific task management within timeline view
                    </li>
                    <li>
                      • Verify tasks are properly linked to the test case ID
                    </li>
                    <li>
                      • Try inline editing of task fields directly in the
                      timeline
                    </li>
                    <li>• Test status change buttons and quick actions</li>
                    <li>• Verify task persistence across page refreshes</li>
                  </ul>
                </div>

                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-purple-900 mb-2">
                    Persistence Testing
                  </h4>
                  <ul className="text-sm text-purple-800 space-y-1">
                    <li>
                      • Create tasks and verify they appear in local storage
                      immediately
                    </li>
                    <li>• Check for "Local Only" vs "Saved" badges on tasks</li>
                    <li>• Refresh the page and verify tasks persist</li>
                    <li>
                      • Test auto-save functionality (changes save
                      automatically)
                    </li>
                    <li>• Monitor browser console for save/load logs</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Test Content */}
      <div className="p-6">
        <Tabs
          value={activeTest}
          onValueChange={setActiveTest}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-3 bg-white mb-6">
            <TabsTrigger
              value="enhanced-board"
              className="flex items-center gap-2"
            >
              <Database className="h-4 w-4" />
              Enhanced Board View
            </TabsTrigger>
            <TabsTrigger
              value="case-timeline"
              className="flex items-center gap-2"
            >
              <Clock className="h-4 w-4" />
              Case Timeline Tasks
            </TabsTrigger>
            <TabsTrigger value="both" className="flex items-center gap-2">
              <Monitor className="h-4 w-4" />
              Side by Side
            </TabsTrigger>
          </TabsList>

          <TabsContent value="enhanced-board" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-blue-600" />
                  Enhanced Tasks & Deadlines Test
                </CardTitle>
              </CardHeader>
              <CardContent>
                <EnhancedTasksDeadlines />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="case-timeline" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-green-600" />
                  Enhanced Case Timeline Task Manager Test
                </CardTitle>
              </CardHeader>
              <CardContent>
                <EnhancedPersistentTaskManager
                  caseId={testCaseId}
                  caseName="Test Case - Enhanced Task Management"
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="both" className="mt-0">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5 text-blue-600" />
                    Enhanced Board (Global Tasks)
                  </CardTitle>
                </CardHeader>
                <CardContent className="max-h-[800px] overflow-y-auto">
                  <div className="scale-90 origin-top-left w-[111%]">
                    <EnhancedTasksDeadlines />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-green-600" />
                    Enhanced Timeline (Case Tasks)
                  </CardTitle>
                </CardHeader>
                <CardContent className="max-h-[800px] overflow-y-auto">
                  <EnhancedPersistentTaskManager
                    caseId={testCaseId}
                    caseName="Test Case - Enhanced Task Management"
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
