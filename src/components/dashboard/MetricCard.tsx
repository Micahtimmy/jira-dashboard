'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { MetricTooltip } from './MetricTooltip';
import { cn } from '@/lib/utils/cn';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  explanation: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

export function MetricCard({
  title,
  value,
  subtitle,
  trend,
  explanation,
  variant = 'default',
}: MetricCardProps) {
  const variantStyles = {
    default: 'border-l-4 border-l-brand',
    success: 'border-l-4 border-l-success',
    warning: 'border-l-4 border-l-warning',
    danger: 'border-l-4 border-l-danger',
  };

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-success' : trend === 'down' ? 'text-danger' : 'text-neutral';

  return (
    <Card className={cn('p-4', variantStyles[variant])}>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-medium text-text-secondary">{title}</p>
            <MetricTooltip explanation={explanation} />
          </div>
          <p className="text-2xl font-bold text-text-primary font-heading">{value}</p>
          {subtitle && (
            <p className="text-xs text-text-muted">{subtitle}</p>
          )}
        </div>
        {trend && (
          <TrendIcon className={cn('h-5 w-5', trendColor)} />
        )}
      </div>
    </Card>
  );
}
