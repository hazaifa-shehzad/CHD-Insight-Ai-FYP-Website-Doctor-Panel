import { apiClient } from "@/lib/api-client";
import { z } from "zod";

import { DASHBOARD_API_ENDPOINT } from "@/features/doctor/dashboard/constants/dashboard.constants";
import type {
  DashboardApiResponse,
  DashboardQueryParams,
  DoctorDashboardData,
} from "@/features/doctor/dashboard/types/dashboard.types";
import { checkResponse } from "@/lib/api-response";

const count = z.number().int().nonnegative();
const moment = z.iso.datetime({ offset: true });
const metricSchema = z.object({
  value: count,
  changePercentage: z.number().nullable(),
  comparisonLabel: z.string(),
});
const caseStatus = z.enum([
  "draft",
  "ready_for_analysis",
  "processing",
  "completed",
  "failed",
  "archived",
]);

const dashboardSchema = z.object({
  data: z.object({
    doctorName: z.string(),
    lastUpdatedAt: moment,
    metrics: z.object({
      totalCases: metricSchema,
      chdCases: metricSchema,
      nonChdCases: metricSchema,
      pendingCases: metricSchema,
    }),
    caseTrend: z.array(
      z.object({
        date: z.iso.date(),
        totalCases: count,
        chdCases: count,
        nonChdCases: count,
      }),
    ),
    predictionDistribution: z.array(
      z.object({ key: z.enum(["CHD", "Non_CHD"]), value: count }),
    ),
    caseStatus: z.array(z.object({ key: caseStatus, value: count })),
    recentCases: z.array(
      z
        .object({
          id: z.uuid(),
          caseReference: z.string().min(1),
          gestationalAgeWeeks: z.number().nonnegative().nullable(),
          submittedAt: moment,
          status: caseStatus,
          prediction: z.enum(["chd", "non-chd", "pending"]),
          predictionScore: z.number().min(0).max(1).nullish(),
          analysisId: z.uuid().nullish(),
        })
        .refine(
          // A class and its score come from the same saved result.
          ({ prediction, predictionScore }) =>
            (prediction === "pending") === (predictionScore == null),
        ),
    ),
    aiService: z.object({
      status: z.enum(["operational", "degraded", "offline"]),
      latencyMs: z.number().nonnegative().nullable(),
      modelVersion: z.string().min(1).nullable(),
      lastCheckedAt: moment,
    }),
  }),
});

/** Every number is counted by the server. Nothing is worked out or filled in here. */
export async function getDoctorDashboard({
  range,
  signal,
}: DashboardQueryParams): Promise<DoctorDashboardData> {
  const response = await apiClient.get<unknown>(DASHBOARD_API_ENDPOINT, {
    params: { range },
    signal,
  });

  return checkResponse<DashboardApiResponse>(
    response.data,
    dashboardSchema,
    "The server did not return valid dashboard data.",
  ).data;
}
