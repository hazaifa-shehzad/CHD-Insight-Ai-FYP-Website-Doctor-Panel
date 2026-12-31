import axios from "axios";
import { z } from "zod";

import type {
  CaseHistoryResponse,
  HistoryQuery,
} from "@/features/doctor/history/types/history.types";
import { serializeHistoryQuery } from "@/features/doctor/history/utils/history-query.utils";
import { checkResponse } from "@/lib/api-response";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";

const historySchema = z.object({
  items: z.array(
    z.object({
      id: z.string().min(1),
      caseReference: z.string().min(1),
      predictionResult: z.enum([
        "chd",
        "non_chd",
        "not_analysed",
        "in_progress",
        "analysis_failed",
        "no_result",
      ]),
    }),
  ),
  page: z.number(),
  pageSize: z.number(),
  totalItems: z.number(),
  totalPages: z.number(),
});

export const getCaseHistory = async (
  query: HistoryQuery,
): Promise<CaseHistoryResponse> => {
  const response = await axios.get<unknown>(
    `${API_BASE_URL}/doctor/cases/history?${serializeHistoryQuery(query)}`,
    { withCredentials: true },
  );
  return checkResponse<CaseHistoryResponse>(
    response.data,
    historySchema,
    "The server did not return a valid case history.",
  );
};
