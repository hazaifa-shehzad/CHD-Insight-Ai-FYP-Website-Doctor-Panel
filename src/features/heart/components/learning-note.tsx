/** Must stay next to the heart wherever types of CHD are shown. */
export function LearningNote({ className = "" }: { className?: string }) {
  return (
    <p className={className}>
      For learning only. Today CHD Insight AI reports CHD or{" "}
      <span className="whitespace-nowrap">Non-CHD</span>. Naming the type is
      planned for future research.
    </p>
  );
}
