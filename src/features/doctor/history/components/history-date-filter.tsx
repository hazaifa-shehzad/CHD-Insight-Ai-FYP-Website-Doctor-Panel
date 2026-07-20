"use client";

interface HistoryDateFilterProps {
  dateFrom: string;
  dateTo: string;
  onChange: (dates: { dateFrom: string; dateTo: string }) => void;
}

export function HistoryDateFilter({ dateFrom, dateTo, onChange }: HistoryDateFilterProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div>
        <label htmlFor="history-date-from" className="sr-only">History start date</label>
        <input id="history-date-from" type="date" value={dateFrom} max={dateTo || undefined} onChange={(event) => onChange({ dateFrom: event.target.value, dateTo })} className="h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" />
      </div>
      <div>
        <label htmlFor="history-date-to" className="sr-only">History end date</label>
        <input id="history-date-to" type="date" value={dateTo} min={dateFrom || undefined} onChange={(event) => onChange({ dateFrom, dateTo: event.target.value })} className="h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30" />
      </div>
    </div>
  );
}
