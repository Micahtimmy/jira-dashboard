'use client';

import { FileQuestion, Search, AlertCircle } from 'lucide-react';

interface EmptyStateProps {
  type: 'no-data' | 'not-configured' | 'error' | 'no-query';
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ type, title, description, action }: EmptyStateProps) {
  const icons = {
    'no-data': FileQuestion,
    'not-configured': AlertCircle,
    'error': AlertCircle,
    'no-query': Search,
  };

  const Icon = icons[type];

  const iconColors = {
    'no-data': 'text-text-muted',
    'not-configured': 'text-warning',
    'error': 'text-danger',
    'no-query': 'text-brand',
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className={`p-4 rounded-full bg-gray-100 mb-4 ${iconColors[type]}`}>
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-lg font-semibold text-text-primary mb-2">{title}</h3>
      <p className="text-sm text-text-secondary max-w-md mb-4">{description}</p>
      {action && (
        <div className="mt-2">
          {action}
        </div>
      )}
    </div>
  );
}
