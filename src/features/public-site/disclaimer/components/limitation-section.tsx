import { FiAlertTriangle, FiArrowRight, FiShield } from "react-icons/fi";

import { limitations } from "@/features/disclaimer/content";

export function LimitationSection() {
  return (
    <section className="py-16 sm:py-20" aria-labelledby="limitations-title">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Known limitations</p>
          <h2 id="limitations-title" className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Conditions that restrict safe interpretation
          </h2>
          <p className="mt-5 leading-8 text-muted-foreground">
            These limitations should be reviewed before any model output, research result, or interface demonstration is discussed.
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          {limitations.map((limitation) => (
            <article key={limitation.title} className="border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-10 items-center justify-center bg-primary/10 text-primary">
                  {limitation.severity === "Critical" ? (
                    <FiAlertTriangle aria-hidden="true" />
                  ) : (
                    <FiShield aria-hidden="true" />
                  )}
                </span>
                <span className={`border px-2.5 py-1 text-xs font-semibold ${
                  limitation.severity === "Critical"
                    ? "border-destructive/30 bg-destructive/5 text-destructive"
                    : "border-border bg-muted text-muted-foreground"
                }`}>
                  {limitation.severity}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-foreground">{limitation.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{limitation.description}</p>
              <div className="mt-5 flex items-start gap-2.5 border-l-2 border-primary pl-3 text-sm leading-6 text-foreground">
                <FiArrowRight aria-hidden="true" className="mt-1 shrink-0 text-primary" />
                <p>{limitation.action}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
