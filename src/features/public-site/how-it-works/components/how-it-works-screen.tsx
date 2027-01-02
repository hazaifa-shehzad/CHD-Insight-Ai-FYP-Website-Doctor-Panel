import Link from "next/link";

import { buttonStyles } from "@/components/ui/button-styles";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/ui/reveal";
import { LoopingDemo } from "@/features/home/components/workflow-demo/looping-demo";
import { HOME_WORKFLOW_STEPS } from "@/features/home/constants/home.constants";

const steps = [
  {
    title: "Prepare the case",
    text: "Create an anonymized case and validate the required information.",
  },
  {
    title: "Add evidence",
    text: "Submit prenatal ultrasound images and structured clinical context.",
  },
  {
    title: "Run analysis",
    text: "Process the available evidence for CHD or Non-CHD classification.",
  },
  {
    title: "Review the record",
    text: "Review the result, context, limitations, and protected report.",
  },
] as const;

export function HowItWorksScreen() {
  return (
    <main className="beat-paper text-foreground">
      <PageHeader
        title="From a new case to a professional review"
        description="The portal keeps image evidence, clinical context, analysis, and reporting in one controlled sequence."
      />
      <ol className="mx-auto w-full max-w-7xl space-y-24 px-4 py-20 sm:px-6 lg:space-y-[clamp(4rem,13svh,9rem)] lg:px-10 lg:py-[clamp(3rem,11svh,8rem)]">
        {steps.map(({ title, text }, index) => (
          <li key={title}>
            <Reveal className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
              <div className="lg:pt-6">
                <h2 className="text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-4xl">
                  {title}
                </h2>
                <p className="mt-4 max-w-sm text-lg leading-8">{text}</p>
              </div>
              <LoopingDemo
                step={index}
                label={HOME_WORKFLOW_STEPS[index].demoLabel}
              />
            </Reveal>
          </li>
        ))}
      </ol>
      <section className="bg-field">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-14 sm:px-6 lg:px-10 lg:py-[clamp(2.5rem,7svh,5rem)]">
          <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
            What can the model answer?
          </h2>
          <Link href="/model-scope" className={buttonStyles.primary}>
            View model scope
          </Link>
        </div>
      </section>
    </main>
  );
}
