"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import { ActiveSessionsCard } from "@/features/doctor/profile/components/active-sessions-card";
import { ChangePasswordForm } from "@/features/doctor/profile/components/change-password-form";
import { EditProfileForm } from "@/features/doctor/profile/components/edit-profile-form";
import { ProfileInformationCard } from "@/features/doctor/profile/components/profile-information-card";
import { ProfileSkeleton } from "@/features/doctor/profile/components/profile-skeleton";
import { useDoctorProfile } from "@/features/doctor/profile/hooks/use-doctor-profile";

export function DoctorProfileScreen() {
  const query = useDoctorProfile();
  const reduce = useReducedMotion();
  if (query.isPending) return <ProfileSkeleton />;
  // A failed refresh keeps the page, so unsaved text is never lost.
  if (!query.data) {
    return (
      <section
        className="rounded-xl border border-destructive/20 bg-destructive/5 p-6"
        role="alert"
      >
        <div className="flex gap-3">
          <FiAlertCircle
            className="mt-0.5 size-5 shrink-0 text-destructive"
            aria-hidden="true"
          />
          <div>
            <h1 className="font-semibold text-foreground">
              Unable to load profile
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Your profile and active sessions could not be retrieved.
            </p>
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FiRefreshCw aria-hidden="true" /> Retry
            </button>
          </div>
        </div>
      </section>
    );
  }
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full space-y-5"
    >
      <header>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Doctor profile
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
          Manage your professional details, password and signed-in devices.
        </p>
      </header>
      {query.isRefetchError ? (
        <p role="status" className="text-sm text-muted-foreground">
          The latest profile could not be loaded. You see the details from the
          last successful load.{" "}
          <button
            type="button"
            className="font-semibold text-primary underline"
            onClick={() => void query.refetch()}
          >
            Try again
          </button>
        </p>
      ) : null}
      <div className="grid gap-5 xl:grid-cols-[20rem_minmax(0,1fr)] xl:items-start">
        <div className="xl:sticky xl:top-6">
          <ProfileInformationCard profile={query.data.profile} />
        </div>
        <div className="space-y-5">
          <EditProfileForm profile={query.data.profile} />
          <ChangePasswordForm />
          <ActiveSessionsCard sessions={query.data.sessions} />
        </div>
      </div>
    </motion.div>
  );
}
