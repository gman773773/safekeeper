import { ReactNode } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: {
    value: number;
    period: string;
  };
  icon?: ReactNode;
  className?: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
}

export function MetricCard({ 
  title, 
  value, 
  subtitle, 
  change, 
  icon, 
  className,
  variant = 'default'
}: MetricCardProps) {
  const getTrendIcon = (changeValue: number) => {
    if (changeValue > 0) return TrendingUp;
    if (changeValue < 0) return TrendingDown;
    return Minus;
  };

  const getTrendColor = (changeValue: number) => {
    if (changeValue > 0) return 'text-success';
    if (changeValue < 0) return 'text-destructive';
    return 'text-muted-foreground';
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'success':
        return 'border-success/20 bg-success/5';
      case 'warning':
        return 'border-warning/20 bg-warning/5';
      case 'error':
        return 'border-destructive/20 bg-destructive/5';
      default:
        return 'border-border bg-card';
    }
  };

  const TrendIcon = change ? getTrendIcon(change.value) : null;

  return (
    <div className={cn(
      'rounded-lg border p-6 shadow-sm transition-shadow hover:shadow-md',
      getVariantStyles(),
      className
    )}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-2 mt-2">
            <p className="text-2xl font-bold text-foreground">{value}</p>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
          {change && (
            <div className={cn(
              'flex items-center gap-1 mt-2 text-sm',
              getTrendColor(change.value)
            )}>
              {TrendIcon && <TrendIcon className="h-4 w-4" />}
              <span className="font-medium">
                {change.value > 0 ? '+' : ''}{change.value}%
              </span>
              <span className="text-muted-foreground">vs {change.period}</span>
            </div>
          )}
        </div>
        {icon && (
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
