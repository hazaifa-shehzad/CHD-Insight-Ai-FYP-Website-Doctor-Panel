"use client";

import { useState, type ReactNode } from "react";
import { FiChevronDown } from "react-icons/fi";

/** A closed section. Its content is only built once it has been opened. */
export function ResultDisclosure({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="group rounded-xl border border-border bg-card shadow-sm"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-6 py-4 focus-visible:outline-2 focus-visible:outline-ring sm:px-8 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-semibold text-foreground">{title}</span>
          <span className="text-[0.9375rem] text-muted-foreground">{note}</span>
        </span>
        <FiChevronDown
          className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>
      {open ? (
        <div className="border-t border-border px-6 py-5 sm:px-8">
          {children}
        </div>
      ) : null}
    </details>
  );
}
