import { useState, useEffect } from "react";
import {
  BarChart3,
  Users,
  FolderOpen,
  CheckSquare,
  DollarSign,
  TrendingUp,
  Calendar,
  AlertTriangle,
  FileText,
  Clock,
  Scale,
  Shield,
  Gavel,
  Plus,
  Eye,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Timer,
  User,
  Target,
  CheckCircle,
  Zap,
  Activity,
  Briefcase,
  ArrowUpRight,
  Filter,
  TrendingDown,
  AlertCircle,
} from "lucide-react";
import { MetricCard } from "@/components/ui/MetricCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link, useNavigate } from "react-router-dom";
import { useStoreOrFallback } from "@/lib/storeContext";
import { Case, Client, Task, CalendarEvent } from "@/lib/dataStore";
import { CaseCreationModal } from "@/components/ui/CaseCreationModal";

export default function Dashboard() {
  const navigate = useNavigate();
  const { currentStore: dataStore } = useStoreOrFallback();
  const [cases, setCases] = useState<Case[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [documents, setDocuments] = useState([]);
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      if (!dataStore) {
        console.error("❌ DataStore not available");
        return;
      }

      try {
        console.log("🔄 Loading dashboard data...");
        const results = await Promise.allSettled([
          dataStore.getCases(),
          dataStore.getClients(),
          dataStore.getTasks(),
          dataStore.getEvents(),
          dataStore.getDocuments(),
        ]);

        // Extract data from settled promises with fallbacks
        const casesData =
          results[0].status === "fulfilled" ? results[0].value : [];
        const clientsData =
          results[1].status === "fulfilled" ? results[1].value : [];
        const tasksData =
          results[2].status === "fulfilled" ? results[2].value : [];
        const eventsData =
          results[3].status === "fulfilled" ? results[3].value : [];
        const documentsData =
          results[4].status === "fulfilled" ? results[4].value : [];

        // Log any individual failures
        results.forEach((result, index) => {
          const dataTypes = [
            "cases",
            "clients",
            "tasks",
            "events",
            "documents",
          ];
          if (result.status === "rejected") {
            console.warn(
              `⚠️ Failed to load ${dataTypes[index]}:`,
              result.reason,
            );
          }
        });

        setCases(Array.isArray(casesData) ? casesData : []);
        setClients(Array.isArray(clientsData) ? clientsData : []);
        setTasks(Array.isArray(tasksData) ? tasksData : []);
        setEvents(Array.isArray(eventsData) ? eventsData : []);
        setDocuments(Array.isArray(documentsData) ? documentsData : []);

        console.log("✅ Dashboard data loaded successfully", {
          cases: casesData.length,
          clients: clientsData.length,
          tasks: tasksData.length,
          events: eventsData.length,
          documents: documentsData.length,
        });
      } catch (error) {
        let errorMsg = "Unknown error occurred";
        try {
          if (error && typeof error === "object") {
            errorMsg =
              error?.message || error?.toString() || JSON.stringify(error);
          } else if (error) {
            errorMsg = String(error);
          }
        } catch (msgError) {
          errorMsg = "Error occurred but could not be serialized";
        }
        console.error("Error loading dashboard data:", errorMsg);
        console.error("Full error object:", {
          message: error?.message || "N/A",
          details: error?.details || "N/A",
          hint: error?.hint || "N/A",
          code: error?.code || "N/A",
          type: error?.constructor?.name || "Unknown",
        });
        // Set empty arrays as fallback
        setCases([]);
        setClients([]);
        setTasks([]);
        setEvents([]);
        setDocuments([]);
      }
    };

    loadData();

    // Subscribe to real-time updates
    const unsubscribeCases = dataStore.subscribeToCases(setCases);
    const unsubscribeClients = dataStore.subscribeToClients(setClients);
    const unsubscribeTasks = dataStore.subscribeToTasks(setTasks);
    const unsubscribeEvents = dataStore.subscribeToEvents(setEvents);
    const unsubscribeDocuments = dataStore.subscribeToDocuments(setDocuments);

    return () => {
      unsubscribeCases();
      unsubscribeClients();
      unsubscribeTasks();
      unsubscribeEvents();
      unsubscribeDocuments();
    };
  }, [dataStore]);

  // Calculate work inflow metrics
  const today = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(today.getDate() - 7);
  const monthAgo = new Date();
  monthAgo.setDate(today.getDate() - 30);
  const weekFromNow = new Date();
  weekFromNow.setDate(today.getDate() + 7);

  // Case distribution by type
  const idcoCases = cases.filter((c) => c.type === "idco");
  const privateCases = cases.filter((c) => c.type === "private");
  const otherCases = cases.filter(
    (c) => c.type !== "idco" && c.type !== "private",
  );

  // Work inflow metrics
  const newCasesThisWeek = cases.filter((c) => {
    const caseDate = new Date(c.createdDate);
    return caseDate > weekAgo;
  });

  const newCasesThisMonth = cases.filter((c) => {
    const caseDate = new Date(c.createdDate);
    return caseDate > monthAgo;
  });

  const completedCasesThisWeek = cases.filter((c) => {
    return (
      c.status === "completed" &&
      c.lastActivity &&
      new Date(c.lastActivity) > weekAgo
    );
  });

  // Priority-based work tracking
  const criticalTasks = tasks.filter(
    (t) => t.priority === "urgent" && t.status !== "completed",
  );

  const overdueTasks = tasks.filter((t) => {
    if (!t.dueDate || t.status === "completed") return false;
    return new Date(t.dueDate) < today;
  });

  const upcomingDeadlines = cases.filter((c) => {
    if (!c.nextHearing) return false;
    const deadline = new Date(c.nextHearing);
    const daysUntil = Math.ceil(
      (deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
    );
    return daysUntil >= 0 && daysUntil <= 7;
  });

  // Workload analytics
  const activeStaff = ["Claire H. Kim", "Brad", "Kyana", "Itzel", "Adrianna"];
  const staffWorkload = activeStaff.map((staff) => {
    const staffCases = cases.filter((c) => c.assignedAttorney === staff);
    const staffTasks = tasks.filter(
      (t) => t.assignedTo === staff && t.status !== "completed",
    );
    return {
      name: staff,
      cases: staffCases.length,
      tasks: staffTasks.length,
      totalWorkload: staffCases.length + staffTasks.length,
    };
  });

  // Recent activity with better context
  const recentActivity = [
    ...newCasesThisWeek.slice(0, 3).map((case_) => ({
      id: case_.id,
      type: "case",
      action: "New case intake",
      title: case_.caseTitle,
      subtitle: `${case_.clientName} • ${case_.type?.toUpperCase()}`,
      time: new Date(case_.createdDate),
      priority: case_.priority,
      status: case_.status,
      link: `/cases/${case_.id}`,
    })),
    ...completedCasesThisWeek.slice(0, 2).map((case_) => ({
      id: case_.id,
      type: "completion",
      action: "Case completed",
      title: case_.caseTitle,
      subtitle: `${case_.clientName} • ${case_.type?.toUpperCase()}`,
      time: new Date(case_.lastActivity),
      priority: case_.priority,
      status: case_.status,
      link: `/cases/${case_.id}`,
    })),
    ...tasks
      .filter(
        (t) =>
          t.status === "completed" &&
          new Date(t.completedDate || t.lastUpdated) > weekAgo,
      )
      .slice(0, 2)
      .map((task) => ({
        id: task.id,
        type: "task",
        action: "Task completed",
        title: task.title,
        subtitle: `Assigned to ${task.assignedTo}`,
        time: new Date(task.completedDate || task.lastUpdated),
        priority: task.priority,
        status: task.status,
        link: "/tasks",
      })),
  ]
    .sort((a, b) => b.time.getTime() - a.time.getTime())
    .slice(0, 8);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "case":
        return <Plus className="h-4 w-4 text-blue-500" />;
      case "completion":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "task":
        return <CheckSquare className="h-4 w-4 text-purple-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "text-red-600";
      case "high":
        return "text-orange-600";
      case "medium":
        return "text-yellow-600";
      default:
        return "text-green-600";
    }
  };

  const formatTimeAgo = (date: Date) => {
    const diffInHours = Math.floor(
      (today.getTime() - date.getTime()) / (1000 * 60 * 60),
    );
    if (diffInHours < 24) {
      return diffInHours <= 1 ? "1 hour ago" : `${diffInHours} hours ago`;
    }
    const diffInDays = Math.floor(diffInHours / 24);
    return diffInDays === 1 ? "1 day ago" : `${diffInDays} days ago`;
  };

  const totalCriticalAlerts =
    criticalTasks.length + overdueTasks.length + upcomingDeadlines.length;

  return (
    <div className="space-y-6 p-6">
      {/* Header with Inflow Summary */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Claire H. Kim Law Practice
          </h1>
          <p className="text-muted-foreground">
            Case management dashboard • {newCasesThisWeek.length} new cases this
            week
          </p>
        </div>
        <div className="flex items-center gap-3">
          {totalCriticalAlerts > 0 && (
            <Badge variant="destructive" className="px-3 py-1 animate-pulse">
              <AlertTriangle className="h-4 w-4 mr-1" />
              {totalCriticalAlerts} urgent items
            </Badge>
          )}
          <Button onClick={() => navigate("/cases")} variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            New Case
          </Button>
          <Button onClick={() => navigate("/tasks")}>
            <CheckSquare className="h-4 w-4 mr-2" />
            New Task
          </Button>
        </div>
      </div>

      {/* Work Inflow Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Cases This Week"
          value={newCasesThisWeek.length}
          change={`+${Math.max(0, newCasesThisWeek.length - 1)}`}
          trend="up"
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <MetricCard
          title="Active Cases"
          value={
            cases.filter(
              (c) => c.status !== "closed" && c.status !== "completed",
            ).length
          }
          subtitle={`${cases.length} total • ${newCasesThisWeek.length} new this week`}
          icon={<FolderOpen className="h-4 w-4" />}
          trend={newCasesThisWeek.length > 0 ? "up" : "neutral"}
          change={
            newCasesThisWeek.length > 0
              ? `+${newCasesThisWeek.length} this week`
              : undefined
          }
        />
        <MetricCard
          title="Pending Tasks"
          value={tasks.filter((t) => t.status !== "completed").length}
          subtitle={`${criticalTasks.length} urgent • ${tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date()).length} overdue`}
          icon={<Timer className="h-4 w-4" />}
          trend={criticalTasks.length > 0 ? "down" : "up"}
          change={
            criticalTasks.length > 0
              ? `${criticalTasks.length} urgent`
              : "On track"
          }
        />
        <MetricCard
          title="Total Revenue"
          value={`$${cases.reduce((sum, c) => sum + (c.totalBilled || 0), 0).toLocaleString()}`}
          subtitle={`$${(clients.reduce((sum, c) => sum + (c.outstandingBalance || 0), 0) + cases.reduce((sum, c) => sum + (c.outstandingBalance || 0), 0)).toLocaleString()} outstanding`}
          icon={<DollarSign className="h-4 w-4" />}
          trend={
            clients.reduce((sum, c) => sum + (c.outstandingBalance || 0), 0) +
              cases.reduce((sum, c) => sum + (c.outstandingBalance || 0), 0) ===
            0
              ? "up"
              : "neutral"
          }
        />
        <MetricCard
          title="Client Portfolio"
          value={clients.length}
          subtitle={`${clients.filter((c) => c.status === "active").length} active • ${clients.filter((c) => c.status === "prospective").length} prospects`}
          icon={<Users className="h-4 w-4" />}
          trend="up"
          change={`${clients.filter((c) => new Date(c.createdDate) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length} new this week`}
        />
      </div>

      {/* Case Type Distribution & Quick Access */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Case Distribution */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Case Portfolio Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div
                className="p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => navigate("/motion-to-vacate/idco")}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-blue-600" />
                    <span className="font-medium">IDCO Cases</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-400" />
                </div>
                <div className="text-2xl font-bold text-blue-600">
                  {idcoCases.length}
                </div>
                <div className="text-sm text-gray-500">
                  {idcoCases.filter((c) => c.status === "active").length} active
                </div>
              </div>

              <div
                className="p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => navigate("/motion-to-vacate/private")}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Scale className="h-5 w-5 text-purple-600" />
                    <span className="font-medium">Private Cases</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-400" />
                </div>
                <div className="text-2xl font-bold text-purple-600">
                  {privateCases.length}
                </div>
                <div className="text-sm text-gray-500">
                  $
                  {privateCases
                    .reduce((sum, c) => sum + (c.totalBilled || 0), 0)
                    .toLocaleString()}{" "}
                  billed
                </div>
              </div>

              <div
                className="p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => navigate("/other-cases")}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Other Cases</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-400" />
                </div>
                <div className="text-2xl font-bold text-green-600">
                  {otherCases.length}
                </div>
                <div className="text-sm text-gray-500">
                  {otherCases.filter((c) => c.status === "active").length}{" "}
                  active
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate("/cases")}
              >
                <Eye className="h-4 w-4 mr-2" />
                View All Cases Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Critical Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Critical Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {overdueTasks.length > 0 && (
                <div className="flex items-center gap-3 p-2 bg-red-50 rounded-lg">
                  <XCircle className="h-4 w-4 text-red-500" />
                  <div className="flex-1">
                    <div className="font-medium text-sm">Overdue Tasks</div>
                    <div className="text-xs text-gray-600">
                      {overdueTasks.length} tasks need attention
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/tasks")}
                  >
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              )}

              {upcomingDeadlines.length > 0 && (
                <div className="flex items-center gap-3 p-2 bg-orange-50 rounded-lg">
                  <Clock className="h-4 w-4 text-orange-500" />
                  <div className="flex-1">
                    <div className="font-medium text-sm">
                      Upcoming Deadlines
                    </div>
                    <div className="text-xs text-gray-600">
                      {upcomingDeadlines.length} cases due this week
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/calendar")}
                  >
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              )}

              {criticalTasks.length > 0 && (
                <div className="flex items-center gap-3 p-2 bg-red-50 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-red-500" />
                  <div className="flex-1">
                    <div className="font-medium text-sm">Urgent Tasks</div>
                    <div className="text-xs text-gray-600">
                      {criticalTasks.length} high priority items
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/tasks")}
                  >
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              )}

              {totalCriticalAlerts === 0 && (
                <div className="text-center py-4">
                  <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <div className="text-sm font-medium">All caught up!</div>
                  <div className="text-xs text-gray-600">
                    No critical alerts
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Work Inflow & Team Performance */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Work Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Recent Work Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                    onClick={() => navigate(activity.link)}
                  >
                    <div className="mt-1">{getActivityIcon(activity.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {activity.action}
                        </span>
                        {activity.priority && (
                          <Badge
                            variant="outline"
                            className={`text-xs ${getPriorityColor(activity.priority)}`}
                          >
                            {activity.priority}
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-gray-900 truncate">
                        {activity.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        {activity.subtitle}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400 whitespace-nowrap">
                      {formatTimeAgo(activity.time)}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Activity className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <div className="text-sm">No recent activity</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Team Workload */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Team Workload
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {staffWorkload.map((staff) => (
                <div key={staff.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{staff.name}</span>
                    <span className="text-xs text-gray-500">
                      {staff.cases} cases, {staff.tasks} tasks
                    </span>
                  </div>
                  <Progress
                    value={Math.min(100, (staff.totalWorkload / 20) * 100)}
                    className="h-2"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Task and Calendar Snapshots */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Tasks Widget */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5" />
              Pending Tasks
              <Badge variant="secondary" className="ml-2">
                {tasks.filter((t) => t.status !== "completed").length}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/tasks")}
                className="ml-auto"
              >
                View All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tasks
                .filter((t) => t.status !== "completed")
                .sort((a, b) => {
                  // Sort by priority (urgent first) and then by due date
                  const priorityOrder = {
                    urgent: 4,
                    high: 3,
                    medium: 2,
                    low: 1,
                  };
                  const aPriority =
                    priorityOrder[a.priority as keyof typeof priorityOrder] ||
                    0;
                  const bPriority =
                    priorityOrder[b.priority as keyof typeof priorityOrder] ||
                    0;

                  if (aPriority !== bPriority) {
                    return bPriority - aPriority; // Higher priority first
                  }

                  // If same priority, sort by due date (earliest first)
                  if (a.dueDate && b.dueDate) {
                    return (
                      new Date(a.dueDate).getTime() -
                      new Date(b.dueDate).getTime()
                    );
                  }
                  return 0;
                })
                .slice(0, 5)
                .map((task) => {
                  const isOverdue =
                    task.dueDate && new Date(task.dueDate) < new Date();
                  const daysUntilDue = task.dueDate
                    ? Math.ceil(
                        (new Date(task.dueDate).getTime() -
                          new Date().getTime()) /
                          (1000 * 60 * 60 * 24),
                      )
                    : null;

                  return (
                    <div
                      key={task.id}
                      className={`flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors ${
                        isOverdue ? "border-red-200 bg-red-50" : ""
                      }`}
                      onClick={() => navigate("/tasks")}
                    >
                      <div
                        className={`w-3 h-3 rounded-full ${
                          task.priority === "urgent"
                            ? "bg-red-500"
                            : task.priority === "high"
                              ? "bg-orange-500"
                              : task.priority === "medium"
                                ? "bg-yellow-500"
                                : "bg-green-500"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">
                          {task.title}
                        </div>
                        <div className="text-xs text-gray-500">
                          Assigned to{" "}
                          <span className="font-medium">{task.assignedTo}</span>
                          {task.dueDate && (
                            <span
                              className={
                                isOverdue ? "text-red-600 font-medium" : ""
                              }
                            >
                              {" "}
                              • Due:{" "}
                              {new Date(task.dueDate).toLocaleDateString()}
                              {daysUntilDue !== null && (
                                <span
                                  className={`ml-1 ${isOverdue ? "text-red-600" : daysUntilDue <= 3 ? "text-orange-600" : ""}`}
                                >
                                  (
                                  {isOverdue
                                    ? `${Math.abs(daysUntilDue)} days overdue`
                                    : `${daysUntilDue} days left`}
                                  )
                                </span>
                              )}
                            </span>
                          )}
                        </div>
                        {task.caseId && (
                          <div className="text-xs text-blue-600 mt-1">
                            Case:{" "}
                            {cases.find((c) => c.id === task.caseId)
                              ?.caseTitle || task.caseId}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge
                          variant={
                            task.status === "in-progress"
                              ? "default"
                              : "secondary"
                          }
                          className="text-xs"
                        >
                          {task.status}
                        </Badge>
                        {task.priority === "urgent" && (
                          <Badge variant="destructive" className="text-xs">
                            URGENT
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              {tasks.filter((t) => t.status !== "completed").length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <CheckSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No pending tasks</p>
                  <p className="text-xs mt-1">
                    Create tasks to track your work
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events Widget */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Events
              <Badge variant="secondary" className="ml-2">
                {
                  events.filter(
                    (event) => new Date(event.startDate) > new Date(),
                  ).length
                }
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/calendar")}
                className="ml-auto"
              >
                View All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {events
                .filter((event) => new Date(event.startDate) > new Date())
                .sort(
                  (a, b) =>
                    new Date(a.startDate).getTime() -
                    new Date(b.startDate).getTime(),
                )
                .slice(0, 5)
                .map((event) => {
                  const eventDate = new Date(event.startDate);
                  const today = new Date();
                  const isToday =
                    eventDate.toDateString() === today.toDateString();
                  const isTomorrow =
                    eventDate.toDateString() ===
                    new Date(
                      today.getTime() + 24 * 60 * 60 * 1000,
                    ).toDateString();
                  const daysUntil = Math.ceil(
                    (eventDate.getTime() - today.getTime()) /
                      (1000 * 60 * 60 * 24),
                  );

                  return (
                    <div
                      key={event.id}
                      className={`flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors ${
                        isToday ? "border-blue-200 bg-blue-50" : ""
                      }`}
                      onClick={() => navigate("/calendar")}
                    >
                      <div
                        className={`w-3 h-3 rounded-full ${
                          event.type === "court-date"
                            ? "bg-red-500"
                            : event.type === "deadline"
                              ? "bg-orange-500"
                              : event.type === "meeting"
                                ? "bg-blue-500"
                                : event.type === "consultation"
                                  ? "bg-green-500"
                                  : "bg-gray-500"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">
                          {event.title}
                        </div>
                        <div className="text-xs text-gray-500">
                          {isToday ? (
                            <span className="font-medium text-blue-600">
                              Today
                            </span>
                          ) : isTomorrow ? (
                            <span className="font-medium text-orange-600">
                              Tomorrow
                            </span>
                          ) : (
                            <span>{eventDate.toLocaleDateString()}</span>
                          )}{" "}
                          at{" "}
                          {eventDate.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {event.location && <span> • {event.location}</span>}
                        </div>
                        {event.caseId && (
                          <div className="text-xs text-blue-600 mt-1">
                            Case:{" "}
                            {cases.find((c) => c.id === event.caseId)
                              ?.caseTitle || event.caseId}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge
                          variant={
                            event.type === "court-date"
                              ? "destructive"
                              : event.type === "deadline"
                                ? "secondary"
                                : "outline"
                          }
                          className="text-xs"
                        >
                          {event.type?.replace("-", " ") || "Event"}
                        </Badge>
                        {isToday && (
                          <Badge variant="default" className="text-xs">
                            TODAY
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              {events.filter((event) => new Date(event.startDate) > new Date())
                .length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No upcoming events</p>
                  <p className="text-xs mt-1">
                    Schedule court dates, meetings, and deadlines
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Quick Info */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Cases */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Recent Cases
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/cases")}
                className="ml-auto"
              >
                View All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {cases
                .sort(
                  (a, b) =>
                    new Date(b.createdDate || b.lastActivity).getTime() -
                    new Date(a.createdDate || a.lastActivity).getTime(),
                )
                .slice(0, 4)
                .map((case_) => (
                  <div
                    key={case_.id}
                    className="flex items-center gap-3 p-2 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/cases/${case_.id}`)}
                  >
                    <div
                      className={`w-2 h-2 rounded-full ${
                        case_.type === "idco"
                          ? "bg-blue-500"
                          : case_.type === "private"
                            ? "bg-green-500"
                            : "bg-gray-500"
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">
                        {case_.caseTitle}
                      </div>
                      <div className="text-xs text-gray-500">
                        {case_.clientName} • {case_.type.toUpperCase()}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {case_.status}
                    </Badge>
                  </div>
                ))}
              {cases.length === 0 && (
                <div className="text-center text-gray-500 py-4">
                  <FileText className="h-6 w-6 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No cases yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Clients */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Recent Clients
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/clients")}
                className="ml-auto"
              >
                View All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {clients
                .sort(
                  (a, b) =>
                    new Date(b.createdDate).getTime() -
                    new Date(a.createdDate).getTime(),
                )
                .slice(0, 4)
                .map((client) => (
                  <div
                    key={client.id}
                    className="flex items-center gap-3 p-2 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/clients/${client.id}`)}
                  >
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <span className="text-xs font-medium">
                        {client.firstName?.[0] || client.fullName?.[0] || "C"}
                        {client.lastName?.[0] || client.fullName?.[1] || "L"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">
                        {client.fullName ||
                          `${client.firstName} ${client.lastName}` ||
                          "Unknown Client"}
                      </div>
                      <div className="text-xs text-gray-500">
                        {client.totalCases || 0} cases • {client.status}
                      </div>
                    </div>
                    {client.outstandingBalance &&
                      client.outstandingBalance > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          ${client.outstandingBalance.toLocaleString()}
                        </Badge>
                      )}
                  </div>
                ))}
              {clients.length === 0 && (
                <div className="text-center text-gray-500 py-4">
                  <Users className="h-6 w-6 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No clients yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Quick Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Active Cases</span>
                <span className="font-semibold">
                  {
                    cases.filter(
                      (c) => c.status !== "closed" && c.status !== "completed",
                    ).length
                  }
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Urgent Tasks</span>
                <span className="font-semibold text-red-600">
                  {
                    tasks.filter(
                      (t) =>
                        t.priority === "urgent" && t.status !== "completed",
                    ).length
                  }
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">
                  This Week's Events
                </span>
                <span className="font-semibold">
                  {
                    events.filter((e) => {
                      const eventDate = new Date(e.startDate);
                      const now = new Date();
                      const weekStart = new Date(
                        now.setDate(now.getDate() - now.getDay()),
                      );
                      const weekEnd = new Date(
                        weekStart.getTime() + 7 * 24 * 60 * 60 * 1000,
                      );
                      return eventDate >= weekStart && eventDate <= weekEnd;
                    }).length
                  }
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Revenue</span>
                <span className="font-semibold text-green-600">
                  $
                  {cases
                    .reduce((sum, c) => sum + (c.totalBilled || 0), 0)
                    .toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Outstanding</span>
                <span className="font-semibold text-orange-600">
                  $
                  {(
                    clients.reduce(
                      (sum, c) => sum + (c.outstandingBalance || 0),
                      0,
                    ) +
                    cases.reduce(
                      (sum, c) => sum + (c.outstandingBalance || 0),
                      0,
                    )
                  ).toLocaleString()}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <Button
              variant="outline"
              onClick={() => navigate("/clients")}
              className="justify-start"
            >
              <Users className="h-4 w-4 mr-2" />
              Manage Clients
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/documents")}
              className="justify-start"
            >
              <FileText className="h-4 w-4 mr-2" />
              Document Center
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/calendar")}
              className="justify-start"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Calendar & Events
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/analytics")}
              className="justify-start"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics & Reports
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <CaseCreationModal
        isOpen={isNewCaseModalOpen}
        onClose={() => setIsNewCaseModalOpen(false)}
        caseType="general"
        onCaseCreated={(newCase) => {
          console.log("New case created, refreshing data:", newCase);
          window.location.reload();
        }}
      />
    </div>
  );
}
