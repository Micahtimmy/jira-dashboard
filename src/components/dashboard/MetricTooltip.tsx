'use client';

import { Info } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/Tooltip';

interface MetricTooltipProps {
  explanation: string;
  className?: string;
}

export function MetricTooltip({ explanation, className }: MetricTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className={`inline-flex items-center justify-center p-0.5 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-1 ${className || ''}`}
          aria-label="More information"
        >
          <Info className="h-3.5 w-3.5 text-text-muted" />
        </button>
      </TooltipTrigger>
      <TooltipContent>
        <p className="text-sm leading-relaxed">{explanation}</p>
      </TooltipContent>
    </Tooltip>
  );
}
