import { FiDatabase, FiImage, FiInfo, FiLayers } from "react-icons/fi";

import type { ModelInformation } from "@/features/results/types/result.types";

interface MultimodalOverviewProps {
  model: ModelInformation;
}

export function MultimodalOverview({ model }: MultimodalOverviewProps) {
  const items = [
    {
      label: "Image evidence",
      value:
        "Prenatal ultrasound evidence included in the saved input snapshot",
      icon: FiImage,
    },
    {
      label: "Clinical context",
      value: "Structured clinical information included with the case",
      icon: FiDatabase,
    },
    {
      label: "Model version",
      value: model.version,
      icon: FiLayers,
    },
    {
      label: "Confidence context",
      value:
        "No numeric confidence is displayed without a verified analysis output",
      icon: FiInfo,
    },
  ] as const;

  return (
    <section
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      aria-labelledby="multimodal-overview-title"
    >
      <h2
        id="multimodal-overview-title"
        className="text-lg font-semibold text-foreground"
      >
        Multimodal overview
      </h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.map(({ label, value, icon: Icon }) => (
          <article
            key={label}
            className="rounded-xl border border-border bg-muted/25 p-4"
          >
            <Icon aria-hidden="true" className="size-5 text-primary" />
            <h3 className="mt-3 text-sm font-semibold text-foreground">
              {label}
            </h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {value}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
