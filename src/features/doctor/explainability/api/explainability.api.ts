import axios, { type AxiosInstance } from "axios";

import type { ExplainabilityData } from "../types/explainability.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
const mockMode =
  !API_BASE_URL || process.env.NEXT_PUBLIC_USE_MOCK_API === "true";

const explainabilityClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL ?? "/api/v1",
  timeout: 15_000,
  headers: {
    Accept: "application/json",
  },
});

function createMockExplainability(analysisId: string): ExplainabilityData {
  const caseId = analysisId.startsWith("analysis-")
    ? analysisId.slice("analysis-".length)
    : analysisId;

  return {
    analysisId,
    caseId,
    generatedAt: "2026-01-01T00:00:00.000Z",
    modelVersion: "fusion-v2.4.1",
    predictionLabel: "CHD",
    predictionProbability: 0.87,
    originalImage: {
      id: "original-ultrasound",
      label: "Original ultrasound",
      src: "/demo/fetal-ultrasound.svg",
      alt: "Illustrative grayscale ultrasound frame used for the local demo",
      width: 1200,
      height: 800,
    },
    heatmapImage: {
      id: "attention-overlay",
      label: "Attention overlay",
      src: "/demo/fetal-ultrasound-heatmap.svg",
      alt: "Illustrative ultrasound frame with a model-attention overlay",
      width: 1200,
      height: 800,
    },
    attentionRegions: [
      {
        id: "region-septal",
        name: "Septal region",
        score: 0.82,
        rationale:
          "The image branch assigned its strongest attention to the central cardiac region.",
      },
      {
        id: "region-outflow",
        name: "Outflow tract",
        score: 0.64,
        rationale:
          "Secondary attention was observed around the visible outflow-tract boundary.",
      },
    ],
    clinicalFeatures: [
      {
        id: "feature-gestational-age",
        feature: "gestationalAgeWeeks",
        label: "Gestational age",
        rawValue: 24,
        displayValue: "24 weeks",
        importance: 0.76,
        contribution: 0.31,
        direction: "supports-chd",
      },
      {
        id: "feature-maternal-age",
        feature: "ageYears",
        label: "Maternal age",
        rawValue: 31,
        displayValue: "31 years",
        importance: 0.48,
        contribution: 0.12,
        direction: "supports-chd",
      },
      {
        id: "feature-family-history",
        feature: "hereditaryHistory",
        label: "Hereditary history",
        rawValue: "No",
        displayValue: "Not reported",
        importance: 0.3,
        contribution: -0.08,
        direction: "supports-non-chd",
      },
    ],
    summary: {
      headline: "Image evidence was the leading model signal",
      narrative:
        "The combined output was driven mainly by attention in the central cardiac region, with the structured clinical inputs adding supporting context.",
      confidenceContext:
        "The probability is a model output for decision support and is not a diagnosis.",
      supportingSignals: [
        "Concentrated attention in the central cardiac region",
        "Consistent contribution from the available clinical inputs",
      ],
      counterSignals: [
        "No reported family history reduced the combined score slightly",
      ],
    },
    methods: [
      {
        id: "method-gradcam",
        name: "Gradient-weighted class activation mapping",
        abbreviation: "Grad-CAM",
        description:
          "Highlights image regions that most influenced the image branch.",
        evidenceType: "image",
      },
      {
        id: "method-shap",
        name: "SHapley Additive exPlanations",
        abbreviation: "SHAP",
        description:
          "Estimates the direction and relative influence of clinical features.",
        evidenceType: "clinical",
      },
      {
        id: "method-fusion",
        name: "Multimodal contribution review",
        abbreviation: "Fusion",
        description:
          "Summarizes how image and structured inputs contributed together.",
        evidenceType: "multimodal",
      },
    ],
    limitations: [
      "Attention maps show model focus, not confirmed anatomical abnormalities.",
      "Feature importance describes this model output and does not establish causality.",
      "The result must be reviewed alongside the full clinical record by an authorized clinician.",
    ],
  };
}

export const explainabilityApi = {
  async getByAnalysisId(analysisId: string): Promise<ExplainabilityData> {
    if (mockMode) {
      return createMockExplainability(analysisId);
    }

    const response = await explainabilityClient.get<ExplainabilityData>(
      `/explainability/${encodeURIComponent(analysisId)}`,
    );

    return response.data;
  },
};
