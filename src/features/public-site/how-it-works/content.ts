export const workflowContent = {
  hero: {
    eyebrow: "How it works",
    title:
      "A controlled workflow from validated inputs to an explainable clinical report",
    description:
      "The system keeps image processing, clinical processing, multimodal fusion, explainability, and reporting connected while preserving clear responsibility at every stage.",
    action: "Review supported CHD scope",
  },
  timeline: {
    eyebrow: "Analysis sequence",
    title: "Five connected stages with validation and traceability",
    description:
      "Each stage produces a clear output for the next stage. Failed or incomplete inputs stop the workflow before a misleading result can be presented.",
  },
  image: {
    title: "Prenatal ultrasound preparation",
    description:
      "Approved fetal cardiac images are checked, normalized through the saved preprocessing policy, and converted into visual feature representations.",
  },
  clinical: {
    title: "Structured clinical preparation",
    description:
      "Human-readable clinical values are validated and mapped to the exact feature order and transformations expected by the trained tabular model.",
  },
  fusion: {
    title: "Cross-modal feature fusion",
    description:
      "The image and clinical embeddings are combined so the classification head can use complementary evidence rather than relying on one source alone.",
  },
  explainability: {
    title: "Explanation and confidence context",
    description:
      "The system prepares image attention, relevant clinical contributors, confidence, and model metadata for review alongside the prediction.",
  },
  report: {
    title: "Traceable result and report",
    description:
      "The completed analysis is stored with its input snapshot and model context before an authorized user generates a protected clinical decision-support report.",
  },
} as const;
