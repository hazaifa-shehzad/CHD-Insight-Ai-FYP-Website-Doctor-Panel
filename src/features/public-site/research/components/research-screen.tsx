import { FiAlertTriangle, FiBarChart2, FiDatabase, FiLayers } from "react-icons/fi";

const sections = [
  {
    id: "dataset",
    title: "Dataset",
    icon: FiDatabase,
    points: [
      "Patient-linked prenatal ultrasound and structured clinical records",
      "Quality, missing-data, label, and duplicate-record checks",
      "Patient-level separation to reduce information leakage",
    ],
  },
  {
    id: "model-approach",
    title: "Model Approach",
    icon: FiLayers,
    points: [
      "Ultrasound and clinical evidence are prepared through documented pipelines",
      "The current research task is CHD or Non-CHD classification",
      "Outputs remain decision-support evidence for professional review",
    ],
  },
  {
    id: "evaluation",
    title: "Evaluation",
    icon: FiBarChart2,
    points: [
      "Patient-separated validation with consistent comparison criteria",
      "Sensitivity, specificity, ROC-AUC, PR-AUC, and calibration review",
      "Error analysis prioritises false negatives and difficult-quality cases",
    ],
  },
  {
    id: "limitations",
    title: "Limitations",
    icon: FiAlertTriangle,
    points: [
      "Class imbalance can bias learning and makes accuracy insufficient",
      "Single-dataset findings require external and prospective validation",
      "Image quality, acquisition conditions, and missing context affect reliability",
    ],
  },
] as const;

export function ResearchScreen() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="relative isolate overflow-hidden border-b border-border/70">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_75%_25%,hsl(var(--primary)/0.1),transparent_34%)]" />
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Research</p>
          <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold tracking-[-0.04em] sm:text-5xl lg:text-6xl">Dataset, model approach, evaluation, and limitations</h1>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">A concise overview of the research protocol behind the current CHD or Non-CHD prototype.</p>
          <nav aria-label="Research sections" className="mt-7 flex flex-wrap gap-2">
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`} className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold transition hover:border-primary/40 hover:text-primary">
                {section.title}
              </a>
            ))}
          </nav>
        </div>
      </section>
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        {sections.map(({ id, title, icon: Icon, points }) => (
          <section id={id} key={id} className="grid scroll-mt-24 gap-5 border-b border-border py-10 last:border-0 md:grid-cols-[18rem_1fr]">
            <h2 className="flex items-center gap-3 text-2xl font-semibold"><Icon aria-hidden="true" className="size-6 text-primary" />{title}</h2>
            <ul className="space-y-3 text-sm leading-6 text-muted-foreground">
              {points.map((point) => <li key={point} className="border-l-2 border-primary/30 pl-3">{point}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
