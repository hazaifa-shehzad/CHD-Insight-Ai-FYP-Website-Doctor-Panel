import { RESULT_DISCLAIMER } from "@/features/results/constants/result.constants";

interface ResultDisclaimerProps {
  text?: string;
}

export function ResultDisclaimer({
  text = RESULT_DISCLAIMER,
}: ResultDisclaimerProps) {
  return (
    <div className="border-t border-border bg-muted/40 px-6 py-5 sm:px-8">
      <h3 className="font-semibold text-foreground">This is not a diagnosis</h3>
      <p className="mt-1 max-w-4xl text-[0.9375rem] leading-7 text-foreground">
        {text}
      </p>
    </div>
  );
}
