import type {
  ResearchTopic,
  WorkflowStepItem,
} from "@/features/home/types/home.types";

export const HOME_WORKFLOW_STEPS = [
  {
    step: 1,
    title: "Create an anonymized case",
    description:
      "Authorized users begin with a unique research or clinical case reference.",
    demoLabel:
      "The portal: a new anonymized case is filled in and gets its case reference",
  },
  {
    step: 2,
    title: "Add image and clinical inputs",
    description:
      "Supported ultrasound images and required structured fields are validated before analysis.",
    demoLabel:
      "The portal: an ultrasound image is added and checked, then maternal age, gestational age and the week of imaging are entered",
  },
  {
    step: 3,
    title: "Run multimodal inference",
    description:
      "The submitted evidence is processed for CHD or Non-CHD classification.",
    demoLabel:
      "The portal: the analysis reads the image and the clinical inputs, combines them and shows an example result",
  },
  {
    step: 4,
    title: "Review the result and report",
    description:
      "The professional reviews the result and its documented limitations. Views that explain the result are planned.",
    demoLabel:
      "A planned view, not available yet: an attention view slides over the image and the influence of each input is shown. Then a report is created",
  },
] satisfies readonly WorkflowStepItem[];

/** The four ultrasound views the portal accepts, drawn as teaching pictures. */
export const HOME_ULTRASOUND_VIEWS = [
  {
    id: "four-chamber",
    title: "Four-chamber view",
    description: "All four chambers, and the wall between left and right.",
    // from the name to the structure, in percent of the picture
    labels: [
      { text: "Right ventricle", side: "right", from: [72, 8], to: [50, 43] },
      { text: "Right atrium", side: "right", from: [77, 20], to: [60, 59] },
      { text: "Left ventricle", side: "left", from: [28, 8], to: [42, 52] },
      { text: "Left atrium", side: "right", from: [84, 95], to: [54, 70] },
      { text: "Spine", side: "left", from: [16, 95], to: [48, 87] },
    ],
  },
  {
    id: "lvot",
    title: "Left ventricular outflow tract",
    description: "The aorta as it leaves the left ventricle.",
    labels: [
      { text: "Right ventricle", side: "right", from: [72, 8], to: [50, 42] },
      { text: "Aorta", side: "right", from: [77, 20], to: [61, 60] },
      { text: "Left ventricle", side: "left", from: [28, 8], to: [42, 52] },
      { text: "Left atrium", side: "right", from: [84, 95], to: [52, 70] },
      { text: "Spine", side: "left", from: [16, 95], to: [48, 87] },
    ],
  },
  {
    id: "rvot",
    title: "Right ventricular outflow tract",
    description: "The pulmonary artery as it leaves the right ventricle.",
    labels: [
      { text: "Right ventricle", side: "left", from: [28, 8], to: [47, 43] },
      { text: "Pulmonary artery", side: "left", from: [23, 20], to: [47, 64] },
      { text: "Aorta", side: "right", from: [72, 8], to: [57.7, 58.7] },
      { text: "Superior vena cava", side: "right", from: [77, 20], to: [64.7, 63] },
      { text: "Spine", side: "left", from: [16, 95], to: [48, 87] },
    ],
  },
  {
    id: "three-vessel",
    title: "Three-vessel and trachea view",
    description: "The aorta and the arterial duct meeting in a V, beside the windpipe.",
    labels: [
      { text: "Arterial duct", side: "left", from: [28, 8], to: [42, 52] },
      { text: "Aortic arch", side: "right", from: [72, 8], to: [56, 50] },
      { text: "Superior vena cava", side: "right", from: [77, 20], to: [64.3, 51.8] },
      { text: "Windpipe", side: "right", from: [84, 95], to: [57.8, 68.3] },
      { text: "Spine", side: "left", from: [16, 95], to: [48, 87] },
    ],
  },
] as const;

/** The clinical fields sent to the model, grouped as in the clinical form. */
export const HOME_CLINICAL_INPUTS = [
  {
    title: "Maternal information",
    fields: ["Maternal age", "Body mass index"],
  },
  {
    title: "Pregnancy history",
    fields: [
      "Gestational age",
      "Week of imaging",
      "Pregnancies",
      "Vaginal births",
      "Cesarean sections",
      "Miscarriages",
      "Ectopic pregnancies",
    ],
  },
  {
    title: "Blood results",
    fields: [
      "Platelets",
      "Hemoglobin",
      "Hematocrit",
      "White blood cells",
      "Neutrophils",
    ],
  },
  {
    title: "Lifestyle and screening",
    fields: [
      "Tobacco use",
      "Alcohol use",
      "Nutritional deficiencies",
      "Physical activity",
      "Screening procedures",
    ],
  },
  {
    title: "Risks",
    fields: [
      "Chromosomal abnormality",
      "Thromboembolic risk",
      "Psychosocial risk",
      "Depression screening",
    ],
  },
  {
    title: "Medical histories",
    fields: ["Hereditary", "Pathological", "Pharmacological"],
  },
] as const;

export const HOME_SCOPE_DOES = [
  "Combines approved ultrasound images with validated clinical inputs",
  "Shows each result together with its limitations",
  "Keeps every case, input, model version and report connected",
] as const;

/** Not part of the current model. The model scope page says the same. */
export const HOME_SCOPE_PLANNED = [
  "Naming the type of CHD",
  "Showing where a defect is",
  "Showing what influenced a result",
] as const;

/** Never a goal for the software, now or later. */
export const HOME_SCOPE_SPECIALIST = [
  "Giving the diagnosis",
  "Making the final decision",
] as const;

export const HOME_RESEARCH_TOPICS = [
  {
    title: "Dataset",
    description:
      "Patient-linked prenatal ultrasound and structured clinical records.",
    href: "/research#dataset",
  },
  {
    title: "Model approach",
    description:
      "Ultrasound and clinical evidence prepared through documented pipelines.",
    href: "/research#model-approach",
  },
  {
    title: "Evaluation",
    description:
      "Patient-separated validation, with false negatives studied first.",
    href: "/research#evaluation",
  },
  {
    title: "Limitations",
    description:
      "Findings still need external and prospective validation.",
    href: "/research#limitations",
  },
] satisfies readonly ResearchTopic[];
