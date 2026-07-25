const sections = [
  ["Purpose", "CHD Insight AI explores how prenatal ultrasound and structured clinical information can support a clearer congenital heart disease review workflow."],
  ["Current scope", "The current research prototype is limited to CHD or Non-CHD classification."],
  ["Clinical context", "The product organises submitted evidence and analysis records for review by authorized healthcare users."],
  ["Project status", "The system remains a research prototype and requires further external and prospective validation."],
] as const;

export function AboutScreen() {
  return (
    <main className="bg-background text-foreground">
      <section className="border-b border-border/70 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">About</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-[-0.04em] sm:text-5xl lg:text-6xl">A focused research prototype for prenatal CHD review</h1>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        {sections.map(([title, text]) => (
          <section key={title} className="grid gap-3 border-b border-border py-8 last:border-0 md:grid-cols-[14rem_1fr]">
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="max-w-3xl leading-7 text-muted-foreground">{text}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
