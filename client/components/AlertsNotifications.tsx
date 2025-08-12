import { useState, useEffect } from "react";
import {
  AlertTriangle,
  Clock,
  CheckCircle2,
  FileText,
  Calendar,
  Users,
  X,
  Bell,
  Eye,
  EyeOff,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStoreOrFallback } from "@/lib/storeContext";

interface AlertsNotificationsProps {
  isMinimized?: boolean;
  onToggleMinimize?: () => void;
}

export default function AlertsNotifications({
  isMinimized = false,
  onToggleMinimize,
}: AlertsNotificationsProps) {
  const { currentStore: dataStore } = useStoreOrFallback();
  const [tasks, setTasks] = useState([]);
  const [cases, setCases] = useState([]);
  const [events, setEvents] = useState([]);
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [tasksData, casesData, eventsData, documentsData] =
          await Promise.all([
            dataStore.getTasks(),
            dataStore.getCases(),
            dataStore.getEvents(),
            dataStore.getDocuments(),
          ]);
        setTasks(tasksData);
        setCases(casesData);
        setEvents(eventsData);
        setDocuments(documentsData);
      } catch (error) {
        const errorMsg =
          typeof error === "object"
            ? error?.message || JSON.stringify(error)
            : String(error);
        console.error("Error loading notification data:", errorMsg);
      }
    };

    loadData();
    const unsubscribeTasks = dataStore.subscribeToTasks(setTasks);
    const unsubscribeCases = dataStore.subscribeToCases(setCases);
    const unsubscribeEvents = dataStore.subscribeToEvents(setEvents);
    const unsubscribeDocuments = dataStore.subscribeToDocuments(setDocuments);

    return () => {
      unsubscribeTasks();
      unsubscribeCases();
      unsubscribeEvents();
      unsubscribeDocuments();
    };
  }, [dataStore]);

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 7);

  // Calculate critical alerts
  const overdueTasks = tasks.filter(
    (task) =>
      task.dueDate &&
      new Date(task.dueDate) < today &&
      task.status !== "completed",
  );

  const overdueDeadlines = cases.filter(
    (case_) => case_.deadline && new Date(case_.deadline) < today,
  );

  const urgentTasks = tasks.filter(
    (task) => task.priority === "urgent" && task.status !== "completed",
  );

  const dueTodayTasks = tasks.filter(
    (task) =>
      task.dueDate &&
      new Date(task.dueDate).toDateString() === today.toDateString() &&
      task.status !== "completed",
  );

  const dueTomorrowTasks = tasks.filter(
    (task) =>
      task.dueDate &&
      new Date(task.dueDate).toDateString() === tomorrow.toDateString() &&
      task.status !== "completed",
  );

  const upcomingCourtDates = events.filter(
    (event) =>
      event.type === "court-date" &&
      new Date(event.startDate) >= today &&
      new Date(event.startDate) <= nextWeek,
  );

  const recentDocuments = documents
    .filter((doc) => {
      const uploadDate = new Date(doc.uploadedDate);
      const threeDaysAgo = new Date(today);
      threeDaysAgo.setDate(today.getDate() - 3);
      return uploadDate >= threeDaysAgo;
    })
    .slice(0, 5);

  const inProgressTasks = tasks.filter((task) => task.status === "in-progress");

  const totalCriticalAlerts =
    overdueTasks.length + overdueDeadlines.length + urgentTasks.length;
  const totalActiveItems =
    dueTodayTasks.length + dueTomorrowTasks.length + inProgressTasks.length;

  if (isMinimized) {
    return (
      <Card
        className={`fixed bottom-4 right-4 w-16 h-16 z-50 ${totalCriticalAlerts > 0 ? "border-red-300 bg-red-50" : ""}`}
      >
        <CardContent className="p-0 flex items-center justify-center h-full">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleMinimize}
            className="relative w-full h-full"
          >
            <Bell
              className={`h-6 w-6 ${totalCriticalAlerts > 0 ? "text-red-600 animate-pulse" : "text-muted-foreground"}`}
            />
            {totalCriticalAlerts > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
              >
                {totalCriticalAlerts}
              </Badge>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="fixed bottom-4 right-4 w-96 max-h-[80vh] overflow-hidden z-50 shadow-xl">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Activity Center
            {totalCriticalAlerts > 0 && (
              <Badge variant="destructive" className="ml-2">
                {totalCriticalAlerts} urgent
              </Badge>
            )}
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onToggleMinimize}>
            <EyeOff className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 max-h-96 overflow-y-auto">
        {/* Critical Alerts */}
        {totalCriticalAlerts > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-red-700 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Critical Alerts ({totalCriticalAlerts})
            </h4>

            {overdueTasks.map((task, index) => (
              <div
                key={`overdue-task-${index}`}
                className="p-2 bg-red-50 border border-red-200 rounded text-sm"
              >
                <div className="font-medium text-red-800">Overdue Task</div>
                <div className="text-red-700">{task.title}</div>
                <div className="text-xs text-red-600">
                  Due: {new Date(task.dueDate).toLocaleDateString()} •{" "}
                  {task.assignedTo}
                </div>
              </div>
            ))}

            {overdueDeadlines.map((case_, index) => (
              <div
                key={`overdue-deadline-${index}`}
                className="p-2 bg-red-50 border border-red-200 rounded text-sm"
              >
                <div className="font-medium text-red-800">
                  Overdue Case Deadline
                </div>
                <div className="text-red-700">{case_.caseTitle}</div>
                <div className="text-xs text-red-600">
                  Due: {new Date(case_.deadline).toLocaleDateString()} •{" "}
                  {case_.assignedAttorney}
                </div>
              </div>
            ))}

            {urgentTasks.map((task, index) => (
              <div
                key={`urgent-task-${index}`}
                className="p-2 bg-orange-50 border border-orange-200 rounded text-sm"
              >
                <div className="font-medium text-orange-800">Urgent Task</div>
                <div className="text-orange-700">{task.title}</div>
                <div className="text-xs text-orange-600">
                  {task.dueDate
                    ? `Due: ${new Date(task.dueDate).toLocaleDateString()}`
                    : "No due date"}{" "}
                  • {task.assignedTo}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Today's Items */}
        {dueTodayTasks.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-blue-700 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Due Today ({dueTodayTasks.length})
            </h4>
            {dueTodayTasks.slice(0, 3).map((task, index) => (
              <div
                key={`today-${index}`}
                className="p-2 bg-blue-50 border border-blue-200 rounded text-sm"
              >
                <div className="font-medium text-blue-800">{task.title}</div>
                <div className="text-xs text-blue-600">{task.assignedTo}</div>
              </div>
            ))}
            {dueTodayTasks.length > 3 && (
              <div className="text-xs text-muted-foreground">
                +{dueTodayTasks.length - 3} more
              </div>
            )}
          </div>
        )}

        {/* Tomorrow's Items */}
        {dueTomorrowTasks.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-yellow-700 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Due Tomorrow ({dueTomorrowTasks.length})
            </h4>
            {dueTomorrowTasks.slice(0, 2).map((task, index) => (
              <div
                key={`tomorrow-${index}`}
                className="p-2 bg-yellow-50 border border-yellow-200 rounded text-sm"
              >
                <div className="font-medium text-yellow-800">{task.title}</div>
                <div className="text-xs text-yellow-600">{task.assignedTo}</div>
              </div>
            ))}
            {dueTomorrowTasks.length > 2 && (
              <div className="text-xs text-muted-foreground">
                +{dueTomorrowTasks.length - 2} more
              </div>
            )}
          </div>
        )}

        {/* Upcoming Court Dates */}
        {upcomingCourtDates.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-purple-700 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Court Dates (Next 7 Days)
            </h4>
            {upcomingCourtDates.map((event, index) => (
              <div
                key={`court-${index}`}
                className="p-2 bg-purple-50 border border-purple-200 rounded text-sm"
              >
                <div className="font-medium text-purple-800">{event.title}</div>
                <div className="text-xs text-purple-600">
                  {new Date(event.startDate).toLocaleDateString()} at{" "}
                  {new Date(event.startDate).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
                {event.location && (
                  <div className="text-xs text-purple-600">
                    {event.location}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Active Work */}
        {inProgressTasks.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-green-700 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Currently Working On ({inProgressTasks.length})
            </h4>
            {inProgressTasks.slice(0, 3).map((task, index) => (
              <div
                key={`progress-${index}`}
                className="p-2 bg-green-50 border border-green-200 rounded text-sm"
              >
                <div className="font-medium text-green-800">{task.title}</div>
                <div className="text-xs text-green-600">{task.assignedTo}</div>
              </div>
            ))}
            {inProgressTasks.length > 3 && (
              <div className="text-xs text-muted-foreground">
                +{inProgressTasks.length - 3} more
              </div>
            )}
          </div>
        )}

        {/* Recent Documents */}
        {recentDocuments.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-gray-700 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Recently Added Documents
            </h4>
            {recentDocuments.slice(0, 3).map((doc, index) => (
              <div
                key={`doc-${index}`}
                className="p-2 bg-gray-50 border border-gray-200 rounded text-sm"
              >
                <div className="font-medium text-gray-800">{doc.title}</div>
                <div className="text-xs text-gray-600">
                  {new Date(doc.uploadedDate).toLocaleDateString()} •{" "}
                  {doc.uploadedBy}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {totalCriticalAlerts === 0 &&
          totalActiveItems === 0 &&
          recentDocuments.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle2 className="h-8 w-8 mx-auto mb-2" />
              <p className="font-medium">All caught up!</p>
              <p className="text-sm">
                No urgent items need attention right now.
              </p>
            </div>
          )}
      </CardContent>
    </Card>
  );
}
