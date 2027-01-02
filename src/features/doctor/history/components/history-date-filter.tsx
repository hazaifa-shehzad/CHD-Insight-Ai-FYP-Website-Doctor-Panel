"use client";

interface HistoryDateFilterProps {
  dateFrom: string;
  dateTo: string;
  onChange: (dates: { dateFrom: string; dateTo: string }) => void;
}

const field =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30";

/** Study dates are calendar days without a time zone. Both days are included. */
export function HistoryDateFilter({
  dateFrom,
  dateTo,
  onChange,
}: HistoryDateFilterProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="block text-xs font-medium text-muted-foreground">
        Study date from
        <input
          type="date"
          value={dateFrom}
          max={dateTo || undefined}
          onChange={(event) =>
            onChange({ dateFrom: event.target.value, dateTo })
          }
          className={`mt-1 ${field}`}
        />
      </label>
      <label className="block text-xs font-medium text-muted-foreground">
        Study date to
        <input
          type="date"
          value={dateTo}
          min={dateFrom || undefined}
          onChange={(event) =>
            onChange({ dateFrom, dateTo: event.target.value })
          }
          className={`mt-1 ${field}`}
        />
      </label>
    </div>
  );
}
