import { RESEARCH_SECTION_IDS } from "@/features/research/constants/research.constants";
import type {
  DatasetStatistic,
  EvaluationMetric,
  FutureResearchDirection,
  ResearchContribution,
  ResearchHeroStat,
  ResearchLimitation,
  ResearchObjective,
} from "@/features/research/types/research.types";

export const researchHeroStats = [
  {
    label: "Matched patients",
    value: "1,103",
    detail: "Ultrasound and clinical records linked at patient level",
    icon: "patient",
  },
  {
    label: "Ultrasound images",
    value: "19,674",
    detail: "Prenatal cardiac images represented in the working dataset",
    icon: "image",
  },
  {
    label: "Target conditions",
    value: "5",
    detail: "Major congenital heart disease categories in the planned scope",
    icon: "condition",
  },
] satisfies readonly ResearchHeroStat[];

export const datasetStatistics = [
  {
    label: "Clinical records",
    value: "1,103",
    detail: "One matched structured clinical profile per included patient",
    icon: "dataset",
  },
  {
    label: "CHD patients",
    value: "74",
    detail: "Minority class requiring imbalance-aware training and evaluation",
    icon: "condition",
  },
  {
    label: "Non-CHD patients",
    value: "1,029",
    detail: "Reference cohort retained with patient-level split integrity",
    icon: "patient",
  },
  {
    label: "Validation design",
    value: "3 folds",
    detail: "Patient-separated folds to prevent image-level information leakage",
    icon: "metric",
  },
] satisfies readonly DatasetStatistic[];

export const researchObjectives = [
  {
    title: "Learn clinically meaningful ultrasound representations",
    description:
      "Develop an image branch that captures structural and spatial patterns from prenatal cardiac ultrasound without relying on manual segmentation in the current scope.",
    outcomes: [
      "Vision Transformer based image representation",
      "Imbalance-aware optimisation",
      "Patient-level validation",
    ],
  },
  {
    title: "Model structured maternal and fetal clinical context",
    description:
      "Use a tabular transformer to learn interactions between available clinical variables while preserving a clean preprocessing and feature governance process.",
    outcomes: [
      "Typed clinical feature pipeline",
      "Missing-value and scaling controls",
      "Feature contribution analysis",
    ],
  },
  {
    title: "Fuse imaging and clinical evidence",
    description:
      "Investigate whether a joint multimodal representation can improve screening performance and confidence compared with either modality used alone.",
    outcomes: [
      "Modality-specific baselines",
      "Cross-modal fusion experiments",
      "Calibrated output probabilities",
    ],
  },
  {
    title: "Provide interpretable research outputs",
    description:
      "Present model evidence in a form that supports expert review, error analysis, and responsible discussion rather than opaque automated decisions.",
    outcomes: [
      "Image attention visualisation",
      "Clinical feature attribution",
      "Clear uncertainty communication",
    ],
  },
] satisfies readonly ResearchObjective[];

export const researchContributions = [
  {
    title: "A reproducible multimodal CHD workflow",
    description:
      "The project connects data audit, preprocessing, modality-specific learning, fusion, evaluation, and explainability within one traceable research workflow.",
    evidence: "Designed around patient-linked CARDIUM ultrasound and clinical data.",
  },
  {
    title: "Leakage-aware experimental design",
    description:
      "All images from the same patient remain within the same split, reducing the risk of inflated results caused by near-duplicate patient information across training and testing.",
    evidence: "Patient-level fold checks are performed before model training.",
  },
  {
    title: "Clinical decision support framing",
    description:
      "Outputs are positioned as evidence for specialist review, with explicit limitations, uncertainty, and explainability instead of autonomous diagnosis claims.",
    evidence: "The interface and methodology retain visible medical disclaimers.",
  },
] satisfies readonly ResearchContribution[];

