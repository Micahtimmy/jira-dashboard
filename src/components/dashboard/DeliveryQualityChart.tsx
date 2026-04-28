'use client';

import { memo } from 'react';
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
import { ON_TIME_COLOR, LATE_COLOR, NO_DUE_DATE_COLOR } from '@/lib/utils/constants';
import { truncate, formatPercent } from '@/lib/utils/format';
import type { ContributorStats } from '@/types/processed';

interface DeliveryQualityChartProps {
  contributors: ContributorStats[];
}

function DeliveryQualityChartComponent({ contributors }: DeliveryQualityChartProps) {
  const data = contributors.slice(0, 12).map(c => ({
    name: truncate(c.name, 12),
    fullName: c.name,
    onTime: c.onTime,
    late: c.late,
    noDueDate: c.noDueDate,
    onTimeRate: c.onTimeRate,
    total: c.totalCompleted,
  }));

  interface TooltipPayload {
    name: string;
    fullName: string;
    onTime: number;
    late: number;
    noDueDate: number;
    onTimeRate: number | null;
    total: number;
  }

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: TooltipPayload }> }) => {
    if (!active || !payload || !payload.length) return null;

    const item = payload[0].payload;

    return (
      <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg text-sm">
        <p className="font-semibold mb-1">{item.fullName}</p>
        <div className="space-y-0.5">
          <p className="flex items-center gap-2">
            <span className="w-3 h-3 rounded" style={{ backgroundColor: ON_TIME_COLOR }}></span>
            On-Time: {item.onTime}
          </p>
          <p className="flex items-center gap-2">
            <span className="w-3 h-3 rounded" style={{ backgroundColor: LATE_COLOR }}></span>
            Late: {item.late}
          </p>
          <p className="flex items-center gap-2">
            <span className="w-3 h-3 rounded" style={{ backgroundColor: NO_DUE_DATE_COLOR }}></span>
            No Due Date: {item.noDueDate}
          </p>
        </div>
        <p className="mt-1 pt-1 border-t border-gray-700 text-gray-300">
          On-Time Rate: {formatPercent(item.onTimeRate)}
        </p>
      </div>
    );
  };

  if (contributors.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Delivery Quality
            <MetricTooltip explanation="Shows how many tasks were delivered on-time, late, or had no due date for each contributor." />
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
          Delivery Quality — On-Time vs Late vs No Due Date
          <MetricTooltip explanation="On-time tasks were resolved by or before their due date. Late tasks were resolved after. Tasks with no due date cannot be measured for timeliness." />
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
              formatter={(value) => {
                const labels: Record<string, string> = {
                  onTime: 'On-Time',
                  late: 'Late',
                  noDueDate: 'No Due Date',
                };
                return <span className="text-sm">{labels[value] || value}</span>;
              }}
            />
            <Bar
              dataKey="onTime"
              stackId="a"
              fill={ON_TIME_COLOR}
              name="onTime"
              radius={[0, 0, 0, 0]}
            />
            <Bar
              dataKey="late"
              stackId="a"
              fill={LATE_COLOR}
              name="late"
            />
            <Bar
              dataKey="noDueDate"
              stackId="a"
              fill={NO_DUE_DATE_COLOR}
              name="noDueDate"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export const DeliveryQualityChart = memo(DeliveryQualityChartComponent);
