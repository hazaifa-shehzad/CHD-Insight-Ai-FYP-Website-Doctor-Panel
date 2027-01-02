"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, type ReactNode } from "react";

import { SessionExpiredDialog } from "@/auth/components/session-expired-dialog";
import { AUTH_MESSAGES, AUTH_ROUTES } from "@/auth/constants/auth.constants";
import { useCurrentUser } from "@/auth/hooks/use-current-user";
import { buttonStyles } from "@/components/ui/button-styles";
import { useLogout } from "@/auth/hooks/use-logout";

export const WorkspaceVisible = createContext(true);

/**
 * Opens the doctor workspace only after the server confirms a doctor account.
 * It fails closed: with no answer from the server, no clinical page is loaded.
 * The server still checks every request itself; this only guards the screens.
 */
export function DoctorAccessGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const query = useCurrentUser();
  const logout = useLogout();
  const access = query.data;
  const login = `${AUTH_ROUTES.login}?redirectTo=${encodeURIComponent(pathname)}`;

  if (access?.state === "ending" || access?.state === "logout-failed") {
    if (access.state === "ending") return <Notice title="Signing out" role="status">One moment, please.</Notice>;
    return <Notice title="Sign-out not confirmed" role="alert">
      {AUTH_MESSAGES.logoutFailed}
      <button type="button" className={buttonStyles.primary} onClick={logout}>Retry sign-out</button>
      <Link href={AUTH_ROUTES.login}>Sign in again</Link>
    </Notice>;
  }

  const unavailable = query.isError || access?.state === "unavailable";
  const user = access?.state === "verified" ? access.user
    : access?.state === "restoring" || access?.state === "unavailable" ? access.held : undefined;
  const waiting = unavailable ? (
    <Notice title="The sign-in service is not available" role="alert" cover={Boolean(user)}>
      {access?.state === "unavailable" ? access.message : "Your account could not be checked."}
      <button type="button" className={buttonStyles.primary} disabled={query.isFetching}
        onClick={() => void query.refetch()}>
        {query.isFetching ? "Checking..." : "Try again"}
      </button>
      <Link href={AUTH_ROUTES.login}>Sign in again</Link>
    </Notice>
  ) : (
    <Notice title="Checking your access" role="status" cover={Boolean(user)}>One moment, please.</Notice>
  );

  if (user?.role === "doctor" && query.isFetchedAfterMount) {
    const open = access?.state === "verified" && !query.isError;
    // The key drops every screen when another doctor is confirmed. While the same
    // doctor is being rechecked the screens are hidden, not lost.
    return <>
      <div key={user.id} className="contents" hidden={!open} data-workspace>
        <WorkspaceVisible.Provider value={open}>{children}</WorkspaceVisible.Provider>
      </div>
      {open ? null : waiting}
    </>;
  }

  if (unavailable || !query.isFetchedAfterMount || !access || access.state === "checking" || access.state === "restoring") {
    return waiting;
  }

  if (access.state === "forbidden") {
    return <Notice title="This account cannot open the doctor workspace" role="alert">
      Sign in with a doctor account to continue.
      <Link href={AUTH_ROUTES.login} className={buttonStyles.primary}>Sign in</Link>
    </Notice>;
  }

  if (access.state === "expired") {
    return <div data-access-notice><SessionExpiredDialog open onReauthenticate={() => window.location.replace(login)} /></div>;
  }

  return <Notice title="Sign in to continue" role="alert">
    The doctor workspace is open to signed-in doctors only.
    <Link href={login} className={buttonStyles.primary}>Sign in</Link>
  </Notice>;
}

function Notice({
  title,
  role,
  children,
  cover = false,
}: {
  title: string;
  role: "status" | "alert";
  /** Also hides dialogs that the workspace left open outside its own container. */
  cover?: boolean;
  children: ReactNode;
}) {
  return (
    <main data-access-notice className={`grid min-h-dvh place-items-center bg-background px-4 py-12 text-foreground ${cover ? "pointer-events-auto fixed inset-0 z-[100] overflow-y-auto" : ""}`}>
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
