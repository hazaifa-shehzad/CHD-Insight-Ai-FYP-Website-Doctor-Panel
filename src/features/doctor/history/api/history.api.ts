import { apiClient } from "@/lib/api-client";
import { z } from "zod";

import type {
  CaseHistoryResponse,
  HistoryQuery,
} from "@/features/doctor/history/types/history.types";
import {
  CASE_STATUSES,
  serializeHistoryQuery,
} from "@/features/doctor/history/utils/history-query.utils";
import { checkResponse } from "@/lib/api-response";

const count = z.number().int().nonnegative();
const moment = z.iso.datetime({ offset: true });

const itemSchema = z
  .object({
    id: z.uuid(),
    caseReference: z.string().min(1),
    studyDate: z.iso.date(),
    referringClinician: z.string(),
    facility: z.string(),
    priority: z.enum(["routine", "urgent"]),
    clinicalCompletion: z.number().min(0).max(100),
    status: z.enum(CASE_STATUSES),
    predictionResult: z.enum([
      "chd",
      "non_chd",
      "not_analysed",
      "in_progress",
      "analysis_failed",
      "no_result",
    ]),
    modelVersion: z.string().min(1).nullable(),
    analysisId: z.uuid().nullable(),
    createdAt: moment,
    updatedAt: moment,
  })
  .refine(
    // Every state except "not analysed" belongs to one analysis and one model.
    ({ predictionResult, analysisId, modelVersion }) =>
      predictionResult === "not_analysed"
        ? analysisId === null
        : analysisId !== null && modelVersion !== null,
  );

export const getCaseHistory = async (
  query: HistoryQuery,
  signal?: AbortSignal,
): Promise<CaseHistoryResponse> => {
  const response = await apiClient.get<unknown>(
    `/doctor/cases/history?${serializeHistoryQuery(query)}`,
    { signal },
  );
  return checkResponse<CaseHistoryResponse>(
    response.data,
    z.object({
      items: z.array(itemSchema).max(query.pageSize),
      // An answer for another page must not appear under this one.
      page: z.literal(query.page),
      pageSize: z.literal(query.pageSize),
      totalItems: count,
      totalPages: count,
    }),
    "The server did not return a valid case history.",
  );
};
