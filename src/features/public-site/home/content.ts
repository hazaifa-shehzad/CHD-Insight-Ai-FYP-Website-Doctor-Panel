export const homeContent = {
  hero: {
    eyebrow: "Prenatal clinical decision support",
    title:
      "Multimodal intelligence for clearer congenital heart disease review",
    description:
      "CHD Insight AI brings prenatal ultrasound findings and structured maternal clinical information into one explainable workflow for authorized clinical and research users.",
    primaryAction: "Access clinical portal",
    secondaryAction: "See how it works",
    assurance:
      "Research-focused, privacy-aware, and designed to support clinical judgment.",
  },
  trust: {
    eyebrow: "Built around responsible clinical intelligence",
    title: "A focused system architecture, not an automated diagnosis",
    description:
      "The platform is designed to organize evidence, expose model context, and keep qualified professionals in control of every review decision.",
  },
  features: {
    eyebrow: "Core capabilities",
    title: "One coherent workflow from input to review",
    description:
      "Each capability is designed to reduce fragmented work while preserving traceability, clarity, and professional oversight.",
  },
  workflow: {
    eyebrow: "Clinical workflow",
    title: "A structured path from anonymized case to explainable report",
    description:
      "The public experience explains the same safe sequence used inside the authorized clinical portal.",
  },
  multimodal: {
    eyebrow: "Multimodal reasoning",
    title: "Image and clinical signals are processed independently, then fused",
    description:
      "A vision pathway interprets prenatal ultrasound representations while a clinical pathway encodes structured maternal and pregnancy-related variables. Their learned features are combined before classification.",
    imageTitle: "Ultrasound pathway",
    imageDescription:
      "Vision Transformer features from approved prenatal cardiac images.",
    clinicalTitle: "Clinical pathway",
    clinicalDescription:
      "FT-Transformer features from validated structured clinical inputs.",
    fusionTitle: "Cross-modal fusion",
    fusionDescription:
      "A shared representation supports CHD or Non-CHD classification and configured subtype review.",
  },
  explainability: {
    eyebrow: "Explainability",
    title: "Results should be reviewable, not opaque",
    description:
      "The result experience is designed to pair model output with image attention, relevant clinical contributors, confidence context, and the exact model version used.",
  },
  research: {
    eyebrow: "Research foundation",
    title:
      "Designed for reproducible evaluation and future clinical validation",
    description:
      "CHD Insight AI separates research data, operational case records, and model inference so that experiments remain traceable without exposing the full training dataset through the application.",
  },
  disclaimer: {
    title: "Clinical decision support only",
    description:
      "CHD Insight AI is a research-oriented system. It does not replace fetal echocardiography interpretation, specialist review, or a diagnosis made by a qualified medical professional.",
  },
  cta: {
    eyebrow: "Explore the system",
    title: "Understand the workflow before entering the clinical portal",
    description:
      "Review the supported scope and the complete analysis process, then continue through the secure login provided for authorized users.",
    primaryAction: "View supported CHD scope",
    secondaryAction: "Open secure login",
  },
} as const;
