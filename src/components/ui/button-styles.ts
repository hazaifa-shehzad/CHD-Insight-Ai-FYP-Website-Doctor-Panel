const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-[0.9375rem] font-semibold transition-[background-color,color,transform] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60";

/** One look for every button and button-like link. */
export const buttonStyles = {
  primary: `${base} bg-primary text-primary-foreground hover:bg-primary-hover`,
  secondary: `${base} bg-card text-foreground ring-1 ring-inset ring-input hover:bg-muted`,
  /** For back, cancel and the small actions under an item. */
  quiet:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-[0.9375rem] font-semibold text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-60",
  quietDanger:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-[0.9375rem] font-semibold text-destructive transition-colors hover:bg-destructive/10 disabled:pointer-events-none disabled:opacity-60",
  onNavy: `${base} bg-white text-navy hover:bg-accent`,
  link: "inline-flex min-h-11 items-center gap-2 font-semibold text-primary-strong underline decoration-primary/30 underline-offset-[6px] transition-colors hover:decoration-primary",
} as const;
