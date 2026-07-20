import type {
  CHDType,
  ClassificationStage,
} from "@/features/supported-chd/types/chd-type.types";

export const CHD_TYPES = [
  {
    slug: "ventricular-septal-defect",
    name: "Ventricular Septal Defect",
    abbreviation: "VSD",
    summary:
      "An opening in the wall separating the heart’s two lower pumping chambers.",
    anatomy:
      "The ventricular septum normally separates the left and right ventricles. A defect can allow blood flow between those chambers, with clinical impact depending on its size and location.",
    prenatalReview:
      "Prenatal review may consider the four-chamber view, outflow views, color Doppler findings, and the overall fetal cardiac assessment.",
    modelScope:
      "Displayed only when VSD is included in the active, approved subtype class mapping.",
    icon: "septum",
    reviewPoints: [
      "Defect location and apparent size",
      "Flow direction and surrounding anatomy",
      "Associated structural findings",
    ],
  },
  {
    slug: "atrial-septal-defect",
    name: "Atrial Septal Defect",
    abbreviation: "ASD",
    summary:
      "An opening involving the wall between the heart’s two upper receiving chambers.",
    anatomy:
      "The atrial septum separates the right and left atria. Prenatal interpretation is specialized because normal fetal circulation includes the foramen ovale.",
    prenatalReview:
      "Assessment requires careful review of atrial septal anatomy, venous connections, chamber proportions, and related findings rather than an isolated image label.",
    modelScope:
      "Displayed only when ASD is included in the active, approved subtype class mapping.",
    icon: "chambers",
    reviewPoints: [
      "Atrial septal anatomy",
      "Normal fetal shunt context",
      "Associated venous or chamber findings",
    ],
  },
  {
    slug: "tetralogy-of-fallot",
    name: "Tetralogy of Fallot",
    abbreviation: "TOF",
    summary:
      "A combination of structural findings affecting ventricular flow and the outflow to the lungs.",
    anatomy:
      "Tetralogy of Fallot classically includes a ventricular septal defect, overriding aorta, right ventricular outflow obstruction, and right ventricular hypertrophy.",
    prenatalReview:
      "Review commonly focuses on outflow tracts, great-vessel relationships, ventricular septal anatomy, pulmonary flow, and associated anomalies.",
    modelScope:
      "Displayed only when TOF is included in the active, approved subtype class mapping.",
    icon: "flow",
    reviewPoints: [
      "Great-vessel relationship",
      "Right ventricular outflow appearance",
      "Ventricular septal and associated findings",
    ],
  },
  {
    slug: "transposition-of-great-arteries",
    name: "Transposition of the Great Arteries",
    abbreviation: "TGA",
    summary:
      "A great-vessel connection abnormality in which the main arteries arise from the opposite ventricles.",
    anatomy:
      "In complete transposition, the aorta arises from the right ventricle and the pulmonary artery from the left ventricle, creating parallel rather than normal serial circulation after birth.",
    prenatalReview:
      "Outflow tract sweeps and great-vessel crossing patterns are important, together with septal findings and the broader fetal echocardiographic examination.",
    modelScope:
      "Displayed only when TGA is included in the active, approved subtype class mapping.",
    icon: "artery",
    reviewPoints: [
      "Origin of the great arteries",
      "Expected crossing relationship",
      "Associated septal or outflow findings",
    ],
  },
  {
    slug: "coarctation-of-aorta",
    name: "Coarctation of the Aorta",
    abbreviation: "CoA",
    summary:
      "A narrowing involving part of the aorta, the main artery carrying blood from the heart to the body.",
    anatomy:
      "The narrowing most often involves the aortic arch region. Prenatal severity can be difficult to determine because fetal circulation changes after birth.",
    prenatalReview:
      "Review may consider ventricular disproportion, aortic arch dimensions, great-vessel flow, serial imaging, and associated cardiac findings.",
    modelScope:
      "Displayed only when CoA is included in the active, approved subtype class mapping.",
    icon: "heart",
    reviewPoints: [
      "Aortic arch dimensions and continuity",
      "Ventricular and great-vessel proportions",
      "Need for serial specialist assessment",
    ],
  },
] satisfies readonly CHDType[];

export const CLASSIFICATION_STAGES = [
  {
    step: 1,
    title: "CHD or Non-CHD",
    description:
      "The current research baseline uses multimodal evidence to estimate whether the case belongs to the target CHD category.",
  },
  {
    step: 2,
    title: "Configured CHD subtype",
    description:
      "A subtype is shown only for a positive result when the active model supports a validated class mapping.",
  },
  {
    step: 3,
    title: "Professional review",
    description:
      "Confidence, explainability, model version, and clinical limitations remain visible for qualified interpretation.",
  },
] satisfies readonly ClassificationStage[];
