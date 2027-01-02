import Link from "next/link";

import { buttonStyles } from "@/components/ui/button-styles";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/ui/reveal";

const modelScope = [
  { label: "Current capability", value: "CHD or Non-CHD classification" },
  {
    label: "Inputs",
    value: "Prenatal ultrasound and structured clinical information",
  },
  { label: "Status", value: "Research use only" },
  { label: "Subtype classification", value: "Planned future research" },
  { label: "Locating the defect", value: "Planned future research" },
] as const;

export function ModelScopeScreen() {
  return (
    <main className="beat-paper text-foreground">
      <PageHeader
        title="Current model scope"
        description="The current model is limited to binary classification. Subtype predictions are not available in this version."
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/how-it-works" className={buttonStyles.primary}>
            Review the workflow
          </Link>
          <Link href="/disclaimer" className={buttonStyles.link}>
            Read the medical disclaimer
          </Link>
        </div>
      </PageHeader>
      <dl className="mx-auto w-full max-w-7xl space-y-12 px-4 py-20 sm:px-6 lg:space-y-16 lg:px-10 lg:py-[clamp(3rem,11svh,8rem)]">
        {modelScope.map(({ label, value }) => (
          <Reveal
            key={label}
            className="grid gap-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-baseline lg:gap-16"
          >
            <dt className="text-lg">{label}</dt>
            <dd className="text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-4xl">
              {value}
            </dd>
          </Reveal>
        ))}
      </dl>
    </main>
  );
}
