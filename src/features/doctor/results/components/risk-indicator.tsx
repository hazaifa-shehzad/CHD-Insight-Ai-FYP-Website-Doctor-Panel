import { FiAlertTriangle, FiInfo, FiShield } from "react-icons/fi";
import type { IconType } from "react-icons";
import { RISK_LEVEL_META } from "@/features/results/constants/result.constants";
import type { RiskLevel } from "@/features/results/types/result.types";

interface RiskIndicatorProps {
  riskLevel: RiskLevel;
}

const riskStyles: Record<
  RiskLevel,
  { icon: IconType; className: string; badgeClassName: string }
> = {
  LOW: {
    icon: FiShield,
    className:
      "border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300",
    badgeClassName: "bg-emerald-500/10",
  },
  MODERATE: {
    icon: FiInfo,
    className:
      "border-amber-500/20 bg-amber-500/5 text-amber-700 dark:text-amber-300",
    badgeClassName: "bg-amber-500/10",
  },
  HIGH: {
    icon: FiAlertTriangle,
    className:
      "border-destructive/20 bg-destructive/5 text-destructive",
    badgeClassName: "bg-destructive/10",
  },
};

export function RiskIndicator({ riskLevel }: RiskIndicatorProps) {
  const meta = RISK_LEVEL_META[riskLevel];
  const style = riskStyles[riskLevel];
  const RiskIcon = style.icon;

  return (
    <section
      className={`rounded-xl border p-5 shadow-sm sm:p-6 ${style.className}`}
      aria-labelledby="risk-indicator-title"
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${style.badgeClassName}`}
        >
          <RiskIcon className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] opacity-80">
            Review priority
          </p>
          <h2
            id="risk-indicator-title"
            className="mt-1 text-lg font-semibold text-foreground"
          >
            {meta.label}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {meta.description}
          </p>
        </div>
      </div>
    </section>
  );
}
