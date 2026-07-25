import type { ReactNode } from "react";

import { CaseStepNavigation } from "@/features/doctor/cases/components/case-step-navigation";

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
      <CaseStepNavigation caseId={caseId} />
      {children}
    </div>
  );
}
