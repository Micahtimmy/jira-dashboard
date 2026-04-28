'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { DayPicker, DateRange } from 'react-day-picker';
import * as Popover from '@radix-ui/react-popover';
import { cn } from '@/lib/utils/cn';
import { Button } from './Button';

import 'react-day-picker/dist/style.css';

interface DateRangePickerProps {
  dateFrom: Date | null;
  dateTo: Date | null;
  onDateChange: (from: Date, to: Date) => void;
  className?: string;
}

export function DateRangePicker({
  dateFrom,
  dateTo,
  onDateChange,
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);

  const handleSelect = (range: DateRange | undefined) => {
    if (range?.from && range?.to) {
      onDateChange(range.from, range.to);
      setOpen(false);
    }
  };

  const selected: DateRange | undefined = dateFrom && dateTo
    ? { from: dateFrom, to: dateTo }
    : undefined;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-start text-left font-normal',
            !dateFrom && 'text-text-muted',
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {dateFrom && dateTo ? (
            <>
              {format(dateFrom, 'MMM d, yyyy')} - {format(dateTo, 'MMM d, yyyy')}
            </>
          ) : (
            <span>Pick a date range</span>
          )}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="z-50 w-auto rounded-card border border-border bg-white p-4 shadow-elevated"
          align="start"
          sideOffset={4}
        >
          <DayPicker
            mode="range"
            defaultMonth={dateFrom || new Date()}
            selected={selected}
            onSelect={handleSelect}
            numberOfMonths={2}
            disabled={{ after: new Date() }}
            classNames={{
              months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
              month: 'space-y-4',
              caption: 'flex justify-center pt-1 relative items-center',
              caption_label: 'text-sm font-medium',
              nav: 'space-x-1 flex items-center',
              nav_button:
                'h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 border border-gray-200 rounded-md flex items-center justify-center',
              nav_button_previous: 'absolute left-1',
              nav_button_next: 'absolute right-1',
              table: 'w-full border-collapse space-y-1',
              head_row: 'flex',
              head_cell:
                'text-text-muted rounded-md w-9 font-normal text-[0.8rem]',
              row: 'flex w-full mt-2',
              cell: 'h-9 w-9 text-center text-sm p-0 relative focus-within:relative focus-within:z-20',
              day: 'h-9 w-9 p-0 font-normal hover:bg-gray-100 rounded-md',
              day_range_start: 'day-range-start bg-brand text-white hover:bg-brand',
              day_range_end: 'day-range-end bg-brand text-white hover:bg-brand',
              day_selected:
                'bg-brand text-white hover:bg-brand hover:text-white focus:bg-brand focus:text-white',
              day_today: 'bg-gray-100',
              day_outside: 'text-text-muted opacity-50',
              day_disabled: 'text-text-muted opacity-50',
              day_range_middle:
                'aria-selected:bg-blue-50 aria-selected:text-brand',
              day_hidden: 'invisible',
            }}
          />
          <Popover.Arrow className="fill-white" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
