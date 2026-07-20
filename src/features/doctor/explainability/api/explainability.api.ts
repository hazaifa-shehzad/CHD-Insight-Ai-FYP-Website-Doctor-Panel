import axios, { type AxiosInstance } from "axios";

import { MOCK_EXPLAINABILITY } from "../constants/explainability.constants";
import type { ExplainabilityData } from "../types/explainability.types";
import { cloneExplainabilityForAnalysis } from "../utils/explainability.utils";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
const USE_MOCK_API = !API_BASE_URL;

const explainabilityClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL ?? "/api",
  timeout: 15_000,
  headers: {
    Accept: "application/json",
  },
});

const wait = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

export const explainabilityApi = {
  async getByAnalysisId(analysisId: string): Promise<ExplainabilityData> {
    if (USE_MOCK_API) {
      await wait(450);
      return cloneExplainabilityForAnalysis(MOCK_EXPLAINABILITY, analysisId);
    }

    const response = await explainabilityClient.get<ExplainabilityData>(
      `/explainability/${encodeURIComponent(analysisId)}`,
    );

    return response.data;
  },
};
