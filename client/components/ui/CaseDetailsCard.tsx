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
  Shield,
  Scale,
  Building,
  Star,
  Phone,
  Mail,
  Eye,
  Edit,
  Trash2
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { Button } from './button';
import { cn } from '@/lib/utils';
import { Case } from '@/lib/caseStore';

interface CaseDetailsCardProps {
  case: Case;
  variant?: 'compact' | 'detailed' | 'expanded';
  onClick?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  className?: string;
}

export function CaseDetailsCard({ 
  case: caseData, 
  variant = 'detailed', 
  onClick, 
  onEdit,
  onDelete,
  className 
}: CaseDetailsCardProps) {
  const isIDCO = caseData.type === 'idco';
  const isPrivate = caseData.type === 'private';
  const isOverdue = caseData.nextHearing && new Date(caseData.nextHearing) < new Date();

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-destructive';
      case 'high': return 'text-warning';
      case 'medium': return 'text-primary';
      case 'low': return 'text-muted-foreground';
      default: return 'text-muted-foreground';
    }
  };

  const getCaseTypeIcon = () => {
    if (isIDCO) return <Shield className="h-5 w-5 text-primary" />;
    if (isPrivate) return <Scale className="h-5 w-5 text-legal-gold" />;
    return <FileText className="h-5 w-5 text-muted-foreground" />;
  };

  const getCaseTypeLabel = () => {
    if (isIDCO) return 'IDCO Case';
    if (isPrivate) return 'Private Case';
    return 'General Case';
  };

  if (variant === 'compact') {
    return (
      <div
        className={cn(
          "p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer",
          isOverdue && "border-destructive/50 bg-destructive/5",
          className
        )}
        onClick={onClick}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {getCaseTypeIcon()}
            <h3 className="font-medium text-sm line-clamp-1">{caseData.caseTitle}</h3>
          </div>
          <StatusBadge status={caseData.status} variant="case" />
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
          <span>{caseData.clientName}</span>
          <span>{getCaseTypeLabel()}</span>
        </div>
        {isIDCO && caseData.facility && (
          <div className="text-xs text-muted-foreground">
            {caseData.facility}
          </div>
        )}
        {isPrivate && caseData.retainerAmount && (
          <div className="text-xs text-success">
            ${caseData.retainerAmount.toLocaleString()} retainer
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-lg border bg-card shadow-sm hover:shadow-md transition-all duration-200",
        isOverdue && "border-destructive/50",
        onClick && "cursor-pointer",
        className
      )}
      onClick={onClick}
    >
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              {getCaseTypeIcon()}
              <div>
                <h3 className="font-semibold text-lg line-clamp-2">{caseData.caseTitle}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                  <span className="font-medium">{caseData.id}</span>
                  <span>•</span>
                  <span>{getCaseTypeLabel()}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <User className="h-4 w-4" />
                <span>{caseData.clientName}</span>
              </div>
              <span>•</span>
              <span>Assigned to {caseData.assignedAttorney}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={caseData.status} variant="case" />
            <StatusBadge status={caseData.priority} variant="deadline" />
            <div className="relative">
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* IDCO Specific Content */}
      {isIDCO && (
        <div className="px-6 pb-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">Facility</div>
                <div className="font-medium">{caseData.facility || 'Not specified'}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">IDOC #</div>
                <div className="font-medium">{caseData.idocNumber || 'Not specified'}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">Conviction</div>
                <div className="font-medium">
                  {caseData.convictionDate ? new Date(caseData.convictionDate).toLocaleDateString() : 'Unknown'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">Sentence</div>
                <div className="font-medium">{caseData.sentence || 'Not specified'}</div>
              </div>
            </div>
          </div>
          
          {caseData.charges && caseData.charges.length > 0 && (
            <div className="mt-4">
              <div className="text-sm text-muted-foreground mb-2">Charges:</div>
              <div className="flex flex-wrap gap-1">
                {caseData.charges.slice(0, 3).map((charge: string, index: number) => (
                  <span key={index} className="bg-primary/10 text-primary px-2 py-1 rounded text-xs">
                    {charge}
                  </span>
                ))}
                {caseData.charges.length > 3 && (
                  <span className="bg-muted px-2 py-1 rounded text-xs">
                    +{caseData.charges.length - 3} more
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Private Case Specific Content */}
      {isPrivate && (
        <div className="px-6 pb-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">Retainer</div>
                <div className="font-medium">
                  ${caseData.retainerAmount?.toLocaleString() || '0'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">Time Logged</div>
                <div className="font-medium">{caseData.timeLogged || 0}h</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">Client Tier</div>
                <div className={cn(
                  "font-medium capitalize",
                  caseData.clientTier === 'platinum' && 'text-purple-600',
                  caseData.clientTier === 'premium' && 'text-legal-gold',
                  caseData.clientTier === 'standard' && 'text-primary'
                )}>
                  {caseData.clientTier || 'Standard'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">Satisfaction</div>
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 text-legal-gold fill-current" />
                  <span className="font-medium">{caseData.satisfactionScore || 'N/A'}/5</span>
                </div>
              </div>
            </div>
          </div>

          {caseData.outstandingBalance && caseData.outstandingBalance > 0 && (
            <div className="mt-4 p-3 bg-warning/10 border border-warning/20 rounded-lg">
              <div className="flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-warning" />
                <span className="font-medium">Outstanding Balance: ${caseData.outstandingBalance.toLocaleString()}</span>
              </div>
            </div>
          )}
        </div>
      )}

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
                <span>{caseData.communications} msgs</span>
              </div>
            )}
            <div>
              Last activity: {new Date(caseData.lastActivity).toLocaleDateString()}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={(e) => {
              e.stopPropagation();
              onClick?.();
            }}>
              <Eye className="h-4 w-4 mr-1" />
              View
            </Button>
            {onEdit && (
              <Button variant="ghost" size="sm" onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}>
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
            )}
            {onDelete && (
              <Button variant="ghost" size="sm" onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}>
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
