import { FiAlertTriangle } from "react-icons/fi";
import { RESULT_DISCLAIMER } from "@/features/results/constants/result.constants";

interface ResultDisclaimerProps {
  text?: string;
}

export function ResultDisclaimer({
  text = RESULT_DISCLAIMER,
}: ResultDisclaimerProps) {
  return (
    <aside
      className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5 text-amber-900 dark:text-amber-100 sm:p-6"
      aria-labelledby="result-disclaimer-title"
    >
      <div className="flex items-start gap-3">
        <FiAlertTriangle
          className="mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />
        <div>
          <h2 id="result-disclaimer-title" className="font-semibold">
            Clinical decision-support disclaimer
          </h2>
          <p className="mt-2 text-sm leading-6 opacity-90">{text}</p>
        </div>
      </div>
    </aside>
  );
}
