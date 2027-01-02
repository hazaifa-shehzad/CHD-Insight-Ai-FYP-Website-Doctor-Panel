import { apiClient } from "@/lib/api-client";
import { z } from "zod";

import type { ExplainabilityAvailability } from "../types/explainability.types";

/** Only `available: false` is supported: no explanation data is agreed with the server yet. */
const availabilitySchema = z.object({
  analysisId: z.string().min(1),
  available: z.literal(false),
  limitations: z.array(z.string()),
});

export const explainabilityApi = {
  async getByAnalysisId(
    analysisId: string,
  ): Promise<ExplainabilityAvailability> {
    const response = await apiClient.get<unknown>(
      `/explainability/${encodeURIComponent(analysisId)}`,
    );
    return availabilitySchema.parse(response.data);
  },
};