export const evaluationMetrics = [
  {
    name: "Area under the ROC curve",
    abbreviation: "ROC-AUC",
    purpose:
      "Primary discrimination measure across thresholds, suitable for comparing modality and fusion experiments.",
    priority: "Primary",
  },
  {
    name: "Sensitivity",
    abbreviation: "Recall",
    purpose:
      "Measures how many CHD-positive patients are correctly identified, which is critical for screening-oriented analysis.",
    priority: "Primary",
  },
  {
    name: "Specificity",
    abbreviation: "TNR",
    purpose:
      "Measures how reliably non-CHD patients are identified and helps quantify false-positive burden.",
    priority: "Supporting",
  },
  {
    name: "Precision-recall area",
    abbreviation: "PR-AUC",
    purpose:
      "Provides an imbalance-sensitive view of positive-class performance for the smaller CHD cohort.",
    priority: "Supporting",
  },
  {
    name: "F1 score",
    abbreviation: "F1",
    purpose:
      "Summarises the balance between precision and sensitivity at a selected operating threshold.",
    priority: "Supporting",
  },
  {
    name: "Calibration error",
    abbreviation: "ECE",
    purpose:
      "Assesses whether predicted probabilities align with observed outcomes before confidence values are shown to users.",
    priority: "Supporting",
  },
] satisfies readonly EvaluationMetric[];

export const researchLimitations = [
  {
    title: "Severe class imbalance",
    description:
      "The available cohort contains substantially fewer CHD patients than non-CHD patients, which can bias learning and make accuracy alone misleading.",
    mitigation:
      "Use class-aware loss functions, balanced sampling experiments, stratified patient folds, and imbalance-sensitive metrics.",
  },
  {
    title: "Single-dataset generalisability",
    description:
      "Performance measured on one research dataset may not transfer directly to different hospitals, ultrasound devices, operators, or patient populations.",
    mitigation:
      "Treat current results as internal validation and reserve clinical claims until external and prospective validation are completed.",
  },
  {
    title: "Image quality and acquisition variability",
    description:
      "Prenatal ultrasound quality can vary because of fetal position, gestational age, operator technique, and imaging equipment.",
    mitigation:
      "Apply quality checks, controlled augmentation, error stratification, and confidence-aware review of difficult cases.",
  },
  {
    title: "No segmentation in the current scope",
    description:
      "The present research focuses on classification and multimodal fusion rather than explicit anatomical segmentation or lesion localisation.",
    mitigation:
      "Use attention-based visual evidence cautiously and evaluate segmentation or localisation as a separate future research track.",
  },
] satisfies readonly ResearchLimitation[];

export const futureResearchDirections = [
  {
    title: "External multi-centre validation",
    description:
      "Evaluate the trained system on data collected from independent hospitals, devices, operators, and demographic groups.",
    stage: "Near term",
  },
  {
    title: "Prospective workflow study",
    description:
      "Observe how specialists use the decision support output in a controlled clinical workflow and measure usability, safety, and decision impact.",
    stage: "Long term",
  },
  {
    title: "Anatomical localisation and segmentation",
    description:
      "Investigate whether clinically validated localisation or segmentation can improve interpretability and condition-specific assessment.",
    stage: "Long term",
  },
  {
    title: "Fairness and subgroup analysis",
    description:
      "Assess calibration and performance across clinically relevant subgroups where the available data supports responsible analysis.",
    stage: "Near term",
  },
  {
    title: "Model monitoring and controlled updates",
    description:
      "Design governance for drift detection, versioned evaluation, specialist review, and safe model updates after deployment research begins.",
    stage: "Long term",
  },
] satisfies readonly FutureResearchDirection[];

export const researchNavigation = [
  { id: RESEARCH_SECTION_IDS.overview, label: "Dataset" },
  { id: RESEARCH_SECTION_IDS.objectives, label: "Objectives" },
  { id: RESEARCH_SECTION_IDS.contribution, label: "Contribution" },
  { id: RESEARCH_SECTION_IDS.metrics, label: "Metrics" },
  { id: RESEARCH_SECTION_IDS.limitations, label: "Limitations" },
  { id: RESEARCH_SECTION_IDS.future, label: "Future research" },
] as const;
