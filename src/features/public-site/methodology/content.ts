import type {
  EvaluationPhase,
  ExplainabilityMethod,
  FusionStage,
  ModelSectionContent,
  PipelineStage,
} from "@/features/methodology/types/methodology.types";

export const pipelineStages = [
  {
    step: "01",
    title: "Data acquisition",
    description:
      "Load the CARDIUM prenatal ultrasound archive and matched structured clinical records into a controlled research workspace.",
    outputs: ["Source inventory", "Patient identifiers", "File integrity checks"],
    icon: "acquire",
  },
  {
    step: "02",
    title: "Quality and cohort audit",
    description:
      "Check duplicate records, missing fields, class distribution, image dimensions, label consistency, and patient coverage before transformation.",
    outputs: ["EDA summaries", "Mismatch report", "Class imbalance profile"],
    icon: "audit",
  },
  {
    step: "03",
    title: "Preprocessing",
    description:
      "Standardise clinical variables and prepare ultrasound inputs using reproducible transformations fitted only on training data.",
    outputs: ["Processed clinical matrix", "Image metadata index", "Transformation configuration"],
    icon: "prepare",
  },
  {
    step: "04",
    title: "Patient-level splitting",
    description:
      "Keep every image and clinical record from a patient inside one fold to prevent patient information from leaking across training and testing.",
    outputs: ["Three verified folds", "Leakage checks", "Stratified class counts"],
    icon: "split",
  },
  {
    step: "05",
    title: "Model development",
    description:
      "Train ultrasound and clinical baselines before learning the joint multimodal representation under the same evaluation protocol.",
    outputs: ["Image baseline", "Clinical baseline", "Fusion candidate"],
    icon: "train",
  },
  {
    step: "06",
    title: "Evaluation and interpretation",
    description:
      "Compare folds, analyse errors, inspect confidence calibration, and generate modality-specific explanations for specialist review.",
    outputs: ["Metric report", "Error analysis", "Explanation artefacts"],
    icon: "evaluate",
  },
] satisfies readonly PipelineStage[];

export const imageModelContent = {
  eyebrow: "Ultrasound branch",
  title: "Vision Transformer representation of prenatal cardiac views",
  description:
    "The image branch learns global and local relationships across ultrasound patches. It is evaluated as an independent baseline before contributing to multimodal fusion.",
  architecture: "Vision Transformer with transfer learning and a task-specific classification head",
  capabilities: [
    { label: "Input", value: "Normalised prenatal ultrasound frames" },
    { label: "Output", value: "CHD probability and image embedding" },
    { label: "Primary control", value: "Patient-level split integrity" },
  ],
  process: [
    "Decode and validate each image against the metadata index",
    "Resize and normalise with training-only configuration",
    "Apply conservative augmentation to the training fold",
    "Optimise with class-aware loss and early stopping",
    "Export embeddings and confidence for fusion experiments",
  ],
  safeguards: [
    "No image from a test patient is used for training or augmentation",
    "Augmentation does not introduce anatomically implausible transformations",
    "Attention visualisations are treated as supporting evidence, not segmentation",
  ],
} satisfies ModelSectionContent;

export const clinicalModelContent = {
  eyebrow: "Clinical branch",
  title: "FT-Transformer modelling of structured maternal and fetal context",
  description:
    "The clinical branch learns interactions between numerical and encoded categorical variables while retaining a documented feature preparation process.",
  architecture: "FT-Transformer with feature tokenisation and attention-based tabular encoding",
  capabilities: [
    { label: "Input", value: "Matched, cleaned clinical variables" },
    { label: "Output", value: "CHD probability and clinical embedding" },
    { label: "Feature scope", value: "Validated variables available in CARDIUM" },
  ],
  process: [
    "Match one clinical profile to each eligible patient",
    "Fit imputation, encoding, and scaling on the training fold",
    "Tokenise clinical features for transformer processing",
    "Train with the same fold and class-aware evaluation protocol",
    "Generate feature attributions for error and subgroup review",
  ],
  safeguards: [
    "Target-derived variables are excluded from predictors",
    "Transformation statistics never use test-fold data",
    "Feature importance is reviewed for clinically implausible shortcuts",
  ],
} satisfies ModelSectionContent;

export const fusionStages = [
  {
    title: "Align modality representations",
    description:
      "Project ultrasound and clinical embeddings into compatible dimensions while retaining modality identity.",
  },
  {
    title: "Learn controlled cross-modal interaction",
    description:
      "Use attention-guided gating to learn when image evidence, clinical context, or both should influence the combined representation.",
  },
  {
    title: "Estimate final probability",
    description:
      "Pass the fused representation through a compact classification head and calibrate the resulting CHD probability on validation data.",
  },
  {
    title: "Compare against unimodal baselines",
    description:
      "Accept fusion as useful only when it improves robust metrics and error behaviour across folds rather than a single headline score.",
  },
] satisfies readonly FusionStage[];

export const explainabilityMethods = [
  {
    title: "Attention rollout",
    modality: "Ultrasound",
    description:
      "Aggregates transformer attention to show image regions that most influenced the ultrasound representation.",
    output: "Normalised attention overlay with a clear non-diagnostic label",
  },
  {
    title: "Gradient-based saliency review",
    modality: "Ultrasound",
    description:
      "Provides a complementary visual signal for checking whether the image branch focuses on plausible cardiac regions.",
    output: "Case-level saliency map for expert and error analysis",
  },
  {
    title: "SHAP feature attribution",
    modality: "Clinical",
    description:
      "Estimates how available clinical features contributed to an individual prediction and to aggregate model behaviour.",
    output: "Ranked positive and negative feature contributions",
  },
  {
    title: "Modality contribution summary",
    modality: "Multimodal",
    description:
      "Reports the relative influence of image and clinical branches together with confidence and disagreement indicators.",
    output: "Human-readable evidence summary for specialist review",
  },
] satisfies readonly ExplainabilityMethod[];

export const evaluationPhases = [
  {
    phase: "A",
    title: "Pre-training validation",
    description:
      "Confirm the dataset and split configuration before any optimisation begins.",
    checks: ["Patient overlap equals zero", "Labels match across modalities", "Transformations are training-fitted"],
  },
  {
    phase: "B",
    title: "Fold-level model evaluation",
    description:
      "Measure each modality and fusion candidate using the same test patients and metric definitions.",
    checks: ["ROC-AUC and PR-AUC", "Sensitivity and specificity", "F1 and confusion matrix"],
  },
  {
    phase: "C",
    title: "Calibration and threshold review",
    description:
      "Assess whether confidence values are reliable and select operating thresholds transparently.",
    checks: ["Calibration curve", "Expected calibration error", "Threshold trade-off report"],
  },
  {
    phase: "D",
    title: "Error and subgroup analysis",
    description:
      "Review false negatives, false positives, difficult images, and clinically relevant subgroups supported by the dataset.",
    checks: ["Case-level review", "Image quality strata", "Subgroup performance stability"],
  },
] satisfies readonly EvaluationPhase[];
