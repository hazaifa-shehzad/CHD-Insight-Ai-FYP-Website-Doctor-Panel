import { FiBookOpen, FiMapPin } from "react-icons/fi";

import { UNIVERSITY_DETAILS } from "@/features/contact/constants/contact.constants";

export function UniversityInformation() {
  return (
    <aside className="border border-border bg-muted/30 p-6" aria-labelledby="university-information-title">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center bg-primary/10 text-primary">
          <FiBookOpen aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Academic context</p>
          <h2 id="university-information-title" className="mt-1 font-semibold text-foreground">University project information</h2>
        </div>
      </div>

      <dl className="mt-6 divide-y divide-border border-y border-border">
        {UNIVERSITY_DETAILS.map((detail) => (
          <div key={detail.label} className="grid gap-1 py-3 sm:grid-cols-[7rem_1fr]">
            <dt className="text-sm font-semibold text-muted-foreground">{detail.label}</dt>
            <dd className="text-sm text-foreground">{detail.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-5 flex items-start gap-2 text-sm leading-6 text-muted-foreground">
        <FiMapPin aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
        Islamabad, Pakistan. Meetings and research discussions should be arranged through the contact form.
      </p>
    </aside>
  );
}
