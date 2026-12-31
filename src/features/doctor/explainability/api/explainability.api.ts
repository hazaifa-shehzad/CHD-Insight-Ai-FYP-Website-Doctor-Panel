import axios from "axios";
import { z } from "zod";

import type { ExplainabilityAvailability } from "../types/explainability.types";

const explainabilityClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  withCredentials: true,
  timeout: 15_000,
  headers: {
    Accept: "application/json",
  },
});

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
    const response = await explainabilityClient.get<unknown>(
      `/explainability/${encodeURIComponent(analysisId)}`,
    );
    return availabilitySchema.parse(response.data);
  },
};
