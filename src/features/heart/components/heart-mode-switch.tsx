import { HEART_MODES, type HeartMode } from "@/features/heart/data/conditions";

interface HeartModeSwitchProps {
  readonly mode: HeartMode;
  readonly onChange: (mode: HeartMode) => void;
}

export function HeartModeSwitch({ mode, onChange }: HeartModeSwitchProps) {
  return (
    <div
      role="group"
      aria-label="How to show the heart"
      className="inline-flex rounded-lg border border-border bg-card p-[3px]"
    >
      {HEART_MODES.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={mode === id}
          onClick={() => onChange(id)}
          className={`min-h-10 whitespace-nowrap rounded-md px-3 text-[0.9375rem] font-semibold transition-colors sm:px-4 ${
            mode === id
              ? "bg-primary text-primary-foreground"
              : "text-foreground hover:bg-muted"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
