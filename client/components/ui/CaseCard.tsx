import {
  Calendar,
  User,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  FileText,
  MessageSquare,
  MoreVertical,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { StatusBadge } from "./StatusBadge";
import { Button } from "./button";
import { cn } from "@/lib/utils";
import { Case } from "@/lib/dataStore";

interface CaseCardProps {
  case: Case;
  variant?: "default" | "compact" | "detailed";
  onClick?: () => void;
  className?: string;
}

export function CaseCard({
  case: caseData,
  variant = "default",
  onClick,
  className,
}: CaseCardProps) {
  const navigate = useNavigate();

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "text-destructive";
      case "high":
        return "text-warning";
      case "medium":
        return "text-primary";
      case "low":
        return "text-muted-foreground";
      default:
        return "text-muted-foreground";
    }
  };

  const getPriorityIcon = (priority: string) => {
    if (priority === "urgent" || priority === "high") {
      return <AlertTriangle className="h-4 w-4" />;
    }
    return null;
  };

  const isOverdue =
    caseData.deadline && new Date(caseData.deadline) < new Date();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(`/cases/${caseData.id}`);
    }
  };

  if (variant === "compact") {
    return (
      <div
        className={cn(
          "p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer",
          isOverdue && "border-destructive/50 bg-destructive/5",
          className,
        )}
        onClick={handleClick}
      >
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-medium text-sm line-clamp-1">
            {caseData.caseTitle}
          </h3>
          <StatusBadge status={caseData.status} variant="case" />
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>{caseData.clientName}</span>
          <span className="capitalize">{caseData.type}</span>
          {caseData.deadline && (
            <span className={cn(isOverdue && "text-destructive")}>
              Due: {new Date(caseData.deadline).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-lg border bg-card shadow-sm hover:shadow-md transition-all duration-200",
        isOverdue && "border-destructive/50",
        "cursor-pointer",
        className,
      )}
      onClick={handleClick}
    >
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-semibold text-lg line-clamp-2">
                {caseData.caseTitle}
              </h3>
              {getPriorityIcon(caseData.priority) && (
                <span className={getPriorityColor(caseData.priority)}>
                  {getPriorityIcon(caseData.priority)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <User className="h-4 w-4" />
                <span>{caseData.clientName}</span>
              </div>
              <span>•</span>
              <span className="capitalize">{caseData.type}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={caseData.status} variant="case" />
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 pb-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="text-muted-foreground">Created</div>
              <div className="font-medium">
                {new Date(caseData.createdDate).toLocaleDateString()}
              </div>
            </div>
          </div>

          {caseData.nextHearing && (
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">Next Hearing</div>
                <div className="font-medium">
                  {new Date(caseData.nextHearing).toLocaleDateString()}
                </div>
              </div>
            </div>
          )}

          {caseData.totalBilled && (
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">Billed</div>
                <div className="font-medium">
                  ${caseData.totalBilled.toLocaleString()}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="text-muted-foreground">Attorney</div>
              <div className="font-medium">{caseData.assignedAttorney}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t bg-muted/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            {caseData.documents !== undefined && (
              <div className="flex items-center gap-1">
                <FileText className="h-3 w-3" />
                <span>{caseData.documents} docs</span>
              </div>
            )}
            {caseData.communications !== undefined && (
              <div className="flex items-center gap-1">
                <MessageSquare className="h-3 w-3" />
                <span>{caseData.communications} comms</span>
              </div>
            )}
            <div>
              Last activity:{" "}
              {new Date(caseData.lastActivity).toLocaleDateString()}
            </div>
          </div>

          {variant === "detailed" && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => e.stopPropagation()}
              >
                View Details
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => e.stopPropagation()}
              >
                Edit
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
