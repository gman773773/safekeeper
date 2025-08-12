import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar as CalendarIcon,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Users,
  MapPin,
  ArrowLeft,
  Filter,
  Eye,
  Edit,
  Trash2,
  CircleDot,
  Timer,
  User,
  Gavel,
  Phone,
  Video,
  MessageSquare,
  Coffee,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useStoreOrFallback } from "@/lib/storeContext";
import { Task, Case } from "@/lib/dataStore";

// Sample calendar events to prevent crashes
const SAMPLE_EVENTS = [
  {
    id: "1",
    title: "Client Consultation - John Smith",
    type: "consultation",
    date: new Date(),
    time: "10:00 AM",
    duration: "1 hour",
    location: "Office",
    caseId: null,
    priority: "medium",
  },
  {
    id: "2",
    title: "Court Hearing - Motion to Vacate",
    type: "hearing",
    date: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
    time: "2:00 PM",
    duration: "2 hours",
    location: "Superior Court Room 3",
    caseId: "case123",
    priority: "high",
  },
];

const EVENT_TYPES = [
  {
    id: "consultation",
    label: "Consultation",
    icon: Coffee,
    color: "bg-blue-500",
  },
  { id: "hearing", label: "Court Hearing", icon: Gavel, color: "bg-red-500" },
  { id: "meeting", label: "Meeting", icon: Users, color: "bg-green-500" },
  { id: "call", label: "Phone Call", icon: Phone, color: "bg-purple-500" },
  { id: "video", label: "Video Call", icon: Video, color: "bg-orange-500" },
  { id: "task", label: "Task", icon: CheckCircle2, color: "bg-gray-500" },
];

