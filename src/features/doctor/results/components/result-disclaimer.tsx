import { RESULT_DISCLAIMER } from "@/features/results/constants/result.constants";

/** The limits saved with this result, followed by the product's own. */
export function ResultDisclaimer({ text }: { text: string }) {
  return (
    <div className="border-t border-border bg-muted/40 px-6 py-5 sm:px-8">
      <h3 className="font-semibold text-foreground">This is not a diagnosis</h3>
      <p className="mt-1 max-w-4xl text-[0.9375rem] leading-7 text-foreground">
        {text}
      </p>
      <p className="mt-2 max-w-4xl text-[0.9375rem] leading-7 text-foreground">
        {RESULT_DISCLAIMER}
      </p>
    </div>
  );
}
