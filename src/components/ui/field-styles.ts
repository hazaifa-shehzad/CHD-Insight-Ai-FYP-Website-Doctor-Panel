/** One look for every text box, number box and list in the clinical forms. */
export const controlStyles =
  "w-full rounded-lg border border-input bg-card px-3.5 text-base text-foreground outline-none transition placeholder:text-muted-foreground hover:border-primary/60 focus:border-primary focus:ring-2 focus:ring-primary/20 aria-[invalid=true]:border-destructive aria-[invalid=true]:focus:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-60 sm:text-[0.9375rem]";

/** A row of choices where exactly one is on. Each choice holds a radio input. */
export const choiceStyles = {
  row: "flex h-12 gap-1 rounded-lg border border-input bg-card p-1",
  item: "relative grid flex-[1_1_auto] cursor-pointer place-items-center rounded-md px-1.5 text-center text-sm font-semibold leading-tight text-muted-foreground transition-colors hover:bg-muted sm:px-2 sm:text-[0.9375rem] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-disabled:cursor-not-allowed has-disabled:opacity-60",
  /** The chosen answer, and the quieter look for "no answer yet". */
  on: "has-checked:bg-primary has-checked:text-primary-foreground",
  onQuiet: "has-checked:bg-muted has-checked:text-foreground",
  input: "absolute inset-0 cursor-[inherit] opacity-0",
} as const;
