import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import "./globals.css";

import { Providers } from "./providers";

/** Figtree matches the lettering of the logo. Self-hosted, no outside request. */
const figtree = localFont({
  src: "./fonts/figtree.woff2",
  weight: "300 900",
  display: "swap",
  variable: "--font-figtree",
});

export const viewport: Viewport = { themeColor: "#04182f" };

export const metadata: Metadata = {
  title: {
    default: "CHD Insight AI",
    template: "%s | CHD Insight AI",
  },
  description:
    "Clinical intelligence workspace for congenital heart disease case management and review.",
  icons: { icon: "/brand/icon.png", apple: "/brand/icon.png" },
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    // browser extensions add their own attributes to these two before React starts
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={figtree.variable}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen bg-background font-sans text-foreground antialiased"
        suppressHydrationWarning
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
