"use client";

import { useMemo } from "react";
import { useWatch, type Control } from "react-hook-form";
import type {
  ClinicalDataDraftValues,
  ClinicalDataValues,
} from "@/features/clinical-data/types/clinical-data.types";
import {
  calculateFormProgress,
  calculateSectionProgress,
} from "@/features/clinical-data/utils/calculate-form-progress";
import { getMissingRequiredFieldLabels } from "@/features/clinical-data/utils/clinical-form.utils";

export const useClinicalFormProgress = (
  control: Control<ClinicalDataValues>,
) => {
  const watchedValues = useWatch({ control });
  const values = watchedValues as ClinicalDataDraftValues;

  return useMemo(
    () => ({
      progress: calculateFormProgress(values),
      sectionProgress: calculateSectionProgress(values),
      missingFieldLabels: getMissingRequiredFieldLabels(values),
    }),
    [values],
  );
};
