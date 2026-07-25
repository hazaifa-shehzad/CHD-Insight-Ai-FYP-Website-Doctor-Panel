import type {
  DisclaimerLimitation,
  DisclaimerSectionContent,
} from "@/features/disclaimer/types/disclaimer.types";

export const disclaimerPageContent = {
  eyebrow: "Medical and research disclaimer",
  title: "CHD Insight AI is a research support system, not a medical diagnosis",
  description:
    "The platform communicates experimental research outputs for education, technical evaluation, and specialist review. It is not certified for independent clinical use.",
  emergencyNotice:
    "For urgent symptoms, pregnancy concerns, or a medical emergency, contact a qualified healthcare professional or local emergency service immediately.",
} as const;

export const medicalDisclaimerContent = {
  title: "Do not use this system as a substitute for clinical care",
  paragraphs: [
    "CHD Insight AI does not diagnose congenital heart disease, exclude disease, prescribe treatment, determine pregnancy management, or replace fetal cardiology assessment.",
    "Any prediction, score, visual explanation, feature attribution, or generated summary may be incomplete, uncertain, biased, or incorrect. A qualified clinician must review the original clinical information and imaging evidence.",
  ],
  prohibitedUses: [
    "Making an independent diagnosis or treatment decision",
    "Delaying or avoiding professional medical assessment",
    "Using a model output as the only basis for patient communication",
    "Uploading identifiable patient information through a public interface",
  ],
} as const;

export const limitations = [
  {
    title: "Research-stage performance",
    description:
      "Internal experimental results do not establish safety, effectiveness, or generalisability in real clinical environments.",
    action:
      "Require external, multi-centre, prospective, and subgroup validation before clinical deployment claims are considered.",
    severity: "Critical",
  },
  {
    title: "Dataset and population limitations",
    description:
      "Training data may not represent every hospital, ultrasound device, operator, gestational stage, clinical presentation, or patient population.",
    action:
      "Evaluate performance on independent data and communicate unsupported populations clearly.",
    severity: "Critical",
  },
  {
    title: "Class imbalance",
    description:
      "The research cohort contains fewer CHD-positive patients, which can affect sensitivity, calibration, and error patterns.",
    action:
      "Use imbalance-aware training, report positive-class metrics, and inspect false negatives separately.",
    severity: "Important",
  },
  {
    title: "Ultrasound acquisition variability",
    description:
      "Image quality and cardiac views can vary because of fetal position, operator technique, equipment, and gestational factors.",
    action:
      "Apply quality controls and route low-confidence or unsuitable cases for specialist review rather than forced prediction.",
    severity: "Important",
  },
  {
    title: "Explainability limitations",
    description:
      "Attention maps, saliency, and feature attributions show model influence, not clinical causality or validated anatomical segmentation.",
    action:
      "Present explanations as supporting research evidence and compare them with expert review and error analysis.",
    severity: "Important",
  },
  {
    title: "Technical availability",
    description:
      "The service may be interrupted, delayed, unavailable, or affected by software, hosting, network, or integration failures.",
    action:
      "Clinical workflows must retain safe manual procedures and must never depend exclusively on the research system.",
    severity: "Critical",
  },
] satisfies readonly DisclaimerLimitation[];

export const disclaimerSections = [
  {
    id: "intended-use",
    title: "Intended use",
    paragraphs: [
      "The intended purpose of CHD Insight AI is to support research into multimodal prenatal congenital heart disease assessment and to demonstrate how ultrasound and structured clinical data may be presented for specialist review.",
      "The current system is appropriate for controlled academic research, software evaluation, usability discussion, and model development activities performed under suitable supervision.",
    ],
  },
  {
    id: "professional-responsibility",
    title: "Professional responsibility",
    paragraphs: [
      "Healthcare professionals remain responsible for selecting appropriate examinations, reviewing complete patient information, interpreting imaging, communicating uncertainty, and making clinical decisions.",
      "A model output should be challenged whenever it conflicts with clinical findings, image quality, expert judgement, or the needs of the patient.",
    ],
  },
  {
    id: "data-responsibility",
    title: "Data and privacy responsibility",
    paragraphs: [
      "Only authorised and appropriately governed data may be used in research workflows. Public forms must not be used to transmit identifiable health information, ultrasound files, reports, or confidential case details.",
      "Users are responsible for following applicable consent, privacy, security, institutional, contractual, and dataset requirements.",
    ],
  },
  {
    id: "regulatory-status",
    title: "Regulatory status",
    paragraphs: [
      "CHD Insight AI has not been represented as an approved or cleared medical device. Research performance, a demonstration interface, or academic evaluation does not create regulatory authorisation.",
      "Any future clinical use would require an appropriate quality management process, risk management, cybersecurity controls, clinical evaluation, human factors work, and regulatory assessment for the intended jurisdiction.",
    ],
  },
  {
    id: "acceptance",
    title: "Responsible access",
    paragraphs: [
      "By accessing the research materials, users acknowledge that outputs are experimental and agree not to present them as confirmed medical findings.",
      "Access should stop and professional advice should be obtained whenever a user is uncertain about the correct interpretation or safe use of information shown by the system.",
    ],
    items: [
      "Review the original clinical evidence",
      "Confirm findings through qualified specialists",
      "Document uncertainty and disagreement",
      "Use approved care pathways for patient decisions",
    ],
  },
] satisfies readonly DisclaimerSectionContent[];
