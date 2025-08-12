import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
  variant?: 'case' | 'task' | 'client' | 'financial' | 'deadline';
  className?: string;
}

export function StatusBadge({ status, variant = 'case', className }: StatusBadgeProps) {
  const getStatusConfig = (status: string, variant: string) => {
    const configs = {
      case: {
        'active': { bg: 'bg-success/10', text: 'text-success', border: 'border-success/20' },
        'pending': { bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/20' },
        'closed': { bg: 'bg-muted', text: 'text-muted-foreground', border: 'border-muted' },
        'on-hold': { bg: 'bg-secondary/10', text: 'text-secondary', border: 'border-secondary/20' },
        'appeal': { bg: 'bg-primary/10', text: 'text-primary', border: 'border-primary/20' },
        'settled': { bg: 'bg-success/10', text: 'text-success', border: 'border-success/20' },
        'intake': { bg: 'bg-legal-gold/10', text: 'text-legal-gold', border: 'border-legal-gold/20' }
      },
      task: {
        'pending': { bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/20' },
        'in-progress': { bg: 'bg-primary/10', text: 'text-primary', border: 'border-primary/20' },
        'completed': { bg: 'bg-success/10', text: 'text-success', border: 'border-success/20' },
        'overdue': { bg: 'bg-destructive/10', text: 'text-destructive', border: 'border-destructive/20' },
        'cancelled': { bg: 'bg-muted', text: 'text-muted-foreground', border: 'border-muted' }
      },
      client: {
        'active': { bg: 'bg-success/10', text: 'text-success', border: 'border-success/20' },
        'inactive': { bg: 'bg-muted', text: 'text-muted-foreground', border: 'border-muted' },
        'prospective': { bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/20' },
        'former': { bg: 'bg-secondary/10', text: 'text-secondary', border: 'border-secondary/20' }
      },
      financial: {
        'paid': { bg: 'bg-success/10', text: 'text-success', border: 'border-success/20' },
        'pending': { bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/20' },
        'overdue': { bg: 'bg-destructive/10', text: 'text-destructive', border: 'border-destructive/20' },
        'partial': { bg: 'bg-legal-gold/10', text: 'text-legal-gold', border: 'border-legal-gold/20' },
        'refunded': { bg: 'bg-muted', text: 'text-muted-foreground', border: 'border-muted' }
      },
      deadline: {
        'upcoming': { bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/20' },
        'urgent': { bg: 'bg-destructive/10', text: 'text-destructive', border: 'border-destructive/20' },
        'today': { bg: 'bg-legal-gold/10', text: 'text-legal-gold', border: 'border-legal-gold/20' },
        'completed': { bg: 'bg-success/10', text: 'text-success', border: 'border-success/20' },
        'missed': { bg: 'bg-destructive/10', text: 'text-destructive', border: 'border-destructive/20' }
      }
    };

    return configs[variant]?.[status.toLowerCase()] || configs[variant]?.['pending'] || {
      bg: 'bg-muted',
      text: 'text-muted-foreground',
      border: 'border-muted'
    };
  };

  const config = getStatusConfig(status, variant);

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
        config.bg,
        config.text,
        config.border,
        className
      )}
    >
      {status}
    </span>
  );
}
