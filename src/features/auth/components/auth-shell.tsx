import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { HeartCanvas } from "@/features/heart/components/heart-canvas";
import { HeartCredits } from "@/features/heart/components/heart-credits";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" aria-label="CHD Insight AI home" className="inline-block">
      <Image
        src={light ? "/brand/logo-light.webp" : "/brand/logo.webp"}
        alt="CHD Insight AI"
        width={720}
        height={267}
        priority
        className="h-16 w-auto"
      />
    </Link>
  );
}

export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="grid min-h-svh bg-background text-foreground lg:grid-cols-[minmax(0,7fr)_minmax(26rem,5fr)]">
      <section
        aria-label="About the platform"
        className="room beat-paper relative hidden flex-col p-10 lg:flex short:px-8 short:py-5"
      >
        <Logo light />
        <HeartCanvas
          heart="normal"
          mode="flow"
          labels={false}
          controls={false}
          className="my-6 short:my-3 min-h-0 flex-1"
        />
        <p className="max-w-xl text-2xl font-semibold leading-snug tracking-[-0.02em]">
          Clearer evidence for congenital heart care, in one focused workspace.
        </p>
        <HeartCredits className="mt-3 max-w-2xl text-xs leading-5 text-muted-foreground" />
      </section>

      <section className="flex min-w-0 flex-col justify-center px-4 py-10 sm:px-8 lg:px-12 short:py-4">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <header>
            <h1 className="text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl short:text-3xl">
              {title}
            </h1>
            <p className="mt-4 leading-7 short:mt-2 short:leading-6">{description}</p>
          </header>
          <div className="mt-8 short:mt-4">{children}</div>
          {footer ? (
            <footer className="mt-8 text-sm leading-6 short:mt-4 text-muted-foreground">
              {footer}
            </footer>
          ) : null}
        </div>
      </section>
    </main>
  );
}
