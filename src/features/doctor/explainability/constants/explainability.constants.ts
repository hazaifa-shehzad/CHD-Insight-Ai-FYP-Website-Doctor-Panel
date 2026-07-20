import type {
  ExplainabilityData,
  ExplainabilityMethod,
} from "../types/explainability.types";

const createSvgDataUrl = (svg: string): string =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

const ORIGINAL_ULTRASOUND = createSvgDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">
    <defs>
      <radialGradient id="scan" cx="50%" cy="38%" r="65%">
        <stop offset="0%" stop-color="#d8e1e4" stop-opacity="0.72"/>
        <stop offset="48%" stop-color="#6f7f85" stop-opacity="0.42"/>
        <stop offset="100%" stop-color="#0f171a" stop-opacity="0.96"/>
      </radialGradient>
      <filter id="noise">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="8"/>
        <feColorMatrix type="saturate" values="0"/>
        <feComponentTransfer><feFuncA type="table" tableValues="0 0.18"/></feComponentTransfer>
      </filter>
    </defs>
    <rect width="960" height="640" fill="#091013"/>
    <path d="M480 58 C700 70 842 244 790 520 C640 586 320 586 170 520 C118 244 260 70 480 58Z" fill="url(#scan)"/>
    <ellipse cx="495" cy="350" rx="150" ry="112" fill="#c8d0d2" opacity="0.16"/>
    <ellipse cx="450" cy="345" rx="76" ry="58" fill="#e6ecee" opacity="0.24"/>
    <ellipse cx="552" cy="358" rx="66" ry="52" fill="#d9e2e4" opacity="0.18"/>
    <path d="M420 315 C462 268 538 270 588 330 C558 390 472 420 401 372Z" fill="none" stroke="#edf2f3" stroke-width="9" opacity="0.28"/>
    <rect width="960" height="640" filter="url(#noise)" opacity="0.7"/>
    <text x="28" y="42" fill="#d9e2e4" font-family="Arial" font-size="18" opacity="0.8">FETAL ECHO • 4CH VIEW</text>
  </svg>
`);

const HEATMAP_ULTRASOUND = createSvgDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">
    <defs>
      <radialGradient id="scan" cx="50%" cy="38%" r="65%">
        <stop offset="0%" stop-color="#d8e1e4" stop-opacity="0.68"/>
        <stop offset="48%" stop-color="#6f7f85" stop-opacity="0.4"/>
        <stop offset="100%" stop-color="#0f171a" stop-opacity="0.96"/>
      </radialGradient>
      <radialGradient id="hot1"><stop offset="0%" stop-color="#ef4444" stop-opacity="0.85"/><stop offset="42%" stop-color="#f59e0b" stop-opacity="0.58"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
      <radialGradient id="hot2"><stop offset="0%" stop-color="#f97316" stop-opacity="0.72"/><stop offset="100%" stop-color="#facc15" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="960" height="640" fill="#091013"/>
    <path d="M480 58 C700 70 842 244 790 520 C640 586 320 586 170 520 C118 244 260 70 480 58Z" fill="url(#scan)"/>
    <ellipse cx="495" cy="350" rx="150" ry="112" fill="#c8d0d2" opacity="0.14"/>
    <ellipse cx="472" cy="345" rx="128" ry="104" fill="url(#hot1)"/>
    <ellipse cx="585" cy="392" rx="92" ry="76" fill="url(#hot2)"/>
    <path d="M420 315 C462 268 538 270 588 330 C558 390 472 420 401 372Z" fill="none" stroke="#ffffff" stroke-width="7" opacity="0.24"/>
    <text x="28" y="42" fill="#f4f7f8" font-family="Arial" font-size="18" opacity="0.82">GRAD-CAM ATTENTION MAP</text>
  </svg>
`);

export const EXPLAINABILITY_METHODS: ExplainabilityMethod[] = [
  {
    id: "grad-cam",
    name: "Gradient-weighted Class Activation Mapping",
    abbreviation: "Grad-CAM",
    description:
      "Highlights image regions that most influenced the ultrasound branch of the prediction.",
    evidenceType: "image",
  },
  {
    id: "shap",
    name: "SHapley Additive exPlanations",
    abbreviation: "SHAP",
    description:
      "Estimates how each clinical variable moved the prediction toward or away from CHD.",
    evidenceType: "clinical",
  },
  {
    id: "fusion-attribution",
    name: "Cross-modal Fusion Attribution",
    abbreviation: "Fusion",
    description:
      "Summarizes how image and clinical evidence were combined by the multimodal model.",
    evidenceType: "multimodal",
  },
];

