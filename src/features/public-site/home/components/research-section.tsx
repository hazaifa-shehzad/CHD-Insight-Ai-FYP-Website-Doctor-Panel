import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

import { Reveal } from "@/components/ui/reveal";
import { HOME_RESEARCH_TOPICS } from "@/features/home/constants/home.constants";
import { homeContent } from "@/features/home/content";

export function ResearchSection() {
  const { research } = homeContent;

  return (
    <section className="own-screen beat-paper">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:items-center lg:px-10 lg:py-[clamp(2.25rem,7svh,7rem)]">
        <Reveal>
          <h2 className="text-3xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl">
            {research.title}
          </h2>
          <p className="mt-5 max-w-md text-lg leading-8">
            {research.description}
          </p>
        </Reveal>
        <ul className="-mx-4 sm:mx-0">
          {HOME_RESEARCH_TOPICS.map((topic, index) => (
            <li key={topic.title}>
              <Reveal delay={index * 0.07}>
                <Link
                  href={topic.href}
                  className="group flex items-center gap-6 rounded-xl p-4 transition-colors hover:bg-card sm:p-6 short:py-3.5"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-2xl font-bold tracking-[-0.02em]">
                      {topic.title}
                    </span>
                    <span className="mt-1 block text-lg leading-7">
                      {topic.description}
                    </span>
                  </span>
                  <FiArrowRight
                    aria-hidden="true"
                    className="size-6 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
