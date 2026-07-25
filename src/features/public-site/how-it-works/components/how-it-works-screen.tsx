import { FiDatabase, FiFileText, FiImage, FiLayers } from "react-icons/fi";

const steps = [
  { title: "Prepare the case", text: "Create an anonymized case and validate the required information.", icon: FiFileText },
  { title: "Add evidence", text: "Submit prenatal ultrasound images and structured clinical context.", icon: FiImage },
  { title: "Run analysis", text: "Process the available evidence for CHD or Non-CHD classification.", icon: FiLayers },
  { title: "Review the record", text: "Review the result, context, limitations, and protected report.", icon: FiDatabase },
] as const;

export function HowItWorksScreen() {
  return (
    <main className="bg-background text-foreground">
      <section className="border-b border-border/70 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">How It Works</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-[-0.04em] sm:text-5xl lg:text-6xl">A clear path from case preparation to professional review</h1>
          <p className="mt-5 max-w-2xl leading-7 text-muted-foreground">The portal keeps image evidence, clinical context, analysis, and reporting in one controlled sequence.</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        {steps.map(({ title, text, icon: Icon }, index) => (
          <section key={title} className="grid gap-4 border-b border-border py-8 last:border-0 md:grid-cols-[5rem_16rem_1fr] md:items-center">
            <span className="text-sm font-semibold text-primary">0{index + 1}</span>
            <h2 className="flex items-center gap-3 text-xl font-semibold"><Icon className="size-5 text-primary" aria-hidden="true" />{title}</h2>
            <p className="leading-7 text-muted-foreground">{text}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
