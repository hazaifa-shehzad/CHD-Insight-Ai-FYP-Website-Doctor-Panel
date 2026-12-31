import type { Metadata } from "next";
import Link from "next/link";

import { PublicFooter } from "@/components/navigation/public-footer";
import { PublicHeader } from "@/components/navigation/public-header";
import { buttonStyles } from "@/components/ui/button-styles";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="public-site-shell flex min-h-screen flex-col bg-background text-foreground">
      <PublicHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-24 sm:px-8">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          This page doesn&apos;t exist
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-8 text-muted-foreground">
          The address may be typed wrong, or the page may have moved. Nothing in
          your cases has changed.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className={buttonStyles.primary}>
            Go to the home page
          </Link>
          <Link href="/doctor/dashboard" className={buttonStyles.secondary}>
            Go to the dashboard
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