export const EXPLAINABILITY_QUERY_KEY = "explainability";

export const MOCK_EXPLAINABILITY: ExplainabilityData = {
  analysisId: "exp-0142",
  caseId: "CHD-2026-0142",
  generatedAt: "2026-07-20T10:42:00.000Z",
  modelVersion: "CHD-Fusion v1.4.2",
  predictionLabel: "Possible congenital heart disease",
  predictionProbability: 0.86,
  originalImage: {
    id: "original-4ch",
    label: "Original ultrasound",
    src: ORIGINAL_ULTRASOUND,
    alt: "Original fetal echocardiography four-chamber ultrasound frame",
    width: 960,
    height: 640,
  },
  heatmapImage: {
    id: "heatmap-4ch",
    label: "Attention heatmap",
    src: HEATMAP_ULTRASOUND,
    alt: "Grad-CAM overlay highlighting model attention on the fetal heart",
    width: 960,
    height: 640,
  },
  attentionRegions: [
    {
      id: "septal-region",
      name: "Interventricular septal region",
      score: 0.91,
      rationale:
        "The model concentrated on continuity and echogenic boundaries near the septum.",
    },
    {
      id: "right-ventricle",
      name: "Right ventricular contour",
      score: 0.74,
      rationale:
        "Relative chamber contour and symmetry contributed to the image branch output.",
    },
    {
      id: "atrioventricular-junction",
      name: "Atrioventricular junction",
      score: 0.63,
      rationale:
        "Valve-plane alignment provided secondary supporting evidence.",
    },
  ],
  clinicalFeatures: [
    {
      id: "gestational-age",
      feature: "gestational_age_weeks",
      label: "Gestational age",
      rawValue: 24.6,
      displayValue: "24.6 weeks",
      importance: 0.82,
      contribution: 0.21,
      direction: "supports-chd",
    },
    {
      id: "maternal-age",
      feature: "maternal_age_years",
      label: "Maternal age",
      rawValue: 36,
      displayValue: "36 years",
      importance: 0.68,
      contribution: 0.15,
      direction: "supports-chd",
    },
    {
      id: "nt-thickness",
      feature: "nuchal_translucency_mm",
      label: "Nuchal translucency",
      rawValue: 3.4,
      displayValue: "3.4 mm",
      importance: 0.61,
      contribution: 0.13,
      direction: "supports-chd",
    },
    {
      id: "fetal-heart-rate",
      feature: "fetal_heart_rate_bpm",
      label: "Fetal heart rate",
      rawValue: 148,
      displayValue: "148 bpm",
      importance: 0.47,
      contribution: -0.08,
      direction: "supports-non-chd",
    },
    {
      id: "family-history",
      feature: "family_history_chd",
      label: "Family history of CHD",
      rawValue: "No",
      displayValue: "No",
      importance: 0.38,
      contribution: -0.06,
      direction: "supports-non-chd",
    },
  ],
  summary: {
    headline: "Image and clinical evidence jointly support additional review.",
    narrative:
      "The multimodal model identified concentrated image attention around the septal region and combined it with several clinical risk indicators. The image branch contributed more strongly than the clinical branch in this case.",
    confidenceContext:
      "The 86% model probability is a decision-support signal, not a diagnosis. Image quality, acquisition angle, and missing clinical context can materially affect the result.",
    supportingSignals: [
      "High attention concentration near the interventricular septum",
      "Elevated contribution from gestational and maternal-age features",
      "Agreement between image and clinical model branches",
    ],
    counterSignals: [
      "Normal-range fetal heart rate reduced model risk",
      "No recorded family history of congenital heart disease",
    ],
  },
  methods: EXPLAINABILITY_METHODS,
  limitations: [
    "Attention maps show model sensitivity, not confirmed anatomical pathology.",
    "Feature contributions depend on the training distribution and available input fields.",
    "Low-quality or non-standard ultrasound views may produce unstable explanations.",
    "Clinical review and confirmatory imaging remain required before any care decision.",
  ],
};
