import { z } from "zod";

const optionalNumber = (minimum: number, maximum: number, label: string) =>
  z
    .number({ error: `${label} must be a number.` })
    .min(minimum, `${label} must be at least ${minimum}.`)
    .max(maximum, `${label} must not exceed ${maximum}.`)
    .optional();

const requiredNumber = (minimum: number, maximum: number, label: string) =>
  z
    .number({ error: `${label} is required.` })
    .min(minimum, `${label} must be at least ${minimum}.`)
    .max(maximum, `${label} must not exceed ${maximum}.`);

const optionalText = (maximum: number) =>
  z
    .string()
    .trim()
    .max(maximum, `Use ${maximum} characters or fewer.`)
    .optional();

const yesNoUnknownSchema = z.enum(["yes", "no", "unknown"]);

const clinicalDataBaseSchema = z.object({
  maternalAge: requiredNumber(14, 55, "Maternal age"),
  maternalHeightCm: optionalNumber(120, 210, "Maternal height"),
  maternalWeightKg: optionalNumber(30, 250, "Maternal weight"),
  bloodGroup: z
    .enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "unknown"])
    .optional(),
  smokingStatus: z.enum(["never", "former", "current", "unknown"]).optional(),
  pregestationalDiabetes: yesNoUnknownSchema.optional(),
  gestationalDiabetes: yesNoUnknownSchema.optional(),
  chronicHypertension: yesNoUnknownSchema.optional(),
  gestationalAgeWeeks: requiredNumber(10, 42, "Gestational age"),
  gestationalAgeDays: optionalNumber(0, 6, "Additional gestational days"),
  gravidity: requiredNumber(1, 20, "Gravidity"),
  parity: requiredNumber(0, 19, "Parity"),
  previousPregnancyLosses: optionalNumber(0, 19, "Previous pregnancy losses"),
  conceptionMethod: z
    .enum(["spontaneous", "ivf", "iui", "other", "unknown"])
    .optional(),
  multiplePregnancy: yesNoUnknownSchema.optional(),
  fetalSex: z.enum(["female", "male", "undetermined"]).optional(),
  fetalHeartRateBpm: requiredNumber(80, 220, "Fetal heart rate"),
  estimatedFetalWeightG: optionalNumber(50, 6000, "Estimated fetal weight"),
  fetalPresentation: z
    .enum(["cephalic", "breech", "transverse", "other", "unknown"])
    .optional(),
  placentaPosition: z
    .enum([
      "anterior",
      "posterior",
      "fundal",
      "lateral",
      "low_lying",
      "unknown",
    ])
    .optional(),
  amnioticFluidStatus: z
    .enum(["normal", "oligohydramnios", "polyhydramnios", "unknown"])
    .optional(),
  biparietalDiameterMm: requiredNumber(10, 120, "Biparietal diameter"),
  headCircumferenceMm: requiredNumber(40, 420, "Head circumference"),
  abdominalCircumferenceMm: requiredNumber(30, 450, "Abdominal circumference"),
  femurLengthMm: requiredNumber(5, 100, "Femur length"),
  nuchalTranslucencyMm: optionalNumber(0.1, 15, "Nuchal translucency"),
  cardiacAxisDegrees: optionalNumber(0, 180, "Cardiac axis"),
  familyHistoryChd: yesNoUnknownSchema.optional(),
  previousChildChd: yesNoUnknownSchema.optional(),
  maternalMedication: optionalText(500),
  maternalInfection: optionalText(500),
  clinicalNotes: optionalText(1000),
});

interface ObstetricCounts {
  gravidity?: number;
  parity?: number;
  previousPregnancyLosses?: number;
}

const validateObstetricCounts = (
  values: ObstetricCounts,
  context: z.RefinementCtx,
) => {
  if (
    values.gravidity !== undefined &&
    values.parity !== undefined &&
    values.parity > values.gravidity
  ) {
    context.addIssue({
      code: "custom",
      path: ["parity"],
      message: "Parity cannot be greater than gravidity.",
    });
  }

  if (
    values.gravidity !== undefined &&
    values.previousPregnancyLosses !== undefined &&
    values.previousPregnancyLosses > values.gravidity
  ) {
    context.addIssue({
      code: "custom",
      path: ["previousPregnancyLosses"],
      message: "Pregnancy losses cannot exceed gravidity.",
    });
  }
};

export const clinicalDataSchema = clinicalDataBaseSchema.superRefine(
  validateObstetricCounts,
);
export const clinicalDraftSchema = clinicalDataBaseSchema
  .partial()
  .superRefine(validateObstetricCounts);
