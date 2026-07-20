import { FiAlertOctagon, FiPhoneCall, FiXCircle } from "react-icons/fi";

import {
  disclaimerPageContent,
  medicalDisclaimerContent,
} from "@/features/disclaimer/content";

export function MedicalDisclaimer() {
  return (
    <section className="border border-destructive/30 bg-destructive/5 p-6 sm:p-8" aria-labelledby="medical-disclaimer-title">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <span className="flex size-12 shrink-0 items-center justify-center bg-destructive text-destructive-foreground">
          <FiAlertOctagon aria-hidden="true" className="size-6" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-destructive">Critical medical notice</p>
          <h2 id="medical-disclaimer-title" className="mt-2 text-2xl font-semibold text-foreground">
            {medicalDisclaimerContent.title}
          </h2>
          <div className="mt-4 space-y-3 leading-7 text-muted-foreground">
            {medicalDisclaimerContent.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        {medicalDisclaimerContent.prohibitedUses.map((item) => (
          <div key={item} className="flex items-start gap-2.5 border border-destructive/20 bg-background p-3 text-sm leading-6 text-foreground">
            <FiXCircle aria-hidden="true" className="mt-1 shrink-0 text-destructive" />
            {item}
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-start gap-3 border-t border-destructive/20 pt-5 text-sm font-semibold leading-6 text-foreground">
        <FiPhoneCall aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
        <p>{disclaimerPageContent.emergencyNotice}</p>
      </div>
    </section>
  );
}
