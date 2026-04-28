'use client';

import { memo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
  LabelList,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { MetricTooltip } from './MetricTooltip';
import { METRIC_EXPLANATIONS, CHART_COLORS } from '@/lib/utils/constants';
import { truncate } from '@/lib/utils/format';
import type { ContributorStats } from '@/types/processed';

interface ContributionBarChartProps {
  contributors: ContributorStats[];
}

function ContributionBarChartComponent({ contributors }: ContributionBarChartProps) {
  const data = contributors
    .slice(0, 15)
    .map((c, index) => ({
      name: truncate(c.name, 15),
      fullName: c.name,
      score: c.weightedScore,
      rank: index + 1,
    }));

  const avgScore = contributors.length > 0
    ? Math.round(contributors.reduce((sum, c) => sum + c.weightedScore, 0) / contributors.length)
    : 0;

  const maxScore = Math.max(...data.map(d => d.score), 1);

  interface TooltipPayload {
    name: string;
    fullName: string;
    score: number;
    rank: number;
  }

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: TooltipPayload }> }) => {
    if (!active || !payload || !payload.length) return null;

    const item = payload[0].payload;
    const contributor = contributors.find(c => c.name === item.fullName);

    return (
      <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg text-sm">
        <p className="font-semibold">{item.fullName}</p>
        <p className="text-gray-300">Score: {item.score} points</p>
        {contributor && (
          <div className="mt-1 text-xs text-gray-400">
            {Object.entries(contributor.priorityCounts)
              .filter(([, count]) => count > 0)
              .map(([name, count]) => (
                <span key={name} className="mr-2">{name}: {count}</span>
              ))}
          </div>
        )}
      </div>
    );
  };

  if (contributors.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Weighted Contribution Score
            <MetricTooltip explanation={METRIC_EXPLANATIONS.weightedScore} />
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
          Weighted Contribution Score
          <MetricTooltip explanation={METRIC_EXPLANATIONS.weightedScore} />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 20, right: 60, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
            <XAxis type="number" domain={[0, maxScore * 1.1]} />
            <YAxis
              type="category"
              dataKey="name"
              width={100}
              tick={{ fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              x={avgScore}
              stroke="#6b7280"
              strokeDasharray="5 5"
              label={{
                value: `Team avg: ${avgScore}`,
                position: 'top',
                fill: '#6b7280',
                fontSize: 11,
              }}
            />
            <Bar dataKey="score" radius={[0, 4, 4, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={index === 0 ? '#10b981' : CHART_COLORS[index % CHART_COLORS.length]}
                />
              ))}
              <LabelList
                dataKey="score"
                position="right"
                fill="#374151"
                fontSize={12}
                fontWeight={600}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export const ContributionBarChart = memo(ContributionBarChartComponent);
