import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/ui/reveal";

const sections = [
  {
    id: "dataset",
    title: "Dataset",
    points: [
      "Patient-linked prenatal ultrasound and structured clinical records",
      "Quality, missing-data, label, and duplicate-record checks",
      "Patient-level separation to reduce information leakage",
    ],
  },
  {
    id: "model-approach",
    title: "Model approach",
    points: [
      "Ultrasound and clinical evidence are prepared through documented pipelines",
      "The current research task is CHD or Non-CHD classification",
      "Outputs remain decision-support evidence for professional review",
    ],
  },
  {
    id: "evaluation",
    title: "Evaluation",
    points: [
      "Patient-separated validation with consistent comparison criteria",
      "Sensitivity, specificity, ROC-AUC, PR-AUC, and calibration review",
      "Error analysis prioritizes false negatives and difficult-quality cases",
    ],
  },
  {
    id: "limitations",
    title: "Limitations",
    points: [
      "Class imbalance can bias learning and makes accuracy insufficient",
      "Single-dataset findings require external and prospective validation",
      "Image quality, acquisition conditions, and missing context affect reliability",
    ],
  },
] as const;

export function ResearchScreen() {
  return (
    <main className="beat-paper text-foreground">
      <PageHeader
        title="How the system is built and tested"
        description="A concise overview of the research protocol behind the current CHD or Non-CHD model."
        aside={
          <nav aria-label="Research sections" className="lg:justify-self-end">
            <ul className="-mx-3 lg:mx-0">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="inline-flex min-h-12 items-center rounded-lg px-3 text-2xl font-bold tracking-[-0.02em] transition-colors hover:text-primary-strong"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        }
      />
      <div className="mx-auto w-full max-w-7xl space-y-20 px-4 py-20 sm:px-6 lg:space-y-[clamp(4rem,11svh,8rem)] lg:px-10 lg:py-[clamp(3rem,11svh,8rem)]">
        {sections.map(({ id, title, points }) => (
          <section
            id={id}
            key={id}
            className="grid scroll-mt-28 gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16"
          >
            <h2 className="text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-4xl">
              {title}
            </h2>
            <ul className="space-y-5">
              {points.map((point, index) => (
                <li key={point}>
                  <Reveal delay={index * 0.06}>
                    <p className="max-w-3xl text-xl leading-8">{point}</p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
