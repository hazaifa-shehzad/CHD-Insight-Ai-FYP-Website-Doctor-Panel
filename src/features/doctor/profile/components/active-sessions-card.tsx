"use client";

import { useState } from "react";
import { FiMapPin, FiMonitor, FiShield, FiSmartphone } from "react-icons/fi";
import { RevokeSessionDialog } from "@/features/doctor/profile/components/revoke-session-dialog";
import type { ActiveSession } from "@/features/doctor/profile/types/profile.types";
import { formatSessionActivity, getSessionDescription } from "@/features/doctor/profile/utils/profile.utils";

interface ActiveSessionsCardProps { sessions: ActiveSession[] }

export function ActiveSessionsCard({ sessions }: ActiveSessionsCardProps) {
  const [selectedSession, setSelectedSession] = useState<ActiveSession | null>(null);
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6" aria-labelledby="active-sessions-title">
      <div className="flex gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><FiShield aria-hidden="true" /></div><div><h2 id="active-sessions-title" className="text-xl font-semibold text-card-foreground">Active sessions</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Review devices with access to your account and revoke sessions you no longer recognize.</p></div></div>
      <div className="mt-6 divide-y divide-border rounded-lg border border-border">
        {sessions.map((session) => {
          const DeviceIcon = session.deviceName.toLowerCase().includes("tablet") ? FiSmartphone : FiMonitor;
          return (
            <article key={session.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><DeviceIcon aria-hidden="true" /></div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-foreground">{session.deviceName}</h3>{session.isCurrent ? <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">Current session</span> : null}</div>
                  <p className="mt-1 text-sm text-muted-foreground">{getSessionDescription(session)}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1.5"><FiMapPin aria-hidden="true" /> {session.approximateLocation}</span><span>IP {session.ipAddressMasked}</span><span>Last active {formatSessionActivity(session.lastActiveAt)}</span></div>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedSession(session)} disabled={session.isCurrent} className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45">{session.isCurrent ? "In use" : "Revoke"}</button>
            </article>
          );
        })}
      </div>
      <RevokeSessionDialog session={selectedSession} open={Boolean(selectedSession)} onOpenChange={(nextOpen) => { if (!nextOpen) setSelectedSession(null); }} />
    </section>
  );
}
