import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Filter,
  MoreHorizontal,
  ArrowLeft,
  Plus,
  Eye,
  Edit,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Calendar,
  FileText,
  User,
  ChevronDown,
  X,
  Download,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useStoreOrFallback } from "@/lib/storeContext";
import { CaseCreationModal } from "@/components/ui/CaseCreationModal";

type SortField =
  | "caseTitle"
  | "clientName"
  | "status"
  | "priority"
  | "assignedAttorney"
  | "createdDate"
  | "deadline";
type SortOrder = "asc" | "desc";

export default function CasesManagement() {
  const navigate = useNavigate();
  const { currentStore: dataStore } = useStoreOrFallback();
  const [cases, setCases] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [sortField, setSortField] = useState<SortField>("createdDate");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [selectedCases, setSelectedCases] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);

  useEffect(() => {
    const loadCases = async () => {
      setIsLoading(true);
      try {
        const casesData = await dataStore.getCases();
        setCases(casesData);
      } catch (error) {
        console.error("Error loading cases:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCases();

    const unsubscribe = dataStore.subscribeToCases((casesData) => {
      setCases(casesData);
    });

    return unsubscribe;
  }, [dataStore]);

  // Filter and sort cases
  const filteredAndSortedCases = cases
    .filter((case_) => {
      const matchesSearch =
        case_.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        case_.caseTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        case_.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        case_.assignedAttorney
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || case_.status === statusFilter;
      const matchesType = typeFilter === "all" || case_.type === typeFilter;
      const matchesPriority =
        priorityFilter === "all" || case_.priority === priorityFilter;
      const matchesAssignee =
        assigneeFilter === "all" || case_.assignedAttorney === assigneeFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesType &&
        matchesPriority &&
        matchesAssignee
      );
    })
    .sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle date sorting
      if (sortField === "createdDate" || sortField === "deadline") {
        aValue = new Date(aValue || 0).getTime();
        bValue = new Date(bValue || 0).getTime();
      }

      // Handle string sorting
      if (typeof aValue === "string") {
        aValue = aValue.toLowerCase();
        bValue = bValue?.toLowerCase() || "";
      }

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleCaseClick = (caseId: string) => {
    navigate(`/cases/${caseId}`);
  };

  const handleSelectCase = (caseId: string) => {
    setSelectedCases((prev) =>
      prev.includes(caseId)
        ? prev.filter((id) => id !== caseId)
        : [...prev, caseId],
    );
  };

  const handleSelectAll = () => {
    if (selectedCases.length === filteredAndSortedCases.length) {
      setSelectedCases([]);
    } else {
      setSelectedCases(filteredAndSortedCases.map((c) => c.id));
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setTypeFilter("all");
    setPriorityFilter("all");
    setAssigneeFilter("all");
  };

  const getStatusColor = (status: string) => {
    const colors = {
      active: "bg-green-100 text-green-800 border-green-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      "in-progress": "bg-blue-100 text-blue-800 border-blue-200",
      completed: "bg-gray-100 text-gray-800 border-gray-200",
      closed: "bg-red-100 text-red-800 border-red-200",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      urgent: "text-red-600 bg-red-50",
      high: "text-orange-600 bg-orange-50",
      medium: "text-yellow-600 bg-yellow-50",
      low: "text-green-600 bg-green-50",
    };
    return colors[priority] || "text-gray-600 bg-gray-50";
  };

  const getTypeDisplay = (type: string) => {
    const types = {
      idco: "IDCO Motion",
      private: "Private Case",
      general: "General Case",
    };
    return types[type] || type;
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4" />;
    return sortOrder === "asc" ? (
      <ArrowUp className="h-4 w-4" />
    ) : (
      <ArrowDown className="h-4 w-4" />
    );
  };

  const uniqueAssignees = [
    ...new Set(cases.map((c) => c.assignedAttorney).filter(Boolean)),
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Cases Management</h1>
            <p className="text-muted-foreground">
              Manage and track all your legal cases in one place
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => setIsNewCaseModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Case
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search cases, clients, attorneys..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="idco">IDCO Motion</SelectItem>
              <SelectItem value="private">Private Case</SelectItem>
              <SelectItem value="general">General Case</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Assigned Attorney" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Attorneys</SelectItem>
              {uniqueAssignees.map((attorney) => (
                <SelectItem key={attorney} value={attorney}>
                  {attorney}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {(searchTerm ||
            statusFilter !== "all" ||
            typeFilter !== "all" ||
            priorityFilter !== "all" ||
            assigneeFilter !== "all") && (
            <Button variant="outline" onClick={clearFilters}>
              <X className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          )}
        </div>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <span>
              Showing {filteredAndSortedCases.length} of {cases.length} cases
            </span>
            {selectedCases.length > 0 && (
              <span className="font-medium">
                {selectedCases.length} selected
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span>Sort by:</span>
            <Badge variant="outline" className="capitalize">
              {sortField.replace(/([A-Z])/g, " $1").trim()} ({sortOrder})
            </Badge>
          </div>
        </div>
      </div>

      {/* Cases Table */}
      <div className="bg-card border rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Loading cases...</p>
          </div>
        ) : (
          <>
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 p-4 border-b bg-muted/50 text-sm font-medium">
              <div className="col-span-1 flex items-center">
                <input
                  type="checkbox"
                  checked={
                    selectedCases.length === filteredAndSortedCases.length &&
                    filteredAndSortedCases.length > 0
                  }
                  onChange={handleSelectAll}
                  className="rounded"
                />
              </div>
              <div className="col-span-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("caseTitle")}
                  className="h-auto p-0 font-medium"
                >
                  Case Title {getSortIcon("caseTitle")}
                </Button>
              </div>
              <div className="col-span-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("clientName")}
                  className="h-auto p-0 font-medium"
                >
                  Client {getSortIcon("clientName")}
                </Button>
              </div>
              <div className="col-span-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("status")}
                  className="h-auto p-0 font-medium"
                >
                  Status {getSortIcon("status")}
                </Button>
              </div>
              <div className="col-span-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("priority")}
                  className="h-auto p-0 font-medium"
                >
                  Priority {getSortIcon("priority")}
                </Button>
              </div>
              <div className="col-span-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("assignedAttorney")}
                  className="h-auto p-0 font-medium"
                >
                  Attorney {getSortIcon("assignedAttorney")}
                </Button>
              </div>
              <div className="col-span-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("createdDate")}
                  className="h-auto p-0 font-medium"
                >
                  Created {getSortIcon("createdDate")}
                </Button>
              </div>
              <div className="col-span-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("deadline")}
                  className="h-auto p-0 font-medium"
                >
                  Deadline {getSortIcon("deadline")}
                </Button>
              </div>
              <div className="col-span-1">Actions</div>
            </div>

            {/* Table Rows */}
            <div className="divide-y max-h-96 overflow-y-auto">
              {filteredAndSortedCases.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  {searchTerm || statusFilter !== "all" || typeFilter !== "all"
                    ? "No cases found matching your filters"
                    : "No cases yet"}
                </div>
              ) : (
                filteredAndSortedCases.map((case_) => (
                  <div
                    key={case_.id}
                    className={`grid grid-cols-12 gap-4 p-4 hover:bg-muted/50 transition-colors ${
                      selectedCases.includes(case_.id) ? "bg-blue-50" : ""
                    }`}
                  >
                    <div className="col-span-1 flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedCases.includes(case_.id)}
                        onChange={() => handleSelectCase(case_.id)}
                        className="rounded"
                      />
                    </div>

                    <div className="col-span-2">
                      <div
                        className="font-medium hover:text-primary cursor-pointer"
                        onClick={() => handleCaseClick(case_.id)}
                      >
                        {case_.caseTitle}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        <Badge variant="outline" className="text-xs">
                          {getTypeDisplay(case_.type)}
                        </Badge>
                      </div>
                    </div>

                    <div className="col-span-2">
                      <div className="font-medium">{case_.clientName}</div>
                      <div className="text-xs text-muted-foreground">
                        ID: {case_.id?.slice(0, 8)?.toUpperCase()}
                      </div>
                    </div>

                    <div className="col-span-1">
                      <Badge
                        className={`text-xs ${getStatusColor(case_.status)}`}
                      >
                        {case_.status}
                      </Badge>
                    </div>

                    <div className="col-span-1">
                      <Badge
                        className={`text-xs ${getPriorityColor(case_.priority)}`}
                      >
                        {case_.priority}
                      </Badge>
                    </div>

                    <div className="col-span-2">
                      <div className="font-medium">
                        {case_.assignedAttorney}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {case_.documents || 0} docs
                      </div>
                    </div>

                    <div className="col-span-1">
                      <div className="text-sm">
                        {case_.createdDate
                          ? new Date(case_.createdDate).toLocaleDateString()
                          : "N/A"}
                      </div>
                    </div>

                    <div className="col-span-1">
                      <div
                        className={`text-sm ${
                          case_.deadline &&
                          new Date(case_.deadline) < new Date()
                            ? "text-red-600 font-medium"
                            : ""
                        }`}
                      >
                        {case_.deadline
                          ? new Date(case_.deadline).toLocaleDateString()
                          : "No deadline"}
                      </div>
                    </div>

                    <div className="col-span-1">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleCaseClick(case_.id)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Case
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <FileText className="h-4 w-4 mr-2" />
                            Documents
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Calendar className="h-4 w-4 mr-2" />
                            Schedule Event
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
                            Archive Case
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {/* Bulk Actions */}
      {selectedCases.length > 0 && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-card border rounded-lg shadow-lg p-4 flex items-center gap-4">
          <span className="text-sm font-medium">
            {selectedCases.length} cases selected
          </span>
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Bulk Export
          </Button>
          <Button variant="outline" size="sm">
            <User className="h-4 w-4 mr-2" />
            Reassign
          </Button>
          <Button variant="outline" size="sm">
            Update Status
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedCases([])}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Case Creation Modal */}
      <CaseCreationModal
        isOpen={isNewCaseModalOpen}
        onClose={() => setIsNewCaseModalOpen(false)}
        caseType="general"
      />
    </div>
  );
}
