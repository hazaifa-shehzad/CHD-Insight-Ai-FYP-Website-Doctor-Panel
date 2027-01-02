import { Reveal } from "@/components/ui/reveal";
import { LearningNote } from "@/features/heart/components/learning-note";
import { OneInHundred } from "@/features/home/components/one-in-hundred";
import { homeContent } from "@/features/home/content";

/** How common heart defects are, shown as one heart among a hundred. */
export function PrevalenceSection() {
  const { prevalence } = homeContent;

  return (
    <section className="own-screen beat-paper">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:px-10 lg:py-[clamp(2.25rem,7svh,7rem)] lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center lg:gap-10 xl:gap-14">
        <Reveal>
          <h2 className="max-w-2xl text-3xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl lg:text-[clamp(2rem,3.1vw,2.75rem)]">
            {prevalence.title}
          </h2>
          <p className="mt-4 max-w-lg text-lg leading-8">
            {prevalence.description}
          </p>
          <a
            href={prevalence.sourceHref}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            {prevalence.source}
          </a>
        </Reveal>
        <figure className="relative">
          <OneInHundred />
          <figcaption>
            <p className="mt-5 leading-6 md:absolute md:left-[78.8%] md:top-[66%] md:mt-0 md:text-sm md:leading-5 2xl:text-base 2xl:leading-6">
              <strong className="block whitespace-nowrap font-semibold">
                {prevalence.defect}
              </strong>
              {prevalence.defectNote}
            </p>
            <LearningNote className="mt-4 text-sm leading-6 text-muted-foreground" />
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
