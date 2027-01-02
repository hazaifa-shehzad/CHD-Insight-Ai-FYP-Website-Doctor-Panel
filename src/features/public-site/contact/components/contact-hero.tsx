import { PageHeader } from "@/components/ui/page-header";
import { contactApiEnabled } from "@/features/contact/api/contact.api";
import { CONTACT_PAGE_CONTENT } from "@/features/contact/constants/contact.constants";

export function ContactHero() {
  return (
    <PageHeader
      title={CONTACT_PAGE_CONTENT.title}
      description={CONTACT_PAGE_CONTENT.description}
      aside={
        <div className="rounded-xl bg-card p-6 sm:p-8">
          <h2 className="text-xl font-semibold tracking-[-0.01em]">
            Please keep patient data out
          </h2>
          <p className="mt-3 leading-7">
            Contact messages are intended for project communication only. Do not
            submit medical images, reports, patient names, record numbers, or
            urgent care requests.
          </p>
          {contactApiEnabled ? (
            <p className="mt-4 leading-7">{CONTACT_PAGE_CONTENT.responseTime}</p>
          ) : null}
        </div>
      }
    />
  );
}
