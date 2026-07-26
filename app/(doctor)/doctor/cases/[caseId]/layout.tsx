import { Suspense, type ReactNode } from "react";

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
      <Suspense fallback={null}>
        <CaseNavigation caseId={caseId} />
      </Suspense>
      {children}
    </div>
  );
}
