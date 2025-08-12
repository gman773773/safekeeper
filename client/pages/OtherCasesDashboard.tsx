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
  Briefcase,
  FileText,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Eye,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CaseCreationModal } from "@/components/ui/CaseCreationModal";
import { EnhancedCaseCreationModal } from "@/components/ui/EnhancedCaseCreationModal";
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
    id: "general-cases",
    label: "General cases",
    color: "bg-blue-100 text-blue-800",
  },
  {
    id: "active-cases",
    label: "Active cases",
    color: "bg-green-100 text-green-800",
  },
];

export default function OtherCasesDashboard() {
  const navigate = useNavigate();
  const { currentStore } = useStoreOrFallback();

  const [otherCases, setOtherCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedQuickFilter, setSelectedQuickFilter] = useState<string | null>(
    null,
  );
  const [sortField, setSortField] = useState<string>("created_date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const allCases = await currentStore.getCases();
        // Filter out IDCO and Private cases
        const other = allCases.filter(
          (c) => c.type !== "idco" && c.type !== "private",
        );
        setOtherCases(other);
      } catch (error) {
        console.error("Error loading other cases:", error);
        setOtherCases([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    const unsubscribe = currentStore.subscribeToCases((cases) => {
      const otherOnly = cases.filter(
        (c) => c.type !== "idco" && c.type !== "private",
      );
      setOtherCases(otherOnly);
    });
    return unsubscribe;
  }, [currentStore]);

  // Filter and sort cases
  const filteredAndSortedCases = React.useMemo(() => {
    let filtered = otherCases.filter((case_) => {
      // Search filter
      const matchesSearch =
        !searchTerm ||
        [
          case_.clientName,
          case_.caseTitle,
          case_.id,
          case_.assignedAttorney,
          case_.type,
          case_.jurisdiction,
          case_.courtName,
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
          case "general-cases":
            matchesQuickFilter = case_.type === "general" || !case_.type;
            break;
          case "active-cases":
            matchesQuickFilter =
              case_.status === "active" || case_.status === "motion-filed";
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
  }, [otherCases, searchTerm, selectedQuickFilter, sortField, sortDirection]);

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

  const getCaseTypeDisplay = (type: string) => {
    switch (type) {
      case "general":
        return "General";
      case "other":
        return "Other";
      default:
        return "General";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading other cases...</p>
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
                  Other Cases Dashboard
                </h1>
                <p className="text-sm text-gray-500">
                  General case management for all other legal matters and case
                  types
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <FileText className="h-4 w-4 mr-2" />
                Case Templates
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New Case
              </Button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-600">
                Other Cases:{" "}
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
                placeholder="Search other cases by client, case title, court..."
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
                    onClick={() => handleSort("id")}
                  >
                    <div className="flex items-center gap-2">
                      Case #{getSortIcon("id")}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort("clientName")}
                  >
                    <div className="flex items-center gap-2">
                      Client
                      {getSortIcon("clientName")}
                    </div>
                  </TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Jurisdiction</TableHead>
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
                  <TableHead>Priority</TableHead>
                  <TableHead>Next Deadline</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedCases.map((case_) => (
                  <TableRow
                    key={case_.id}
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => navigate(`/cases/${case_.id}`)}
                  >
                    <TableCell className="font-medium">
                      <div>
                        <div>OTH-{case_.id?.slice(-4)}</div>
                        <div className="text-xs text-gray-500">{case_.id}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{case_.clientName}</div>
                        <div className="text-xs text-gray-500">
                          {case_.caseTitle}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {getCaseTypeDisplay(case_.type)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {case_.jurisdiction || "Not specified"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {case_.assignedAttorney || "Unassigned"}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(case_.status)}</TableCell>
                    <TableCell>{getPriorityBadge(case_.priority)}</TableCell>
                    <TableCell>{getNextDeadlineDisplay(case_)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem
                            onClick={() => navigate(`/cases/${case_.id}`)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => navigate("/documents")}
                          >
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
                <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  No other cases found
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm || selectedQuickFilter
                    ? "Try adjusting your search or filter criteria."
                    : "Create your first general case to get started."}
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
                      <Briefcase className="h-5 w-5 text-blue-600" />
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Case #:</span>
                        <span>OTH-{case_.id?.slice(-4)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Type:</span>
                        <span>{getCaseTypeDisplay(case_.type)}</span>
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
        caseType="general"
        onCaseCreated={(newCase) => {
          console.log("New other case created, refreshing data:", newCase);
          currentStore.getCases().then((allCases) => {
            const otherOnly = allCases.filter(
              (c) => c.type !== "idco" && c.type !== "private",
            );
            setOtherCases(otherOnly);
          });
        }}
      />
    </div>
  );
}
