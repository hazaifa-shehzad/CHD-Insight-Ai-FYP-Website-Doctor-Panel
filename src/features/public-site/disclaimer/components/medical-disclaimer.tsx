import { FiX } from "react-icons/fi";

import { medicalDisclaimerContent } from "@/features/disclaimer/content";

export function MedicalDisclaimer() {
  return (
    <section
      className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-[clamp(3rem,10svh,7rem)]"
      aria-labelledby="medical-disclaimer-title"
    >
      <div>
        <h2
          id="medical-disclaimer-title"
          className="text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-4xl"
        >
          {medicalDisclaimerContent.title}
        </h2>
        <div className="mt-6 space-y-4 text-lg leading-8">
          {medicalDisclaimerContent.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
      <div className="self-start rounded-xl bg-muted p-6 sm:p-10">
        <h3 className="text-2xl font-bold tracking-[-0.02em]">
          Do not use it for
        </h3>
        <ul className="mt-5 space-y-4 text-lg leading-7">
          {medicalDisclaimerContent.prohibitedUses.map((item) => (
            <li key={item} className="flex gap-3">
              <FiX
                aria-hidden="true"
                className="mt-1 shrink-0 text-destructive"
              />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
