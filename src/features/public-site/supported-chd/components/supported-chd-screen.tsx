import { ClassificationOverview } from "@/features/supported-chd/components/classification-overview";
import { ChdTypesGrid } from "@/features/supported-chd/components/chd-types-grid";
import { MedicalWarning } from "@/features/supported-chd/components/medical-warning";
import { SupportedChdHero } from "@/features/supported-chd/components/supported-chd-hero";

export function SupportedChdScreen() {
  return (
    <main className="overflow-x-clip bg-background text-foreground">
      <SupportedChdHero />
      <ClassificationOverview />
      <ChdTypesGrid />
      <MedicalWarning />
    </main>
  );
}
