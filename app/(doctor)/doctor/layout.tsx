import type { ReactNode } from "react";

import { DoctorShell } from "@/components/navigation/doctor-shell";
import { DoctorAccessGate } from "@/features/auth/components/doctor-access-gate";

export default function DoctorLayout({ children }: { children: ReactNode }) {
  return (
    <DoctorAccessGate>
      <DoctorShell>{children}</DoctorShell>
    </DoctorAccessGate>
  );
}
