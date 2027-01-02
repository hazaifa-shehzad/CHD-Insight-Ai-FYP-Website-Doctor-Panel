export function PublicSafetyNote({ className = "" }: { className?: string }) {
  return (
    <aside aria-label="Safety statement" className={className}>
      <p className="leading-7">
        CHD Insight AI is a research system for clinical decision support. It
        does not provide a diagnosis or replace qualified specialist assessment.
      </p>
    </aside>
  );
}
