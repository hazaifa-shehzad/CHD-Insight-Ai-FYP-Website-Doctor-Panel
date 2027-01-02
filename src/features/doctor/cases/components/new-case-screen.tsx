"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { HiChevronLeft } from "react-icons/hi2";
import { toast } from "sonner";

import { NewCaseForm } from "@/features/cases/components/new-case-form";
import { NewCaseStepNavigation } from "@/features/cases/components/case-step-navigation";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useCreateCase } from "@/features/cases/hooks/use-create-case";
import type { NewCaseFormValues } from "@/features/cases/schemas/case.schema";
import { useDoctorProfile } from "@/features/doctor/profile/hooks/use-doctor-profile";
import { getDoctorDisplayName } from "@/features/doctor/profile/utils/profile.utils";

import { caseError, uncertainWrite } from "../utils/case-errors";

export function NewCaseScreen() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const createMutation = useCreateCase();
  const profileQuery = useDoctorProfile();
  const submissionLocked = useRef(false);
  const [submissionIntent, setSubmissionIntent] = useState<
    "draft" | "continue" | null
  >(null);

  const handleSubmit = (
    values: NewCaseFormValues,
    intent: "draft" | "continue",
  ) => {
    if (submissionLocked.current || createMutation.isPending) return;
    submissionLocked.current = true;
    setSubmissionIntent(intent);

    createMutation.mutate(values, {
      onSuccess: (createdCase) => {
        toast.success(
          intent === "draft"
            ? "Draft case saved."
            : "Case created. Continue with clinical data.",
        );
        router.push(
          intent === "draft"
            ? CASE_ROUTES.details(createdCase.id)
            : CASE_ROUTES.workflow.clinicalData(createdCase.id),
        );
      },
      onError: (error) => {
        toast.error(caseError(error, true));
        submissionLocked.current = uncertainWrite(error);
        setSubmissionIntent(null);
      },
    });
  };

  return (
    <div className="w-full">
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        transition={{ duration: 0.3 }}
      >
        <Link
          className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          href={CASE_ROUTES.list}
        >
          <HiChevronLeft aria-hidden="true" className="size-4" />
          Back to cases
        </Link>
        <header className="mb-6 mt-5">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Create a new case
          </h1>
          <p className="mt-2 leading-7 text-muted-foreground">
            A unique CHD case reference will be generated automatically when
            this case is created.
          </p>
        </header>
        <NewCaseStepNavigation />
        {createMutation.isError && (
          <p className="mb-4 text-sm text-destructive" role="alert">
            {caseError(createMutation.error, true)}{" "}
            {uncertainWrite(createMutation.error) && (
              <>
                <Link
                  className="underline"
                  target="_blank"
                  rel="noopener"
                  href={CASE_ROUTES.list}
                >
                  Check cases in another tab
                </Link>{" "}
                <button
                  className="underline"
                  type="button"
                  onClick={() => {
                    submissionLocked.current = false;
                    createMutation.reset();
                  }}
                >
                  I checked and need to submit again
                </button>
              </>
            )}
          </p>
        )}
        <NewCaseForm
          facilityDefault={profileQuery.data?.profile.institution}
          onCancel={() => router.push(CASE_ROUTES.list)}
          onSubmit={handleSubmit}
          referringClinicianDefault={
            profileQuery.data
              ? getDoctorDisplayName(profileQuery.data.profile)
              : undefined
          }
          blockSubmit={
            createMutation.isError && uncertainWrite(createMutation.error)
          }
          submissionIntent={submissionIntent}
        />
      </motion.div>
    </div>
  );
}
