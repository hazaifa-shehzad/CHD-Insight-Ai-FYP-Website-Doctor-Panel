import { HiOutlineMagnifyingGlass, HiOutlineXMark } from "react-icons/hi2";

interface CaseSearchProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function CaseSearch({
  value,
  onChange,
  disabled = false,
}: CaseSearchProps) {
  return (
    <div className="relative min-w-0 flex-1">
      <HiOutlineMagnifyingGlass
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
      />
      <input
        aria-label="Search cases"
        className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-10 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        maxLength={200}
        placeholder="Search case reference or facility"
        type="search"
        value={value}
      />
      {value ? (
        <button
          aria-label="Clear case search"
          className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          onClick={() => onChange("")}
          type="button"
        >
          <HiOutlineXMark aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
