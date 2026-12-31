import { limitations } from "@/features/disclaimer/content";

const groups = ["Critical", "Important"] as const;

export function LimitationSection() {
  return (
    <section className="bg-navy text-white" aria-labelledby="limitations-title">
      <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-[clamp(3rem,10svh,7rem)]">
        <h2
          id="limitations-title"
          className="max-w-3xl text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-5xl"
        >
          Known limitations
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-navy-muted">
          These limitations should be reviewed before any model output, research
          result, or interface demonstration is discussed.
        </p>
        <div className="mt-14 grid gap-14 lg:grid-cols-2 lg:gap-20">
          {groups.map((group) => (
            <div key={group}>
              <h3 className="text-2xl font-bold tracking-[-0.02em]">
                {group}
              </h3>
              <ul className="mt-6 space-y-10">
                {limitations
                  .filter((limitation) => limitation.severity === group)
                  .map((limitation) => (
                    <li key={limitation.title}>
                      <h4 className="text-xl font-semibold tracking-[-0.01em]">
                        {limitation.title}
                      </h4>
                      <p className="mt-2 leading-7 text-navy-muted">
                        {limitation.description}
                      </p>
                      <p className="mt-2 leading-7">{limitation.action}</p>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
