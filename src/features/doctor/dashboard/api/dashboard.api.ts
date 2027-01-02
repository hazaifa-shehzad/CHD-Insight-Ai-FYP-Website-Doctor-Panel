import { apiClient } from "@/lib/api-client";
import { z } from "zod";

import { DASHBOARD_API_ENDPOINT } from "@/features/doctor/dashboard/constants/dashboard.constants";
import type {
  DashboardApiResponse,
  DashboardQueryParams,
  DoctorDashboardData,
} from "@/features/doctor/dashboard/types/dashboard.types";
import { checkResponse } from "@/lib/api-response";

const metricSchema = z.object({ value: z.number() });
const pointSchema = z.object({ key: z.string(), value: z.number() });

const dashboardSchema = z.object({
  data: z.object({
    doctorName: z.string(),
    lastUpdatedAt: z.string(),
    metrics: z.object({
      totalCases: metricSchema,
      chdCases: metricSchema,
      nonChdCases: metricSchema,
      pendingCases: metricSchema,
    }),
    caseTrend: z.array(z.object({ totalCases: z.number() })),
    predictionDistribution: z.array(
      pointSchema.extend({ key: z.enum(["CHD", "Non_CHD"]) }),
    ),
    caseStatus: z.array(pointSchema),
    recentCases: z.array(
      z
        .object({
          id: z.string().min(1),
          prediction: z.enum(["chd", "non-chd", "pending"]),
          predictionScore: z.number().min(0).max(1).nullish(),
        })
        .refine(
          // A class and its score come from the same saved result.
          ({ prediction, predictionScore }) =>
            (prediction === "pending") === (predictionScore == null),
        ),
    ),
    aiService: z.object({
      status: z.enum(["operational", "degraded", "offline"]),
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
