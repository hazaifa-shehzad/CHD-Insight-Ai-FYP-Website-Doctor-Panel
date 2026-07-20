export const aboutContent = {
  hero: {
    eyebrow: "About CHD Insight AI",
    title:
      "A research and development project for explainable prenatal CHD decision support",
    description:
      "The project combines software engineering, medical imaging research, structured clinical data, and responsible AI design to support a clearer prenatal congenital heart disease review workflow.",
  },
  problem: {
    eyebrow: "The problem",
    title:
      "Prenatal CHD review depends on complex evidence and specialist interpretation",
    description:
      "Congenital heart disease can involve subtle structural patterns, variable image quality, and clinical context distributed across different records. The project addresses the software and research challenge of bringing those signals into one traceable review experience.",
    emphasis:
      "The system is designed to assist qualified professionals by organizing evidence. It is not designed to independently confirm a diagnosis.",
  },
  objectives: {
    eyebrow: "Project objectives",
    title:
      "Build a focused, explainable, and maintainable clinical intelligence workflow",
    description:
      "The objectives balance model research with the practical needs of a secure, understandable web application.",
  },
  scope: {
    eyebrow: "Project scope",
    title: "A controlled FYP baseline with clear boundaries",
    description:
      "The first release prioritizes a complete public explanation and an authorized case-analysis workflow without expanding into hospital-scale integrations or certified medical-device claims.",
  },
  technology: {
    eyebrow: "Technology overview",
    title: "Separated frontend, application, data, and AI responsibilities",
    description:
      "Each layer has a focused role so the project remains testable, maintainable, and ready for future backend and model evolution.",
  },
  team: {
    eyebrow: "Project team",
    title:
      "A collaborative final-year project across research, model development, and software engineering",
    description:
      "Responsibilities are divided so that dataset and research work, model training, and system development can progress in parallel while remaining aligned through shared requirements.",
  },
  purpose: {
    eyebrow: "Clinical purpose",
    title: "Support professional review while preserving human responsibility",
    description:
      "CHD Insight AI is intended to present validated inputs, model output, explainability context, and traceable reporting in a form that supports discussion and review by qualified users.",
  },
} as const;
