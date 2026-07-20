import { HiOutlineExclamationTriangle } from "react-icons/hi2";

interface ReportDisclaimerProps {
  text: string;
}

export function ReportDisclaimer({ text }: ReportDisclaimerProps) {
  return (
    <aside className="flex gap-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-5 text-sm leading-6 text-amber-950 dark:text-amber-100">
      <HiOutlineExclamationTriangle
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0"
      />
      <div>
        <h2 className="font-semibold">Clinical disclaimer</h2>
        <p className="mt-1 opacity-90">{text}</p>
      </div>
    </aside>
  );
}
