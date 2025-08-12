import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Filter,
  Download,
  Plus,
  Grid,
  List,
  Shield,
  Database,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Eye,
  FileText,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
    id: "eligible",
    label: "Eligible cases",
    color: "bg-green-100 text-green-800",
  },
  {
    id: "under-review",
    label: "Under review",
    color: "bg-yellow-100 text-yellow-800",
  },
];

export default function IDCODashboard() {
  const navigate = useNavigate();
  const { currentStore } = useStoreOrFallback();

  const {
    cases: allCases,
    loading,
    refreshCases,
    lastUpdated,
  } = useCaseRefresh();
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedQuickFilter, setSelectedQuickFilter] = useState<string | null>(
    null,
  );
  const [sortField, setSortField] = useState<string>("created_date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Filter all cases to show only IDCO type
  const idcoCases = React.useMemo(() => {
    return allCases.filter((c) => c.type === "idco");
  }, [allCases]);

  // Filter and sort cases - using same logic as AllCasesDashboard
  const filteredAndSortedCases = React.useMemo(() => {
    let filtered = idcoCases.filter((case_) => {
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
          case "eligible":
            matchesQuickFilter = case_.eligibilityStatus === "eligible";
            break;
          case "under-review":
            matchesQuickFilter = case_.eligibilityStatus === "under-review";
            break;
        }
      }

      return matchesSearch && matchesQuickFilter;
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
  }, [idcoCases, searchTerm, selectedQuickFilter, sortField, sortDirection]);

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

  const getEligibilityBadge = (status: string) => {
    const variants = {
      eligible: "bg-green-100 text-green-800",
      ineligible: "bg-red-100 text-red-800",
      "under-review": "bg-yellow-100 text-yellow-800",
      pending: "bg-gray-100 text-gray-800",
    };
    return (
      <Badge
        variant="outline"
        className={variants[status] || "bg-gray-100 text-gray-800"}
      >
        {status || "pending"}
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Loading IDCO cases...</p>
          </div>
        </div>
      </div>
    );
  }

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
                  IDCO Motion to Vacate Dashboard
                </h1>
                <p className="text-sm text-gray-500">
                  Specialized case management for Immigrant Defenders Law Center
                  post-conviction relief cases
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  console.log(
                    "🔄 Manual refresh triggered from IDCO dashboard",
                  );
                  refreshCases();
                }}
              >
                <Database className="h-4 w-4 mr-2" />
                Sync IDCO Database
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New IDCO Case
              </Button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-600">
                IDCO Cases:{" "}
                <span className="font-medium text-blue-600">
                  {filteredAndSortedCases.length}
                </span>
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
                placeholder="Search IDCO cases by client, case title, case number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchTerm("");
                setSelectedQuickFilter(null);
              }}
            >
              <Filter className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 mr-2">Quick filters:</span>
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
                {filteredAndSortedCases.map((case_) => (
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
                    <TableCell>{getPriorityBadge(case_.priority)}</TableCell>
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
                <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  No IDCO cases found
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm || selectedQuickFilter
                    ? "Try adjusting your search or filter criteria."
                    : "Create your first IDCO case to get started."}
                </p>
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create First IDCO Case
                </Button>
              </div>
            )}
          </Card>
        ) : (
          /* Card View */
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredAndSortedCases.map((case_) => (
              <Card
                key={case_.id}
                className="cursor-pointer hover:shadow-md transition-all"
                onClick={() => navigate(`/cases/${case_.id}`)}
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
                      <Shield className="h-5 w-5 text-blue-600" />
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Case #:</span>
                        <span>IDCO-{case_.id?.slice(-4)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Status:</span>
                        {getStatusBadge(case_.status)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Priority:</span>
                        {getPriorityBadge(case_.priority)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Attorney:</span>
                        <span>{case_.assignedAttorney || "Unassigned"}</span>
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
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        caseType="idco"
        onCaseCreated={(newCase) => {
          console.log("New IDCO case created, triggering refresh:", newCase);
          refreshCases();
          localStorage.setItem("caseDataUpdated", Date.now().toString());
        }}
      />
    </div>
  );
}
