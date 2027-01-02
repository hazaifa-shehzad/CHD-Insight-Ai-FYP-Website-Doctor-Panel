import { Suspense, type ReactNode } from "react";

import { CaseBoundary } from "@/features/doctor/cases/components/case-boundary";
import { CaseNavigation } from "@/features/doctor/cases/components/case-navigation";

export default async function CaseWorkflowLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;

  return (
    <div className="min-w-0">
      <CaseBoundary key={caseId} caseId={caseId}>
        <Suspense fallback={null}>
          <CaseNavigation caseId={caseId} />
        </Suspense>
        {children}
      </CaseBoundary>
    </div>
  );
}
