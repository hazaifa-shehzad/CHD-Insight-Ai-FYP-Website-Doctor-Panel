import Link from "next/link";
import {
  FiActivity,
  FiArrowRight,
  FiDatabase,
  FiInfo,
  FiLayers,
} from "react-icons/fi";

const modelScope = [
  {
    label: "Current capability",
    value: "CHD or Non-CHD classification",
    icon: FiActivity,
  },
  {
    label: "Inputs",
    value: "Prenatal ultrasound and structured clinical information",
    icon: FiDatabase,
  },
  {
    label: "Status",
    value: "Research prototype",
    icon: FiInfo,
  },
  {
    label: "Subtype classification",
    value: "Planned future research",
    icon: FiLayers,
  },
] as const;

export function ModelScopeScreen() {
  return (
    <main className="bg-background text-foreground">
      <section className="border-b border-border/70 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Model transparency
            </p>
            <h1 className="mt-4 text-balance text-4xl font-semibold tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              Current Model Scope
            </h1>
            <p className="mt-5 max-w-xl text-pretty leading-7 text-muted-foreground">
              The current model is limited to binary classification. Subtype
              predictions are not available in this research prototype.
            </p>
            <Link
              href="/how-it-works"
              className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Review the workflow
              <FiArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <dl className="divide-y divide-border">
              {modelScope.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="grid gap-3 p-5 sm:grid-cols-[12rem_1fr] sm:items-center sm:p-6"
                >
                  <dt className="flex items-center gap-3 text-sm font-semibold text-muted-foreground">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    {label}
                  </dt>
                  <dd className="text-sm font-semibold text-foreground sm:text-base">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </main>
  );
}
