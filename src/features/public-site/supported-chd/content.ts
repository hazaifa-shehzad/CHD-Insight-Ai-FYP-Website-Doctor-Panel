export const supportedChdContent = {
  hero: {
    eyebrow: "Supported CHD scope",
    title:
      "A clear view of the project’s binary classification and planned subtype scope",
    description:
      "The system first distinguishes CHD from Non-CHD. When a positive result and an approved subtype model are available, it can present one of the configured CHD classes with confidence and model-version context.",
  },
  classification: {
    eyebrow: "Classification design",
    title:
      "Binary detection comes first, subtype output remains version-controlled",
    description:
      "This staged approach keeps the current CARDIUM-based binary research objective separate from the project’s planned five-class subtype experience.",
  },
  types: {
    eyebrow: "Planned subtype catalog",
    title:
      "Five major CHD categories prepared for the public information experience",
    description:
      "These descriptions are educational and non-diagnostic. The production subtype list must be synchronized with the final approved model class mapping before release.",
  },
  warning: {
    title:
      "Do not use these descriptions for self-diagnosis or clinical confirmation",
    description:
      "Congenital heart disease interpretation requires qualified fetal cardiology or obstetric imaging expertise. Model outputs, summaries, and attention maps must be reviewed together with the complete clinical context.",
  },
} as const;
