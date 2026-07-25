"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { HiChevronLeft } from "react-icons/hi2";
import { toast } from "sonner";

import { NewCaseForm } from "@/features/cases/components/new-case-form";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useCreateCase } from "@/features/cases/hooks/use-create-case";
import type { NewCaseFormValues } from "@/features/cases/schemas/case.schema";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "An unexpected error occurred.";
}

export function NewCaseScreen() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const createMutation = useCreateCase();
  const submissionLocked = useRef(false);

  const handleSubmit = async (
    values: NewCaseFormValues,
    intent: "draft" | "submitted",
  ) => {
    if (submissionLocked.current || createMutation.isPending) return;
    submissionLocked.current = true;
    try {
      const createdCase = await createMutation.mutateAsync({
        ...values,
        initialStatus: "draft",
      });
      toast.success(
        intent === "draft"
          ? "Draft case saved."
          : "Case created. Continue with clinical data.",
        { description: createdCase.caseNumber },
      );
      router.push(
        intent === "draft"
          ? CASE_ROUTES.details(createdCase.id)
          : `/doctor/cases/${encodeURIComponent(createdCase.id)}/clinical-data`,
      );
    } catch (error) {
      toast.error("Unable to create case", {
        description: getErrorMessage(error),
      });
      submissionLocked.current = false;
    }
  };

  return (
    <main className="w-full">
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
          <p className="text-sm font-semibold text-primary">Clinical intake</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Create a new case
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Enter the prenatal study and referral details. You can save an
            incomplete case as a draft or submit it directly to the clinical
            workflow.
          </p>
        </header>
        <NewCaseForm
          isSubmitting={createMutation.isPending}
          onCancel={() => router.push(CASE_ROUTES.list)}
          onSubmit={handleSubmit}
        />
      </motion.div>
    </main>
  );
}
