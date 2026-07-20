import type { ReactNode } from "react";

import { PublicFooter } from "@/components/navigation/public-footer";
import { PublicHeader } from "@/components/navigation/public-header";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="public-site-shell min-h-screen bg-background text-foreground">
      <PublicHeader />
      {children}
      <PublicFooter />
    </div>
  );
}
