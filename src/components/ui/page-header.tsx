import type { ReactNode } from "react";

interface PageHeaderProps {
  readonly title: string;
  readonly description?: string;
  readonly children?: ReactNode;
  /** Sits on the far side of the header on wide screens. */
  readonly aside?: ReactNode;
}

/** Opening block shared by every page behind the home page. */
export function PageHeader({
  title,
  description,
  children,
  aside,
}: PageHeaderProps) {
  return (
    <header className="room beat-paper relative overflow-hidden">
      <div className="relative mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16 lg:px-10 lg:py-[clamp(2.75rem,9svh,6rem)]">
        <div>
          <h1 className="text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-6xl short:text-5xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-6 max-w-xl text-lg leading-8">{description}</p>
          ) : null}
          {children ? <div className="mt-8">{children}</div> : null}
        </div>
        {aside}
      </div>
    </header>
  );
}
