import Link from "next/link";

import { PublicSafetyNote } from "@/components/public-safety-note";
import { buttonStyles } from "@/components/ui/button-styles";
import { Reveal } from "@/components/ui/reveal";
import { homeContent } from "@/features/home/content";

export function FinalCta() {
  const { cta } = homeContent;

  return (
    <section className="room beat-paper relative overflow-hidden">
      <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-20 lg:px-10 lg:py-[clamp(4rem,12svh,7rem)]">
        <Reveal>
          <h2 className="text-4xl font-bold leading-[1.04] tracking-[-0.035em] sm:text-6xl">
            {cta.title}
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-8">{cta.description}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/login" className={buttonStyles.primary}>
              {cta.primaryAction}
            </Link>
            <Link href="/model-scope" className={buttonStyles.link}>
              {cta.secondaryAction}
            </Link>
          </div>
        </Reveal>
        <PublicSafetyNote className="max-w-md lg:justify-self-end" />
      </div>
    </section>
  );
}
