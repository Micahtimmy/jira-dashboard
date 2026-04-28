'use client';

import { memo, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { MetricTooltip } from './MetricTooltip';
import { METRIC_EXPLANATIONS, getPriorityColor } from '@/lib/utils/constants';
import { truncate } from '@/lib/utils/format';
import type { ContributorStats } from '@/types/processed';

interface PriorityBreakdownChartProps {
  contributors: ContributorStats[];
  priorityNames: string[];
}

function PriorityBreakdownChartComponent({
  contributors,
  priorityNames,
}: PriorityBreakdownChartProps) {
  const data = useMemo(() => {
    return contributors.slice(0, 12).map(c => {
      const entry: Record<string, string | number> = {
        name: truncate(c.name, 12),
        fullName: c.name,
      };

      priorityNames.forEach(priority => {
        entry[priority] = c.priorityCounts[priority] || 0;
      });

      return entry;
    });
  }, [contributors, priorityNames]);

  const activePriorities = useMemo(() => {
    return priorityNames.filter(priority =>
      contributors.some(c => (c.priorityCounts[priority] || 0) > 0)
    );
  }, [contributors, priorityNames]);

  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean;
    payload?: Array<{
      name: string;
      value: number;
      color: string;
    }>;
    label?: string
  }) => {
    if (!active || !payload || !payload.length) return null;

    const total = payload.reduce((sum, p) => sum + (p.value || 0), 0);

    return (
      <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg text-sm">
        <p className="font-semibold mb-1">{label}</p>
        <div className="space-y-0.5">
          {payload.map(p => (
            <p key={p.name} className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded"
                style={{ backgroundColor: p.color }}
              ></span>
              {p.name}: {p.value}
            </p>
          ))}
        </div>
        <p className="mt-1 pt-1 border-t border-gray-700 text-gray-300">
          Total: {total}
        </p>
      </div>
    );
  };

  if (contributors.length === 0 || activePriorities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Task Complexity — Priority Breakdown
            <MetricTooltip explanation={METRIC_EXPLANATIONS.priorityBreakdown} />
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[400px] flex items-center justify-center">
          <p className="text-text-muted">No data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Task Complexity — Priority Breakdown per Contributor
          <MetricTooltip explanation={METRIC_EXPLANATIONS.priorityBreakdown} />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11 }}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="top"
              height={36}
            />
            {activePriorities.map((priority, index) => (
              <Bar
                key={priority}
                dataKey={priority}
                fill={getPriorityColor(priority)}
                radius={index === activePriorities.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export const PriorityBreakdownChart = memo(PriorityBreakdownChartComponent);
