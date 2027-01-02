"use client";

import { useEffect, useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import { HISTORY_SEARCH_LIMIT } from "@/features/doctor/history/utils/history-query.utils";

interface HistorySearchProps {
  value: string;
  onChange: (value: string) => void;
}

/** Shows each key at once, and searches after a short pause. */
export function HistorySearch({ value, onChange }: HistorySearchProps) {
  const [text, setText] = useState(value);
  const [shown, setShown] = useState(value);
  // The address can change by itself: reset, back or forward.
  if (shown !== value) {
    setShown(value);
    if (text.trim() !== value) setText(value);
  }
  useEffect(() => {
    if (text.trim() === value) return;
    const timer = setTimeout(() => onChange(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text, value, onChange]);

  return (
    <div className="relative min-w-0 flex-1">
      <label htmlFor="history-search" className="sr-only">
        Search case reference or facility
      </label>
      <FiSearch
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id="history-search"
        type="search"
        value={text}
        maxLength={HISTORY_SEARCH_LIMIT}
        onChange={(event) => setText(event.target.value)}
        placeholder="Search case reference or facility"
        className="h-11 w-full rounded-lg border border-input bg-background pl-10 pr-10 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30 [&::-webkit-search-cancel-button]:hidden"
      />
      {text ? (
        <button
          type="button"
          onClick={() => {
            setText("");
            onChange("");
          }}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <FiX aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
