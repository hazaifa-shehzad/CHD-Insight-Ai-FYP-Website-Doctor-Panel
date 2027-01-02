import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

import { buttonStyles } from "@/components/ui/button-styles";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/ui/reveal";

const sections = [
  {
    title: "Current scope",
    text: "The current version is limited to CHD or Non-CHD classification.",
  },
  {
    title: "Clinical context",
    text: "The product organizes submitted evidence and analysis records for review by authorized healthcare users.",
  },
  {
    title: "Project status",
    text: "The system is for research use and requires further external and prospective validation.",
  },
] as const;

export function AboutScreen() {
  return (
    <main className="beat-paper text-foreground">
      <PageHeader
        title="An AI research platform for prenatal CHD review"
        description="CHD Insight AI is a Final Year Project at Iqra University Islamabad."
        aside={
          <Image
            src="/brand/mark.webp"
            alt=""
            width={560}
            height={560}
            priority
            className="mx-auto hidden h-80 w-auto object-contain lg:block"
          />
        }
      />
      <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-[clamp(3rem,11svh,8rem)]">
        <Reveal className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <h2 className="text-2xl font-bold tracking-[-0.02em]">Purpose</h2>
          <p className="max-w-3xl text-2xl font-medium leading-[1.4] tracking-[-0.015em] sm:text-3xl sm:leading-[1.35]">
            CHD Insight AI explores how prenatal ultrasound and structured
            clinical information can support a clearer congenital heart disease
            review workflow.
          </p>
        </Reveal>
        <div className="mt-20 grid gap-12 md:grid-cols-3 lg:mt-[clamp(4rem,11svh,8rem)] lg:gap-16">
          {sections.map(({ title, text }, index) => (
            <Reveal key={title} delay={index * 0.08}>
              <h2 className="text-2xl font-bold tracking-[-0.02em]">
                {title}
              </h2>
              <p className="mt-3 text-lg leading-8">{text}</p>
            </Reveal>
          ))}
        </div>
        <Link href="/model-scope" className={`${buttonStyles.link} mt-16`}>
          See the model scope
          <FiArrowRight aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}
