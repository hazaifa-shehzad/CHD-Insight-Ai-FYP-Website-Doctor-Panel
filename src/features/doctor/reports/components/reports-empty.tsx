import Link from "next/link";
import { HiOutlineDocumentText } from "react-icons/hi2";

import { buttonStyles } from "@/components/ui/button-styles";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";

export function ReportsEmpty({
  caseId,
  filtered,
}: {
  caseId?: string;
  filtered: boolean;
}) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
      <HiOutlineDocumentText
        aria-hidden="true"
        className="mx-auto size-9 text-muted-foreground"
      />
      <h2 className="mt-4 font-semibold text-foreground">
        {filtered
          ? "No reports match these filters"
          : caseId
            ? "This case has no report yet"
            : "No reports generated yet"}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {filtered
          ? "Change or clear the filters to see other reports."
          : "Complete a case analysis and generate its report from the result page."}
      </p>
      {filtered ? null : (
        <Link
          href={
            caseId ? `${CASE_ROUTES.details(caseId)}/result` : "/doctor/history"
          }
          className={`${buttonStyles.primary} mt-5`}
        >
          {caseId ? "Go to the result" : "Open case history"}
        </Link>
      )}
    </div>
  );
}
