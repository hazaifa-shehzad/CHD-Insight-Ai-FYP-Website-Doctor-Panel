import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-8 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="max-w-xl">
          <p className="font-semibold text-foreground">CHD Insight AI</p>
          <p className="mt-1">Clinical decision support for prenatal congenital heart disease.</p>
          <p id="academic-acknowledgment" className="mt-2 scroll-mt-24 text-xs leading-5">
            Research prototype developed as a Final Year Project at Iqra University Islamabad.
          </p>
        </div>
        <nav aria-label="Legal navigation" className="flex flex-wrap gap-4">
          <Link href="/privacy" className="transition hover:text-foreground">Privacy</Link>
          <Link href="/disclaimer" className="transition hover:text-foreground">Medical Disclaimer</Link>
          <Link href="/#academic-acknowledgment" className="transition hover:text-foreground">Academic Acknowledgment</Link>
        </nav>
      </div>
    </footer>
  );
}
