import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Filter,
  Calendar,
  Clock,
  AlertTriangle,
  Eye,
  Edit,
  DollarSign,
  FileText,
  User,
  Building,
  Star,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Button } from "./button";
import { Badge } from "./badge";
import { Input } from "./input";
import { Case } from "@/lib/dataStore";

interface CaseListViewProps {
  cases: Case[];
  title: string;
  subtitle?: string;
  onCreateCase: () => void;
  createButtonText: string;
  searchPlaceholder?: string;
  showFinancials?: boolean;
  emptyStateIcon?: React.ReactNode;
  emptyStateTitle?: string;
  emptyStateDescription?: string;
}

export function CaseListView({
  cases,
  title,
  subtitle,
  onCreateCase,
  createButtonText,
  searchPlaceholder = "Search cases...",
  showFinancials = false,
  emptyStateIcon,
  emptyStateTitle = "No cases found",
  emptyStateDescription = "Create your first case to get started.",
}: CaseListViewProps) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  const filteredCases = cases.filter((case_) => {
    // Search filter
    const matchesSearch =
      !searchTerm ||
      [
        case_.clientName,
        case_.caseTitle,
        case_.id,
        case_.idocNumber,
        case_.assignedAttorney,
        ...(case_.charges || []),
      ].some((field) =>
        field?.toLowerCase().includes(searchTerm.toLowerCase()),
      );

    // Status filter
    const matchesStatus =
      statusFilter === "all" || case_.status === statusFilter;

    // Priority filter
    const matchesPriority =
      priorityFilter === "all" || case_.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getStatusBadgeProps = (status: string) => {
    switch (status) {
      case "active":
        return {
          className: "bg-green-100 text-green-800 border-green-200",
          text: "Active",
        };
      case "motion-filed":
        return {
          className: "bg-blue-100 text-blue-800 border-blue-200",
          text: "Motion Filed",
        };
      case "under-review":
        return {
          className: "bg-yellow-100 text-yellow-800 border-yellow-200",
          text: "Under Review",
        };
      case "completed":
        return {
          className: "bg-gray-100 text-gray-800 border-gray-200",
          text: "Completed",
        };
      case "intake":
        return {
          className: "bg-purple-100 text-purple-800 border-purple-200",
          text: "Intake",
        };
      default:
        return {
          className: "bg-gray-100 text-gray-800 border-gray-200",
          text: status,
        };
    }
  };

  const getPriorityBadgeProps = (priority: string) => {
    switch (priority) {
      case "urgent":
        return {
          className: "bg-red-100 text-red-800 border-red-200",
          text: "Urgent",
        };
      case "high":
        return {
          className: "bg-orange-100 text-orange-800 border-orange-200",
          text: "High",
        };
      case "medium":
        return {
          className: "bg-yellow-100 text-yellow-800 border-yellow-200",
          text: "Medium",
        };
      case "low":
        return {
          className: "bg-green-100 text-green-800 border-green-200",
          text: "Low",
        };
      default:
        return {
          className: "bg-gray-100 text-gray-800 border-gray-200",
          text: priority,
        };
    }
  };

  const getDaysUntilDeadline = (case_: Case) => {
    if (!case_.nextHearing) return null;
    const deadline = new Date(case_.nextHearing);
    const now = new Date();
    const daysUntil = Math.ceil(
      (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );
    return daysUntil;
  };

  const getDeadlineColor = (days: number | null) => {
    if (days === null) return "text-muted-foreground";
    if (days <= 3) return "text-red-600";
    if (days <= 7) return "text-yellow-600";
    return "text-green-600";
  };

  const handleCaseClick = (case_: Case) => {
    navigate(`/cases/${case_.id}`);
  };

  const statuses = [
    "all",
    "active",
    "motion-filed",
    "under-review",
    "intake",
    "completed",
  ];
  const priorities = ["all", "urgent", "high", "medium", "low"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-gray-600 mt-1">{subtitle}</p>}
        </div>
        <Button onClick={onCreateCase} className="shrink-0">
          <Plus className="h-4 w-4 mr-2" />
          {createButtonText}
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            type="search"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border rounded-md bg-white text-sm"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status === "all"
                  ? "All Statuses"
                  : status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 border rounded-md bg-white text-sm"
          >
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority === "all"
                  ? "All Priorities"
                  : priority.charAt(0).toUpperCase() + priority.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Cases List */}
      {filteredCases.length > 0 ? (
        <div className="space-y-3">
          {filteredCases.map((case_) => {
            const daysUntil = getDaysUntilDeadline(case_);
            const statusProps = getStatusBadgeProps(case_.status);
            const priorityProps = getPriorityBadgeProps(case_.priority);
            const isUrgent =
              case_.priority === "urgent" ||
              (daysUntil !== null && daysUntil <= 3);

            return (
              <div
                key={case_.id}
                className={`bg-white border rounded-lg p-4 hover:shadow-md transition-all cursor-pointer ${
                  isUrgent ? "border-l-4 border-l-red-500" : ""
                }`}
                onClick={() => handleCaseClick(case_)}
              >
                <div className="flex items-start justify-between">
                  {/* Left Side - Main Info */}
                  <div className="flex-1 space-y-3">
                    {/* Client Name and Case Title */}
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-lg text-gray-900">
                          {case_.clientName}
                        </h3>
                        {case_.clientTier && (
                          <div className="flex items-center gap-1">
                            {case_.clientTier === "platinum" && (
                              <Star className="h-3 w-3 fill-current text-purple-500" />
                            )}
                            {case_.clientTier === "premium" && (
                              <Star className="h-3 w-3 text-yellow-500" />
                            )}
                            <Badge
                              variant="outline"
                              className="text-xs capitalize"
                            >
                              {case_.clientTier}
                            </Badge>
                          </div>
                        )}
                      </div>
                      <p className="text-gray-600 font-medium">
                        {case_.caseTitle}
                      </p>
                      <p className="text-sm text-gray-500">
                        Case #{case_.id} • {case_.type?.toUpperCase()}
                        {case_.idocNumber && ` • A-Number: ${case_.idocNumber}`}
                      </p>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Status</span>
                        <div className="mt-1">
                          <Badge className={statusProps.className}>
                            {statusProps.text}
                          </Badge>
                        </div>
                      </div>

                      <div>
                        <span className="text-gray-500">Priority</span>
                        <div className="mt-1">
                          <Badge className={priorityProps.className}>
                            {priorityProps.text}
                          </Badge>
                        </div>
                      </div>

                      <div>
                        <span className="text-gray-500">Attorney</span>
                        <div className="font-medium text-gray-900 mt-1">
                          {case_.assignedAttorney || "Not assigned"}
                        </div>
                      </div>

                      <div>
                        <span className="text-gray-500">Deadline</span>
                        <div
                          className={`font-medium mt-1 ${getDeadlineColor(daysUntil)}`}
                        >
                          {daysUntil !== null
                            ? daysUntil <= 0
                              ? "Overdue"
                              : `${daysUntil} days`
                            : "No deadline"}
                        </div>
                      </div>
                    </div>

                    {/* Charges */}
                    {case_.charges && case_.charges.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {case_.charges.slice(0, 3).map((charge, idx) => (
                          <Badge
                            key={idx}
                            variant="outline"
                            className="text-xs"
                          >
                            {charge}
                          </Badge>
                        ))}
                        {case_.charges.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{case_.charges.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}

                    {/* Financial Info (if enabled) */}
                    {showFinancials && (
                      <div className="grid grid-cols-2 gap-4 text-sm pt-2 border-t">
                        <div>
                          <span className="text-gray-500">Total Billed</span>
                          <div className="font-medium text-green-600">
                            ${(case_.totalBilled || 0).toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <span className="text-gray-500">Outstanding</span>
                          <div className="font-medium text-orange-600">
                            ${(case_.outstandingBalance || 0).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Side - Actions and Indicators */}
                  <div className="flex flex-col items-end gap-2 ml-4">
                    {isUrgent && (
                      <div className="flex items-center gap-1 text-red-600">
                        <AlertTriangle className="h-4 w-4" />
                        <span className="text-xs font-medium">Urgent</span>
                      </div>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCaseClick(case_);
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-12">
          {emptyStateIcon || (
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          )}
          <h3 className="text-lg font-semibold mb-2 text-gray-900">
            {emptyStateTitle}
          </h3>
          <p className="text-gray-500 mb-4">{emptyStateDescription}</p>
          <Button onClick={onCreateCase}>
            <Plus className="h-4 w-4 mr-2" />
            {createButtonText}
          </Button>
        </div>
      )}

      {/* Results Summary */}
      {cases.length > 0 && (
        <div className="text-sm text-gray-500 text-center">
          Showing {filteredCases.length} of {cases.length} cases
        </div>
      )}
    </div>
  );
}
