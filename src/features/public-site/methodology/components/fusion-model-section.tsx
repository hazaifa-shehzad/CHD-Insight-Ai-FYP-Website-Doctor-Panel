import { FiArrowDown, FiDatabase, FiGitMerge, FiImage } from "react-icons/fi";

import { METHODOLOGY_SECTION_IDS } from "@/features/methodology/constants/methodology.constants";
import { fusionStages } from "@/features/methodology/content";

export function FusionModelSection() {
  return (
    <section id={METHODOLOGY_SECTION_IDS.fusion} className="scroll-mt-24 border-y border-border bg-card py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Multimodal fusion</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Combine evidence without hiding modality disagreement
          </h2>
          <p className="mt-5 leading-8 text-muted-foreground">
            Fusion takes place after the image and clinical branches have learned useful standalone representations. The combined model remains comparable with both baselines.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[0.7fr_auto_0.7fr_auto_1fr] lg:items-center">
          <div className="border border-border bg-background p-5 text-center shadow-sm">
            <FiImage aria-hidden="true" className="mx-auto size-7 text-primary" />
            <h3 className="mt-3 font-semibold text-foreground">Ultrasound embedding</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Visual representation and image confidence</p>
          </div>
          <FiArrowDown aria-hidden="true" className="mx-auto size-5 text-muted-foreground lg:-rotate-90" />
          <div className="border border-border bg-background p-5 text-center shadow-sm">
            <FiDatabase aria-hidden="true" className="mx-auto size-7 text-primary" />
            <h3 className="mt-3 font-semibold text-foreground">Clinical embedding</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Tabular context and clinical confidence</p>
          </div>
          <FiArrowDown aria-hidden="true" className="mx-auto size-5 text-muted-foreground lg:-rotate-90" />
          <div className="border border-primary/30 bg-primary/5 p-6 text-center">
            <FiGitMerge aria-hidden="true" className="mx-auto size-8 text-primary" />
            <h3 className="mt-3 font-semibold text-foreground">Attention-guided gated fusion</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Joint representation, final probability, and modality contribution summary</p>
          </div>
        </div>

        <ol className="mt-10 grid gap-px overflow-hidden border border-border bg-border md:grid-cols-2 xl:grid-cols-4">
          {fusionStages.map((stage, index) => (
            <li key={stage.title} className="bg-background p-5">
              <span className="text-sm font-semibold tabular-nums text-primary">0{index + 1}</span>
              <h3 className="mt-3 font-semibold text-foreground">{stage.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{stage.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
