import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Filter,
  Download,
  Plus,
  Grid,
  List,
  Calendar,
  Clock,
  User,
  FileText,
  AlertTriangle,
  CheckCircle,
  Eye,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Bug,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CaseCreationModal } from "@/components/ui/CaseCreationModal";
import { EnhancedCaseCreationModal } from "@/components/ui/EnhancedCaseCreationModal";
import { useCaseRefresh } from "@/hooks/useCaseRefresh";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStoreOrFallback } from "@/lib/storeContext";
import { Case } from "@/lib/dataStore";
import { testDatabaseConnectivity } from "@/lib/supabaseStore";
import { SupabaseConnectionTest } from "@/components/SupabaseConnectionTest";
import { SupabaseDiagnostics } from "@/components/SupabaseDiagnostics";

const CASE_TYPES = [
  { value: "all", label: "All Cases", color: "bg-gray-100" },
  {
    value: "motion-to-vacate",
    label: "Motion to Vacate",
    color: "bg-blue-100",
  },
  {
    value: "motion-to-reopen",
    label: "Motion to Reopen",
    color: "bg-green-100",
  },
  {
    value: "removal-proceedings",
    label: "Removal Proceedings",
    color: "bg-red-100",
  },
  { value: "u-visa", label: "U Visa", color: "bg-purple-100" },
  { value: "uscis-filings", label: "USCIS Filings", color: "bg-yellow-100" },
];

const COURTS = [
  { value: "all", label: "All Courts" },
  { value: "federal-court", label: "Federal Court" },
  { value: "state-court", label: "State Court" },
];

const QUICK_FILTERS = [
  {
    id: "due-this-week",
    label: "Due this week",
    color: "bg-orange-100 text-orange-800",
  },
  {
    id: "high-priority",
    label: "High priority",
    color: "bg-red-100 text-red-800",
  },
  {
    id: "immigration-cases",
    label: "Immigration cases",
    color: "bg-blue-100 text-blue-800",
  },
  { id: "my-cases", label: "My cases", color: "bg-green-100 text-green-800" },
];

