import { FiActivity, FiCalendar, FiCpu, FiFileText } from "react-icons/fi";
import type { FeedbackContext } from "@/features/doctor/feedback/types/feedback.types";
import { formatConfidence, formatFeedbackDate } from "@/features/doctor/feedback/utils/feedback.utils";

interface FeedbackSummaryProps { context: FeedbackContext }

export function FeedbackSummary({ context }: FeedbackSummaryProps) {
  const items = [
    { label: "AI result", value: context.predictedChdType ? `${context.predictionLabel} · ${context.predictedChdType}` : context.predictionLabel, icon: FiActivity },
    { label: "Confidence", value: formatConfidence(context.confidence), icon: FiFileText },
    { label: "Model version", value: context.modelVersion, icon: FiCpu },
    { label: "Analysis completed", value: formatFeedbackDate(context.analysisCompletedAt), icon: FiCalendar },
  ] as const;
  return (
    <section aria-labelledby="feedback-case-summary" className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Case review</p>
          <h2 id="feedback-case-summary" className="mt-1 text-xl font-semibold text-card-foreground">{context.caseReference}</h2>
        </div>
        <span className="w-fit rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Clinical decision support</span>
      </div>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-lg bg-muted/60 p-4">
              <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground"><Icon className="size-4" aria-hidden="true" />{item.label}</dt>
              <dd className="mt-2 text-sm font-semibold leading-5 text-foreground">{item.value}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
