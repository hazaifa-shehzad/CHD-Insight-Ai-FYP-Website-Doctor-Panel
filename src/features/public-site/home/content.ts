export const homeContent = {
  hero: {
    title: "Multimodal intelligence for clearer congenital heart disease review",
    description:
      "CHD Insight AI brings prenatal ultrasound and maternal clinical data into one review for congenital heart disease (CHD).",
    primaryAction: "Open clinical portal",
    secondaryAction: "Explore the 3D heart",
    assurance:
      "Research-focused, privacy-aware, and designed to support clinical judgment.",
  },
  circuits: {
    title: "Blood takes two separate trips",
    description:
      "Blue blood is low in oxygen. It goes through the right side of the heart to the lungs. Red blood is rich in oxygen. It returns to the left side and goes out to the body. A wall keeps the two apart.",
  },
  defect: {
    title: "One gap can change the route",
    description:
      "This heart has a hole between its two lower chambers, called a ventricular septal defect. With each beat, some blood crosses over and goes back to the lungs instead of out to the body.",
  },
  types: {
    title: "See eight common types of CHD",
    description: "Pick one and the heart turns to show you where it is.",
    action: "Open the full 3D heart",
  },
  prevalence: {
    title: "Nearly 1 in 100 babies is born with a heart defect",
    description:
      "Heart defects are the most common type of birth defect. Finding one before birth gives the family and the care team time to prepare.",
    defect: "Ventricular septal defect",
    defectNote: "A hole between the two lower chambers.",
    source: "Source: CDC, births in the United States",
    sourceHref: "https://www.cdc.gov/heart-defects/data/index.html",
  },
  workflow: {
    title: "From scan to review in four steps",
    description:
      "Every case follows the same order inside the clinical portal, and inputs are validated before an analysis can run.",
    action: "See how it works",
  },
  study: {
    title: "What the model looks at",
    description:
      "One case brings two kinds of evidence together: an ultrasound view of the baby's heart, and the clinical record of the mother and the pregnancy.",
    views: "Four ultrasound views",
    viewsNote: "Drawn for learning. These are not patient scans.",
    inputs: "26 clinical inputs",
    inputsNote:
      "Maternal age, gestational age and the week of imaging are required. The others are added when they are known.",
  },
  scope: {
    question: "CHD or Non-CHD?",
    title: "It answers one question",
    description:
      "The platform organizes evidence, shows its model context, and keeps qualified professionals in control of every review decision.",
    inputs: { scan: "Ultrasound images", record: "Clinical record" },
    model: "AI model",
    answers: [
      { name: "CHD", meaning: "A pattern linked to CHD was found." },
      { name: "Non-CHD", meaning: "No such pattern was found." },
    ],
    note: "Every completed analysis gives one of these two answers. A specialist makes the decision.",
    does: "What it does today",
    planned: "Planned next",
    specialist: "Left to the specialist",
  },
  research: {
    title: "The research behind it",
    description:
      "Research data, case records and model inference are kept separate, so experiments stay traceable without exposing the training data.",
  },
  cta: {
    title: "Ready to review a case?",
    description:
      "Sign in with the access provided for authorized clinical and research users.",
    primaryAction: "Open clinical portal",
    secondaryAction: "View model scope",
  },
} as const;