export default function AllCasesDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentStore } = useStoreOrFallback();

  const {
    cases: allCases,
    loading,
    refreshCases,
    lastUpdated,
  } = useCaseRefresh();
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCaseType, setSelectedCaseType] = useState("all");
  const [selectedCourt, setSelectedCourt] = useState("all");
  const [selectedQuickFilter, setSelectedQuickFilter] = useState<string | null>(
    null,
  );
  const [sortField, setSortField] = useState<string>("created_date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEnhancedCreateModalOpen, setIsEnhancedCreateModalOpen] =
    useState(false);

  // Remove inline editing states - editing happens in case details

  // Hook-based data loading - no need for manual loadData function

  // Simple refresh function using the hook
  const triggerRefresh = () => {
    console.log("🔄 Manual refresh triggered");
    refreshCases();
  };

  // Clear navigation state if present
  useEffect(() => {
    // Only navigate if there's actually refresh state to clear
    if (location.state?.refresh) {
      console.log("🔄 Clearing refresh state from navigation");
      navigate(location.pathname, { replace: true, state: {} });
    }

    // Clear any refresh flags
    localStorage.removeItem("caseDataUpdated");
  }, [location.state?.refresh, navigate]); // More specific dependency array

  // Auto-refresh when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        const refreshFlag = localStorage.getItem("caseDataUpdated");
        if (refreshFlag) {
          console.log("🔄 Found refresh flag - updating data");
          refreshCases();
          localStorage.removeItem("caseDataUpdated");
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [refreshCases]);

  // Filter and sort cases
  const filteredAndSortedCases = React.useMemo(() => {
    let filtered = allCases.filter((case_) => {
      // Search filter
      const matchesSearch =
        !searchTerm ||
        [
          case_.clientName,
          case_.caseTitle,
          case_.id,
          case_.assignedAttorney,
          case_.type,
        ].some((field) =>
          field?.toLowerCase().includes(searchTerm.toLowerCase()),
        );

      // Case type filter
      const matchesCaseType =
        selectedCaseType === "all" ||
        (selectedCaseType === "motion-to-vacate" &&
          (case_.type === "idco" || case_.type === "private")) ||
        case_.type === selectedCaseType;

      // Quick filters
      let matchesQuickFilter = true;
      if (selectedQuickFilter) {
        switch (selectedQuickFilter) {
          case "due-this-week":
            if (case_.nextHearing) {
              const deadline = new Date(case_.nextHearing);
              const now = new Date();
              const daysUntil = Math.ceil(
                (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
              );
              matchesQuickFilter = daysUntil >= 0 && daysUntil <= 7;
            } else {
              matchesQuickFilter = false;
            }
            break;
          case "high-priority":
            matchesQuickFilter =
              case_.priority === "high" || case_.priority === "urgent";
            break;
          case "immigration-cases":
            matchesQuickFilter =
              case_.type === "idco" || case_.type === "private";
            break;
          case "my-cases":
            matchesQuickFilter = case_.assignedAttorney === "Claire H. Kim";
            break;
        }
      }

      return matchesSearch && matchesCaseType && matchesQuickFilter;
    });

    // Sort cases
    filtered.sort((a, b) => {
      const aValue = a[sortField] || "";
      const bValue = b[sortField] || "";

      if (sortDirection === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [
    allCases,
    searchTerm,
    selectedCaseType,
    selectedQuickFilter,
    sortField,
    sortDirection,
  ]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (field: string) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4" />;
    return sortDirection === "asc" ? (
      <ChevronUp className="h-4 w-4" />
    ) : (
      <ChevronDown className="h-4 w-4" />
    );
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      active: "bg-green-100 text-green-800",
      "motion-filed": "bg-blue-100 text-blue-800",
      "under-review": "bg-yellow-100 text-yellow-800",
      completed: "bg-gray-100 text-gray-800",
      intake: "bg-purple-100 text-purple-800",
    };
    return (
      <Badge className={variants[status] || "bg-gray-100 text-gray-800"}>
        {status}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const variants = {
      urgent: "bg-red-100 text-red-800",
      high: "bg-orange-100 text-orange-800",
      medium: "bg-yellow-100 text-yellow-800",
      low: "bg-green-100 text-green-800",
    };
    return (
      <Badge
        variant="outline"
        className={variants[priority] || "bg-gray-100 text-gray-800"}
      >
        {priority}
      </Badge>
    );
  };

  const getNextDeadlineDisplay = (case_: Case) => {
    if (!case_.nextHearing) return "No deadline set";

    const deadline = new Date(case_.nextHearing);
    const now = new Date();
    const daysUntil = Math.ceil(
      (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (daysUntil < 0) {
      return <span className="text-red-600 font-medium">Overdue</span>;
    } else if (daysUntil === 0) {
      return <span className="text-orange-600 font-medium">Today</span>;
    } else if (daysUntil <= 7) {
      return (
        <span className="text-yellow-600 font-medium">{daysUntil} days</span>
      );
    } else {
      return (
        <span className="text-gray-600">{deadline.toLocaleDateString()}</span>
      );
    }
  };

  // All case editing happens in the case details page

  // Note: Removed full-page loading to prevent flash - now using inline loading states below

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Cases Management
                </h1>
                <p className="text-sm text-gray-500">
                  Unified view of all cases from main storage, IDCO dashboard,
                  Motion to Vacate hub, and Private practice dashboard.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  console.log(
                    "🔄 Force refresh - triggering hook-based refresh...",
                  );
                  refreshCases();
                  localStorage.removeItem("caseDataUpdated");
                  console.log("✅ Force refresh triggered via hook!");
                }}
              >
                <ArrowUpDown className="h-4 w-4 mr-2" />
                Force Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  console.log("🔍 Testing Supabase connection...");

                  try {
                    // Import testSupabaseConnection dynamically to avoid circular dependencies
                    const { testSupabaseConnection } = await import(
                      "@/lib/supabase"
                    );
                    const connectionResult = await testSupabaseConnection();

                    if (!connectionResult) {
                      alert(
                        "❌ Supabase connection failed. Check console for details.",
                      );
                      return;
                    }

                    console.log("🔍 Testing database connectivity...");
                    const results = await testDatabaseConnectivity();

                    console.log("🔍 Testing case data...");
                    const freshCases = await currentStore.getCases();
                    console.log(
                      "🔍 Fresh database data:",
                      freshCases.map((c) => ({
                        id: c.id,
                        caseTitle: c.caseTitle,
                        clientName: c.clientName,
                        assignedAttorney: c.assignedAttorney,
                      })),
                    );

                    const message = `Database Test Results:
Connection: ✅ Success
Cases: ${results.cases ? "✅" : "❌"}
Tasks: ${results.tasks ? "✅" : "��"}
Documents: ${results.documents ? "✅" : "❌"}

Found ${freshCases.length} cases. Check console for details.`;

                    alert(message);
                  } catch (error) {
                    console.error("❌ Database test failed:", error);
                    alert(
                      `❌ Database test failed: ${error.message}\n\nCheck console for detailed error information.`,
                    );
                  }
                }}
              >
                <Bug className="h-4 w-4 mr-2" />
                Test DB
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <div className="flex items-center gap-2">
                <Button onClick={() => setIsEnhancedCreateModalOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Case
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => setIsEnhancedCreateModalOpen(true)}
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Enhanced Case Creation
                      <Badge variant="secondary" className="ml-2 text-xs">
                        Default
                      </Badge>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setIsCreateModalOpen(true)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Quick Case Creation
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-600">
                Main: <span className="font-medium">2</span> • IDCO:{" "}
                <span className="font-medium text-blue-600">0</span> • Motion
                Hub: <span className="font-medium text-green-600">0</span> •
                Private: <span className="font-medium text-purple-600">0</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">
                {filteredAndSortedCases.length} cases total
              </span>
              <div className="flex items-center border rounded-lg">
                <Button
                  variant={viewMode === "table" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("table")}
                >
                  <List className="h-4 w-4 mr-1" />
                  Table
                </Button>
                <Button
                  variant={viewMode === "cards" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("cards")}
                >
                  <Grid className="h-4 w-4 mr-1" />
                  Cards
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b p-6">
        <div className="space-y-4">
          {/* Search and Filter Row */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Try: 'immigration cases due this week' or 'Sarah's active criminal cases'"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 mr-2">Quick searches:</span>
            {QUICK_FILTERS.map((filter) => (
              <Button
                key={filter.id}
                variant={
                  selectedQuickFilter === filter.id ? "default" : "outline"
                }
                size="sm"
                onClick={() =>
                  setSelectedQuickFilter(
                    selectedQuickFilter === filter.id ? null : filter.id,
                  )
                }
                className={
                  selectedQuickFilter === filter.id ? "" : filter.color
                }
              >
                {filter.label}
              </Button>
            ))}
          </div>

          {/* Dropdowns */}
          <div className="flex items-center gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">
                Case Type
              </label>
              <select
                value={selectedCaseType}
                onChange={(e) => setSelectedCaseType(e.target.value)}
                className="px-3 py-1 border rounded text-sm"
              >
                {CASE_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Court</label>
              <select
                value={selectedCourt}
                onChange={(e) => setSelectedCourt(e.target.value)}
                className="px-3 py-1 border rounded text-sm"
              >
                {COURTS.map((court) => (
                  <option key={court.value} value={court.value}>
                    {court.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {viewMode === "table" ? (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort("caseTitle")}
                  >
                    <div className="flex items-center gap-2">
                      Case Name {getSortIcon("caseTitle")}
                    </div>
                  </TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Case Number</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort("clientName")}
                  >
                    <div className="flex items-center gap-2">
                      Client
                      {getSortIcon("clientName")}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort("assignedAttorney")}
                  >
                    <div className="flex items-center gap-2">
                      Assigned Staff
                      {getSortIcon("assignedAttorney")}
                    </div>
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Next Step</TableHead>
                  <TableHead>Case File Date</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading
                  ? // Loading skeleton rows
                    Array.from({ length: 3 }).map((_, index) => (
                      <TableRow key={`loading-${index}`}>
                        <TableCell>
                          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell>
                          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell>
                          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell>
                          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell>
                          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell>
                          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell>
                          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell>
                          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell>
                          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                        </TableCell>
                        <TableCell></TableCell>
                      </TableRow>
                    ))
                  : filteredAndSortedCases.map((case_) => (
                      <TableRow
                        key={case_.id}
                        className="hover:bg-gray-50 cursor-pointer"
                        onClick={() => {
                          console.log(
                            "🔗 Navigating to case:",
                            case_.id,
                            "Case data:",
                            case_,
                          );
                          navigate(`/cases/${case_.id}`);
                        }}
                      >
                        <TableCell className="font-medium">
                          <div>
                            <div className="font-semibold">
                              {case_.caseTitle || "Untitled Case"}
                            </div>
                            <div className="text-xs text-gray-500">
                              Client: {case_.clientName}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {case_.type === "idco"
                              ? "IDCO"
                              : case_.type === "private"
                                ? "Private"
                                : "General"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {case_.caseNumber ||
                              `ID: ${case_.id?.slice(-8) || "No ID"}`}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{case_.clientName}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {case_.assignedAttorney || "Unassigned"}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(case_.status)}</TableCell>
                        <TableCell>
                          <div className="text-sm text-gray-600">
                            {case_.nextStep
                              ? case_.nextStep.substring(0, 30) +
                                (case_.nextStep.length > 30 ? "..." : "")
                              : "No next step set"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-gray-600">
                            {case_.createdDate
                              ? new Date(case_.createdDate).toLocaleDateString()
                              : "Unknown"}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getPriorityBadge(case_.priority)}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem
                                onClick={() => {
                                  console.log(
                                    "🔗 Dropdown navigation to case:",
                                    case_.id,
                                  );
                                  navigate(`/cases/${case_.id}`);
                                }}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <FileText className="h-4 w-4 mr-2" />
                                Documents
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Calendar className="h-4 w-4 mr-2" />
                                Schedule
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>

            {filteredAndSortedCases.length === 0 && (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No cases found</h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm || selectedQuickFilter
                    ? "Try adjusting your search or filter criteria."
                    : "Create your first case to get started."}
                </p>
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Case
                </Button>
              </div>
            )}
          </Card>
        ) : (
          /* Card View */
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {loading
              ? // Loading skeleton cards
                Array.from({ length: 6 }).map((_, index) => (
                  <Card key={`loading-card-${index}`} className="animate-pulse">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-24"></div>
                            <div className="h-3 bg-gray-200 rounded w-32"></div>
                          </div>
                          <div className="h-5 bg-gray-200 rounded w-16"></div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <div className="h-3 bg-gray-200 rounded w-16"></div>
                            <div className="h-3 bg-gray-200 rounded w-20"></div>
                          </div>
                          <div className="flex justify-between">
                            <div className="h-3 bg-gray-200 rounded w-16"></div>
                            <div className="h-3 bg-gray-200 rounded w-16"></div>
                          </div>
                          <div className="flex justify-between">
                            <div className="h-3 bg-gray-200 rounded w-16"></div>
                            <div className="h-3 bg-gray-200 rounded w-20"></div>
                          </div>
                          <div className="flex justify-between">
                            <div className="h-3 bg-gray-200 rounded w-16"></div>
                            <div className="h-3 bg-gray-200 rounded w-18"></div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              : filteredAndSortedCases.map((case_) => (
                  <Card
                    key={case_.id}
                    className="cursor-pointer hover:shadow-md transition-all"
                    onClick={() => {
                      console.log(
                        "🔗 Card navigation to case:",
                        case_.id,
                        "Case data:",
                        case_,
                      );
                      navigate(`/cases/${case_.id}`);
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium">{case_.clientName}</h4>
                            <p className="text-sm text-gray-500">
                              {case_.caseTitle}
                            </p>
                          </div>
                          {getPriorityBadge(case_.priority)}
                        </div>

                        <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500">Case #:</span>
                            <span className="text-xs">
                              {case_.caseNumber ||
                                `ID: ${case_.id?.slice(-8) || "No ID"}`}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500">Status:</span>
                            {getStatusBadge(case_.status)}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500">Attorney:</span>
                            <span>
                              {case_.assignedAttorney || "Unassigned"}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500">Deadline:</span>
                            {getNextDeadlineDisplay(case_)}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
          </div>
        )}
      </div>

      {/* Enhanced Case Creation Modal */}
      <EnhancedCaseCreationModal
        isOpen={isEnhancedCreateModalOpen}
        onClose={() => setIsEnhancedCreateModalOpen(false)}
        caseType="general"
        onCaseCreated={(newCase) => {
          console.log("Enhanced case created, triggering refresh:", newCase);
          // Use hook-based refresh
          refreshCases();
          localStorage.setItem("caseDataUpdated", Date.now().toString());
        }}
      />

      {/* Quick Case Creation Modal */}
      <CaseCreationModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        caseType="general"
        onCaseCreated={(newCase) => {
          console.log("Quick case created, triggering refresh:", newCase);
          // Use hook-based refresh
          refreshCases();
          localStorage.setItem("caseDataUpdated", Date.now().toString());
        }}
      />
    </div>
  );
}
