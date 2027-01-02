import type { IconType } from "react-icons";
import { FiCheck, FiClock, FiUser } from "react-icons/fi";

import { Reveal } from "@/components/ui/reveal";
import { AnswerDiagram } from "@/features/home/components/answer-diagram";
import {
  HOME_SCOPE_DOES,
  HOME_SCOPE_PLANNED,
  HOME_SCOPE_SPECIALIST,
} from "@/features/home/constants/home.constants";
import { homeContent } from "@/features/home/content";

/** What goes in, the two answers that come out, what is next, and what never changes. */
export function ScopeSection() {
  const { scope } = homeContent;

  return (
    <section className="own-screen bg-teal text-white">
      <div className="mx-auto grid w-full max-w-7xl gap-x-14 gap-y-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-y-[clamp(1.25rem,4.5svh,3rem)] lg:px-10 lg:py-[clamp(1.5rem,6svh,6rem)]">
        <Reveal className="lg:col-span-5 lg:self-center">
          <h2 className="text-[2.5rem] font-bold leading-[1.02] tracking-[-0.04em] sm:text-6xl xl:text-7xl short:text-[3.25rem]">
            {scope.question}
          </h2>
          <p className="mt-5 text-2xl font-bold tracking-[-0.02em] short:mt-3 short:text-xl">
            {scope.title}
          </p>
          <p className="mt-2 max-w-lg text-lg leading-8 short:text-base short:leading-7">
            {scope.description}
          </p>
        </Reveal>
        <Reveal delay={0.08} className="lg:col-span-7 lg:self-center">
          <AnswerDiagram />
        </Reveal>
        <Reveal
          delay={0.12}
          className="grid gap-4 sm:grid-cols-2 lg:col-span-12 lg:grid-cols-4 xl:gap-6"
        >
          <ScopeList
            title={scope.does}
            items={HOME_SCOPE_DOES}
            mark={FiCheck}
            className="bg-card text-foreground sm:col-span-2"
            markClassName="bg-primary text-primary-foreground"
          />
          <ScopeList
            title={scope.planned}
            items={HOME_SCOPE_PLANNED}
            mark={FiClock}
            className="border border-dashed border-white/60"
            markClassName="bg-white/15 text-white"
          />
          <ScopeList
            title={scope.specialist}
            items={HOME_SCOPE_SPECIALIST}
            mark={FiUser}
            className="bg-navy"
            markClassName="bg-white text-[#0a2240]"
          />
        </Reveal>
      </div>
    </section>
  );
}

function ScopeList({
  title,
  items,
  mark: Mark,
  className,
  markClassName,
}: {
  title: string;
  items: readonly string[];
  mark: IconType;
  className: string;
  markClassName: string;
}) {
  return (
    <div
      className={`rounded-xl px-5 py-6 sm:px-6 lg:px-5 xl:px-6 short:py-4 ${className}`}
    >
      <h3 className="text-xl font-bold tracking-[-0.02em]">{title}</h3>
      <ul className="mt-4 space-y-3 leading-6 short:mt-2.5 short:space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <span
              aria-hidden="true"
              className={`grid size-6 shrink-0 place-items-center rounded-full text-sm ${markClassName}`}
            >
              <Mark />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
