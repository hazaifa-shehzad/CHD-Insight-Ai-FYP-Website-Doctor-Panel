import { FiAlertCircle, FiShield } from "react-icons/fi";

export function MethodologyDisclaimer() {
  return (
    <aside className="bg-card py-12" aria-labelledby="methodology-disclaimer-title">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-5 border border-border bg-background p-6 shadow-sm sm:grid-cols-[auto_1fr] sm:p-7">
          <span className="flex size-11 items-center justify-center bg-primary/10 text-primary">
            <FiShield aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 id="methodology-disclaimer-title" className="text-lg font-semibold text-foreground">Methodology status and responsible use</h2>
            <p className="mt-2 leading-7 text-muted-foreground">
              This methodology describes the current research protocol and may be refined when validation evidence identifies a safer or more reliable approach. Results from this workflow are experimental and must not be used as an independent diagnosis, treatment recommendation, or substitute for qualified fetal cardiology assessment.
            </p>
            <p className="mt-4 flex items-start gap-2 text-sm font-medium text-foreground">
              <FiAlertCircle aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
              Any future clinical deployment requires external validation, regulatory review, security controls, and institution-approved governance.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