export default function Calendar() {
  const navigate = useNavigate();
  const { currentStore } = useStoreOrFallback();

  // State management
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"month" | "week" | "day">("month");
  const [events, setEvents] = useState(SAMPLE_EVENTS);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [eventType, setEventType] = useState<string>("consultation");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isEventDetailOpen, setIsEventDetailOpen] = useState(false);
  const [isEditingEvent, setIsEditingEvent] = useState(false);

  // Form state for new events
  const [newEvent, setNewEvent] = useState({
    title: "",
    type: "consultation",
    date: "",
    time: "",
    duration: "1",
    location: "",
    description: "",
    caseId: "",
    priority: "medium",
  });

  // Load data safely
  useEffect(() => {
    const loadData = async () => {
      try {
        const [tasksData, casesData, eventsData] = await Promise.all([
          currentStore.getTasks().catch(() => []),
          currentStore.getCases().catch(() => []),
          currentStore.getEvents().catch(() => []),
        ]);
        setTasks(tasksData);
        setCases(casesData);

        // Convert database events to calendar format
        const calendarEvents = eventsData.map((event: any) => ({
          id: event.id,
          title: event.title,
          type: event.eventType || "consultation",
          date: new Date(event.startDate),
          time: event.isAllDay
            ? ""
            : new Date(event.startDate).toTimeString().slice(0, 5),
          duration: event.isAllDay
            ? "24"
            : Math.round(
                (new Date(event.endDate).getTime() -
                  new Date(event.startDate).getTime()) /
                  (1000 * 60 * 60),
              ).toString(),
          location: event.location || "",
          description: event.description || "",
          caseId: event.caseId || "",
          priority: event.priority || "medium",
        }));

        // Combine database events with sample events for now
        setEvents([...SAMPLE_EVENTS, ...calendarEvents]);
        console.log(
          `📅 Loaded ${calendarEvents.length} calendar events from database`,
        );
      } catch (error) {
        console.error("Error loading calendar data:", error);
        // Set fallback data
        setTasks([]);
        setCases([]);
        setEvents(SAMPLE_EVENTS);
      }
    };

    loadData();
  }, [currentStore]);

  // Calendar navigation
  const navigateMonth = (direction: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const navigateWeek = (direction: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + direction * 7);
    setCurrentDate(newDate);
  };

  const navigateDay = (direction: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + direction);
    setCurrentDate(newDate);
  };

  // Event handlers
  const handleEventClick = (event) => {
    setSelectedEvent(event);
    setIsEventDetailOpen(true);
    setIsEditingEvent(false);
  };

  const handleEditEvent = () => {
    setIsEditingEvent(true);
  };

  const handleDeleteEvent = async () => {
    if (!selectedEvent) return;

    const confirmDelete = window.confirm(
      `Are you sure you want to delete this event?\n\n` +
        `Event: ${selectedEvent.title}\n\n` +
        `This action cannot be undone.`,
    );

    if (!confirmDelete) return;

    try {
      // Only try to delete from database if the event has a proper ID (not from SAMPLE_EVENTS)
      if (selectedEvent.id && !selectedEvent.id.toString().includes("sample")) {
        console.log(
          "🗑️ Deleting calendar event from database:",
          selectedEvent.id,
        );
        await currentStore.deleteEvent(selectedEvent.id);
        console.log("✅ Calendar event deleted from database");
      }

      // Remove from local state
      setEvents((prev) => prev.filter((e) => e.id !== selectedEvent.id));
      setIsEventDetailOpen(false);
      setSelectedEvent(null);
      alert("Calendar event deleted successfully!");
    } catch (error) {
      console.error("❌ Error deleting calendar event:", error);
      alert(
        `Failed to delete calendar event: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  };

  const handleUpdateEvent = () => {
    if (!selectedEvent) return;

    // Update the event in local state
    setEvents((prev) =>
      prev.map((e) => (e.id === selectedEvent.id ? selectedEvent : e)),
    );

    setIsEditingEvent(false);
    setIsEventDetailOpen(false);
    console.log("✅ Event updated successfully");
  };

  // Get calendar grid for month view
  const getCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days = [];
    const current = new Date(startDate);

    for (let i = 0; i < 42; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return days;
  };

  // Get events for a specific date
  const getEventsForDate = (date: Date) => {
    return events.filter((event) => {
      const eventDate = new Date(event.date);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  // Get tasks for a specific date
  const getTasksForDate = (date: Date) => {
    return tasks.filter((task) => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate.toDateString() === date.toDateString();
    });
  };

  // Quick event creation
  const createQuickEvent = (type: string) => {
    setEventType(type);
    setNewEvent({
      ...newEvent,
      type,
      title:
        type === "consultation"
          ? "Client Consultation"
          : type === "hearing"
            ? "Court Hearing"
            : "New Event",
      date: selectedDate
        ? selectedDate.toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0],
    });
    setIsCreateEventOpen(true);
  };

  // Handle event creation
  const handleCreateEvent = async () => {
    try {
      // Prepare event data for database
      const startDateTime = `${newEvent.date} ${newEvent.time || "09:00"}`;
      const startDate = new Date(startDateTime);
      const endDate = new Date(
        startDate.getTime() + parseInt(newEvent.duration) * 60 * 60 * 1000,
      );

      const eventData = {
        title: newEvent.title,
        description: newEvent.description || "",
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        isAllDay: !newEvent.time,
        location: newEvent.location || "",
        eventType: newEvent.type,
        caseId: newEvent.caseId || null,
        clientId: null, // Could be derived from case if needed
        createdBy: "Claire H. Kim",
      };

      console.log("📅 Creating calendar event:", eventData);

      // Save to database using the store
      const savedEvent = await currentStore.addEvent(eventData);

      if (savedEvent) {
        console.log("✅ Calendar event saved successfully");

        // Add to local state for immediate UI update
        const displayEvent = {
          ...newEvent,
          id: savedEvent.id,
          date: startDate,
        };
        setEvents((prev) => [...prev, displayEvent]);

        // If this is a task-related event, create a task too
        if (
          newEvent.type === "task" ||
          newEvent.title.toLowerCase().includes("task")
        ) {
          await currentStore.addTask({
            title: newEvent.title,
            description: newEvent.description,
            dueDate: newEvent.date,
            status: "pending",
            priority: newEvent.priority as "low" | "medium" | "high" | "urgent",
            assignedTo: "Claire H. Kim",
            createdBy: "Claire H. Kim",
            caseId: newEvent.caseId || null,
            billable: false,
          });
        }

        alert("Calendar event created successfully!");
      }

      // Reset form
      setNewEvent({
        title: "",
        type: "consultation",
        date: "",
        time: "",
        duration: "1",
        location: "",
        description: "",
        caseId: "",
        priority: "medium",
      });
      setIsCreateEventOpen(false);
    } catch (error) {
      console.error("❌ Error creating calendar event:", error);
      alert(
        `Failed to create calendar event: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  };

  // Render quick action buttons
  const renderQuickActions = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Quick Create
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={() => createQuickEvent("consultation")}
        >
          <Coffee className="h-4 w-4 mr-2" />
          Consultation
        </Button>
        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={() => createQuickEvent("hearing")}
        >
          <Gavel className="h-4 w-4 mr-2" />
          Court Hearing
        </Button>
        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={() => createQuickEvent("meeting")}
        >
          <Users className="h-4 w-4 mr-2" />
          Meeting
        </Button>
        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={() => createQuickEvent("call")}
        >
          <Phone className="h-4 w-4 mr-2" />
          Phone Call
        </Button>
      </CardContent>
    </Card>
  );

  // Render month view
  const renderMonthView = () => {
    const days = getCalendarDays();
    const today = new Date();
    const monthYear = currentDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });

    return (
      <div className="space-y-4">
        {/* Month Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{monthYear}</h2>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth(-1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentDate(new Date())}
            >
              Today
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth(1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Calendar Grid */}
        <Card>
          <CardContent className="p-0">
            {/* Weekday Headers */}
            <div className="grid grid-cols-7 border-b">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div
                  key={day}
                  className="p-2 text-center text-sm font-medium text-gray-500 border-r last:border-r-0"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7">
              {days.map((day, index) => {
                const isToday = day.toDateString() === today.toDateString();
                const isCurrentMonth =
                  day.getMonth() === currentDate.getMonth();
                const dayEvents = getEventsForDate(day);
                const dayTasks = getTasksForDate(day);

                return (
                  <div
                    key={index}
                    className={`min-h-[120px] p-2 border-r border-b last:border-r-0 cursor-pointer hover:bg-gray-50 ${
                      !isCurrentMonth ? "text-gray-400 bg-gray-50" : ""
                    }`}
                    onClick={() => setSelectedDate(day)}
                  >
                    <div
                      className={`flex items-center justify-center w-6 h-6 text-sm ${
                        isToday
                          ? "bg-primary text-primary-foreground rounded-full"
                          : ""
                      }`}
                    >
                      {day.getDate()}
                    </div>

                    {/* Events */}
                    <div className="mt-1 space-y-1">
                      {dayEvents.slice(0, 2).map((event) => {
                        const eventType = EVENT_TYPES.find(
                          (type) => type.id === event.type,
                        );
                        return (
                          <div
                            key={event.id}
                            className={`text-xs p-1 rounded text-white truncate cursor-pointer hover:opacity-80 ${eventType?.color || "bg-gray-500"}`}
                            title={event.title}
                            onClick={() => handleEventClick(event)}
                          >
                            {event.title}
                          </div>
                        );
                      })}

                      {/* Tasks */}
                      {dayTasks.slice(0, 1).map((task) => (
                        <div
                          key={task.id}
                          className="text-xs p-1 rounded bg-orange-100 text-orange-800 truncate"
                          title={task.title}
                        >
                          📋 {task.title}
                        </div>
                      ))}

                      {dayEvents.length + dayTasks.length > 3 && (
                        <div className="text-xs text-gray-500">
                          +{dayEvents.length + dayTasks.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Render upcoming events
  const renderUpcomingEvents = () => {
    const upcomingEvents = [
      ...events,
      ...tasks.map((task) => ({
        id: task.id,
        title: task.title,
        type: "task",
        date: task.dueDate ? new Date(task.dueDate) : new Date(),
        time: "All Day",
        priority: task.priority,
      })),
    ]
      .filter((event) => {
        const eventDate = new Date(event.date);
        return eventDate >= new Date();
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Upcoming Events
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcomingEvents.slice(0, 5).map((event) => {
            const eventType = EVENT_TYPES.find(
              (type) => type.id === event.type,
            );
            const EventIcon = eventType?.icon || CircleDot;

            return (
              <div
                key={event.id}
                className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${eventType?.color || "bg-gray-500"}`}
                >
                  <EventIcon className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium">{event.title}</h4>
                  <p className="text-sm text-gray-500">
                    {new Date(event.date).toLocaleDateString()} at {event.time}
                  </p>
                </div>
                <Badge variant="outline" className="capitalize">
                  {event.priority}
                </Badge>
              </div>
            );
          })}

          {upcomingEvents.length === 0 && (
            <div className="text-center py-4 text-gray-500">
              No upcoming events
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
                <p className="text-sm text-gray-500">
                  Manage appointments, hearings, and deadlines
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center border rounded-lg">
                <Button
                  variant={view === "month" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setView("month")}
                >
                  Month
                </Button>
                <Button
                  variant={view === "week" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setView("week")}
                  disabled
                >
                  Week
                </Button>
                <Button
                  variant={view === "day" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setView("day")}
                  disabled
                >
                  Day
                </Button>
              </div>
              <Dialog
                open={isCreateEventOpen}
                onOpenChange={setIsCreateEventOpen}
              >
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Event
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Create New Event</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title">Title</Label>
                      <Input
                        id="title"
                        value={newEvent.title}
                        onChange={(e) =>
                          setNewEvent({ ...newEvent, title: e.target.value })
                        }
                        placeholder="Event title"
                      />
                    </div>

                    <div>
                      <Label htmlFor="type">Type</Label>
                      <Select
                        value={newEvent.type}
                        onValueChange={(value) =>
                          setNewEvent({ ...newEvent, type: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {EVENT_TYPES.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="date">Date</Label>
                        <Input
                          id="date"
                          type="date"
                          value={newEvent.date}
                          onChange={(e) =>
                            setNewEvent({ ...newEvent, date: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor="time">Time</Label>
                        <Input
                          id="time"
                          type="time"
                          value={newEvent.time}
                          onChange={(e) =>
                            setNewEvent({ ...newEvent, time: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={newEvent.location}
                        onChange={(e) =>
                          setNewEvent({ ...newEvent, location: e.target.value })
                        }
                        placeholder="Meeting location"
                      />
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={newEvent.description}
                        onChange={(e) =>
                          setNewEvent({
                            ...newEvent,
                            description: e.target.value,
                          })
                        }
                        placeholder="Event description"
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setIsCreateEventOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button onClick={handleCreateEvent}>Create Event</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Calendar */}
          <div className="lg:col-span-3">
            {view === "month" && renderMonthView()}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {renderQuickActions()}
            {renderUpcomingEvents()}
          </div>
        </div>
      </div>

      {/* Event Detail Dialog */}
      <Dialog open={isEventDetailOpen} onOpenChange={setIsEventDetailOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              {isEditingEvent ? "Edit Event" : "Event Details"}
            </DialogTitle>
          </DialogHeader>

          {selectedEvent && (
            <div className="space-y-4">
              {isEditingEvent ? (
                <>
                  {/* Edit Form */}
                  <div>
                    <Label htmlFor="edit-title">Title</Label>
                    <Input
                      id="edit-title"
                      value={selectedEvent.title}
                      onChange={(e) =>
                        setSelectedEvent({
                          ...selectedEvent,
                          title: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-description">Description</Label>
                    <Textarea
                      id="edit-description"
                      value={selectedEvent.description || ""}
                      onChange={(e) =>
                        setSelectedEvent({
                          ...selectedEvent,
                          description: e.target.value,
                        })
                      }
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-location">Location</Label>
                    <Input
                      id="edit-location"
                      value={selectedEvent.location || ""}
                      onChange={(e) =>
                        setSelectedEvent({
                          ...selectedEvent,
                          location: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button onClick={handleUpdateEvent} className="flex-1">
                      Save Changes
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsEditingEvent(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  {/* View Details */}
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-semibold text-lg">
                        {selectedEvent.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4" />
                      {new Date(
                        selectedEvent.startDate,
                      ).toLocaleDateString()}{" "}
                      at{" "}
                      {new Date(selectedEvent.startDate).toLocaleTimeString(
                        [],
                        { hour: "2-digit", minute: "2-digit" },
                      )}
                    </div>

                    {selectedEvent.location && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="h-4 w-4" />
                        {selectedEvent.location}
                      </div>
                    )}

                    {selectedEvent.description && (
                      <div>
                        <Label className="text-sm font-medium">
                          Description
                        </Label>
                        <p className="text-sm text-gray-600 mt-1">
                          {selectedEvent.description}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {EVENT_TYPES.find((t) => t.id === selectedEvent.type)
                          ?.label || selectedEvent.type}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button
                      variant="outline"
                      onClick={handleEditEvent}
                      className="flex items-center gap-2"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleDeleteEvent}
                      className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsEventDetailOpen(false)}
                      className="ml-auto"
                    >
                      Close
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
