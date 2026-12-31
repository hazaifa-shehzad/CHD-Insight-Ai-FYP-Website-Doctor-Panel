"use client";

import axios from "axios";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { SessionExpiredDialog } from "@/auth/components/session-expired-dialog";
import { AUTH_ROUTES } from "@/auth/constants/auth.constants";
import { useCurrentUser } from "@/auth/hooks/use-current-user";
import { buttonStyles } from "@/components/ui/button-styles";

/**
 * Opens the doctor workspace only after the server confirms a doctor account.
 * It fails closed: with no answer from the server, no clinical page is loaded.
 * The server still checks every request itself; this only guards the screens.
 */
export function DoctorAccessGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const query = useCurrentUser();
  const isSignedOut =
    axios.isAxiosError(query.error) && query.error.response?.status === 401;

  if (query.data?.user.role === "doctor") {
    return (
      <>
        {children}
        <SessionExpiredDialog open={isSignedOut} />
      </>
    );
  }

  if (query.isPending) {
    return (
      <Notice title="Checking your access" role="status">
        One moment, please.
      </Notice>
    );
  }

  if (query.data) {
    return (
      <Notice title="This account cannot open the doctor workspace" role="alert">
        Sign in with a doctor account to continue.
        <Link href={AUTH_ROUTES.login} className={buttonStyles.primary}>
          Sign in
        </Link>
      </Notice>
    );
  }

  if (isSignedOut) {
    return (
      <Notice title="Sign in to continue" role="alert">
        The doctor workspace is open to signed-in doctors only.
        <Link
          href={`${AUTH_ROUTES.login}?redirectTo=${encodeURIComponent(pathname)}`}
          className={buttonStyles.primary}
        >
          Sign in
        </Link>
      </Notice>
    );
  }

  return (
    <Notice title="The sign-in service is not available" role="alert">
      Your account could not be checked, so the workspace stays closed.
      <button
        type="button"
        className={buttonStyles.primary}
        disabled={query.isFetching}
        onClick={() => void query.refetch()}
      >
        {query.isFetching ? "Checking…" : "Try again"}
      </button>
    </Notice>
  );
}

function Notice({
  title,
  role,
  children,
}: {
  title: string;
  role: "status" | "alert";
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-12 text-foreground">
      <section
        role={role}
        className="w-full max-w-lg rounded-xl border border-border bg-card p-6 text-center shadow-sm sm:p-8"
      >
        <h1 className="text-xl font-semibold">{title}</h1>
        <div className="mt-2 flex flex-col items-center gap-5 leading-7 text-muted-foreground">
          {children}
        </div>
        <Link href="/" className={`${buttonStyles.quiet} mt-3`}>
          Public site
        </Link>
      </section>
    </main>
  );
}
