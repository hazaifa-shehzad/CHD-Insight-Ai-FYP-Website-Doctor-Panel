/**
 * The healthy heart and the eight common types of CHD shown in the atlas.
 * Names and descriptions follow the project's reviewed list, with the public
 * source each one is based on. Points use the heart's own space: x toward the
 * patient's left, y up, z toward the viewer.
 */
export type Vec3 = [number, number, number];

export type HeartId =
  | "normal"
  | "asd"
  | "vsd"
  | "avsd"
  | "pda"
  | "coa"
  | "pvs"
  | "tof"
  | "tga";

export type HeartMode = "outside" | "inside" | "flow";

/** Each heart has two models: the whole heart, and the same heart opened. */
export type HeartFile = HeartId | `${HeartId}-in`;
export const heartFile = (id: HeartId, mode: HeartMode): HeartFile =>
  mode === "inside" ? `${id}-in` : id;

export interface CameraView {
  yaw: number;
  pitch: number;
  /** Half the visible height, so a smaller number is closer. */
  size: number;
  target: Vec3;
  sway?: number;
}

export interface HeartLabel {
  text: string;
  at: Vec3;
  side: "left" | "right";
  /** Rings mark the defect itself. The number is the ring's radius. */
  ring?: number;
  note?: string;
  /** On a narrow screen the text goes over its ring, not under it. */
  above?: boolean;
  /** Pixel nudge of the text away from the point. */
  drop?: number;
  /** Written inside the chamber, without a box. */
  chamber?: boolean;
}

export interface HeartCondition {
  id: HeartId;
  name: string;
  short: string;
  where: string;
  what: string;
  blood: string;
  source?: { label: string; href: string };
  /** Where the scan starts, on the whole heart and on the opened one. */
  focus: Vec3;
  insideFocus: Vec3;
  start: HeartMode;
  views: Record<HeartMode, CameraView>;
  labels: Partial<Record<HeartMode, HeartLabel[]>>;
  /** What the same place looks like in a healthy heart. */
  healthy?: Partial<Record<HeartMode, HeartLabel[]>>;
}

const CDC = "https://www.cdc.gov/heart-defects/about/";
const AHA =
  "https://www.heart.org/en/health-topics/congenital-heart-defects/about-congenital-heart-defects/common-types-of-heart-defects";
const cdc = (page: string) => ({ label: "CDC", href: `${CDC}${page}.html` });
const aha = { label: "American Heart Association", href: AHA };

const FRONT: CameraView = { yaw: -8, pitch: 6, size: 2.02, target: [0, 0.05, 0] };
const FLOW: CameraView = { yaw: -12, pitch: 5, size: 2.02, target: [0, 0.05, 0] };

/** The opened hearts face the viewer. The patient's right is on the left. */
const OPEN: CameraView = { yaw: -4, pitch: 5, size: 1.62, target: [0, 0.3, -0.1], sway: 7 };

const chamber = (text: string, at: Vec3): HeartLabel => ({
  text,
  at,
  side: "right",
  chamber: true,
});
const CHAMBERS: HeartLabel[] = [
  chamber("Right atrium", [-0.6, 0.6, 0]),
  chamber("Left atrium", [0.5, 0.56, -0.1]),
  chamber("Right ventricle", [-0.25, -0.2, 0.1]),
  chamber("Left ventricle", [0.43, -0.22, 0]),
];
const VESSELS: HeartLabel[] = [
  { text: "Aorta", at: [0, 0.85, 0.2], side: "left" },
  { text: "Pulmonary artery", at: [0.25, 0.5, 0.42], side: "right" },
];

export const HEARTS: Record<HeartId, HeartCondition> = {
  normal: {
    id: "normal",
    name: "Healthy heart",
    short: "Healthy heart",
    where: "Four chambers, two separate circuits",
    what: "The right side sends blood to the lungs. The left side sends it to the body. A wall keeps the two sides apart.",
    blood:
      "Oxygen-poor blood goes through the right side to the lungs. It comes back rich in oxygen to the left side and leaves through the aorta.",
    focus: [0.14, -0.41, 0.33],
    insideFocus: [0, 0.15, -0.08],
    start: "outside",
    views: {
      outside: FRONT,
      inside: OPEN,
      flow: FLOW,
    },
    labels: { outside: VESSELS, inside: CHAMBERS, flow: VESSELS },
  },
  asd: {
    id: "asd",
    name: "Atrial septal defect (ASD)",
    short: "Atrial septal defect",
    where: "Wall between the two upper chambers",
    what: "A hole in the wall between the right and left atria. It increases the amount of blood that flows through the lungs.",
    blood:
      "Some oxygen-rich blood slips from the left atrium back to the right side, and goes to the lungs again.",
    source: cdc("atrial-septal-defect"),
    focus: [-0.36, -0.23, -0.18],
    insideFocus: [-0.47, 0.53, -0.35],
    start: "inside",
    views: {
      outside: FRONT,
      inside: { ...OPEN, yaw: -14, size: 1.3, target: [-0.08, 0.36, -0.1] },
      flow: { ...FLOW, yaw: -38 },
    },
    healthy: {
      outside: [
        { text: "The wall is complete", at: [-0.36, -0.23, -0.18], side: "left", ring: 0.19 },
      ],
      inside: [
        { text: "The wall is complete", at: [-0.47, 0.53, -0.35], side: "left", ring: 0.17 },
        chamber("Right atrium", [-0.57, 0.8, 0]),
        CHAMBERS[1],
        CHAMBERS[2],
        CHAMBERS[3],
      ],
      flow: [
        { text: "The wall is complete", at: [-0.36, -0.23, -0.18], side: "left", ring: 0.19 },
      ],
    },
    labels: {
      inside: [
        { text: "Atrial septal defect", note: "Hole between the two upper chambers", at: [-0.47, 0.53, -0.35], side: "left", ring: 0.17 },
        chamber("Right atrium", [-0.57, 0.8, 0]),
        CHAMBERS[1],
        CHAMBERS[2],
        CHAMBERS[3],
      ],
      flow: [
        {
          text: "Atrial septal defect",
          at: [-0.36, -0.23, -0.18],
          side: "left",
          ring: 0.19,
        },
      ],
    },
  },
  vsd: {
    id: "vsd",
    name: "Ventricular septal defect (VSD)",
    short: "Ventricular septal defect",
    where: "Wall between the two lower chambers",
    what: "A hole in the wall between the right and left ventricles. A large hole can make the heart and lungs work harder.",
    blood:
      "With each beat, part of the blood in the left ventricle crosses to the right ventricle instead of going to the body.",
    source: cdc("ventricular-septal-defect"),
    focus: [0.14, -0.41, 0.33],
    insideFocus: [0, 0.15, -0.08],
    start: "inside",
    views: {
      outside: FRONT,
      inside: { ...OPEN, yaw: -12, size: 1.2, target: [0.02, 0.18, -0.05] },
      flow: { ...FLOW, yaw: -30 },
    },
    healthy: {
      outside: [
        { text: "The wall is complete", at: [0.14, -0.41, 0.33], side: "right", ring: 0.17 },
      ],
      inside: [
        { text: "The wall is complete", at: [-0.03, 0.14, -0.05], side: "right", ring: 0.17 },
        ...CHAMBERS,
      ],
      flow: [
        { text: "The wall is complete", at: [0.14, -0.41, 0.33], side: "right", ring: 0.17 },
      ],
    },
    labels: {
      inside: [
        { text: "Ventricular septal defect", note: "Hole between the two lower chambers", at: [-0.03, 0.14, -0.05], side: "right", ring: 0.17 },
        ...CHAMBERS,
      ],
      flow: [
        {
          text: "Ventricular septal defect",
          at: [0.14, -0.41, 0.33],
          side: "right",
          ring: 0.17,
        },
      ],
    },
  },
  avsd: {
    id: "avsd",
    name: "Atrioventricular septal defect (AVSD)",
    short: "Atrioventricular septal defect",
    where: "Centre of the heart, where all four chambers meet",
    what: "A large hole in the centre of the heart, with one common valve in place of two. This is the complete form.",
    blood:
      "Blood from both sides mixes across the centre, and more of it is sent to the lungs.",
    source: cdc("atrioventricular-septal-defect"),
    focus: [-0.13, -0.5, 0.07],
    insideFocus: [0, 0.15, -0.12],
    start: "inside",
    views: {
      outside: FRONT,
      inside: { ...OPEN, yaw: -2, pitch: 4, size: 1.2, target: [0, 0.18, -0.1] },
      flow: FLOW,
    },
    healthy: {
      outside: [
        { text: "Complete walls and two valves", at: [-0.13, -0.5, 0.07], side: "left", ring: 0.3 },
      ],
      inside: [
        { text: "Complete wall between two valves", at: [0.13, 0.1, -0.05], side: "right", ring: 0.24 },
        ...CHAMBERS,
      ],
      flow: [
        { text: "Complete walls and two valves", at: [-0.13, -0.5, 0.07], side: "left", ring: 0.3 },
      ],
    },
    labels: {
      inside: [
        { text: "Gap above the valve", at: [0, 0.3, -0.1], side: "right", ring: 0.17 },
        { text: "Gap below the valve", at: [0, -0.06, -0.08], side: "right", ring: 0.15 },
        { text: "One shared valve", at: [-0.42, 0.13, 0], side: "left" },
        ...CHAMBERS,
      ],
      flow: [
        {
          text: "Large hole in the centre",
          at: [-0.13, -0.5, 0.07],
          side: "left",
          ring: 0.3,
        },
      ],
    },
  },
  pda: {
    id: "pda",
    name: "Patent ductus arteriosus (PDA)",
    short: "Patent ductus arteriosus",
    where: "Between the aorta and the pulmonary artery",
    what: "A small vessel that joins the two main arteries before birth stays open instead of closing after birth.",
    blood:
      "Before birth this vessel is meant to be open. After birth, blood from the aorta leaks back through it to the lungs.",
    source: aha,
    focus: [0.33, 0.83, -0.37],
    insideFocus: [0.475, 1.13, -0.31],
    start: "outside",
    views: {
      outside: { yaw: 66, pitch: 45, size: 0.98, target: [0.24, 0.72, -0.3] },
      inside: { ...OPEN, yaw: 18, pitch: 14, size: 1.1, target: [0.25, 0.75, -0.2] },
      flow: { yaw: 54, pitch: 12, size: 1.5, target: [0.15, 0.35, -0.2] },
    },
    healthy: {
      outside: [
        { text: "No open vessel here", at: [0.33, 0.83, -0.37], side: "right", ring: 0.17 },
      ],
      inside: [
        { text: "No open vessel here", at: [0.475, 1.13, -0.31], side: "right", ring: 0.15 },
      ],
      flow: [
        { text: "No open vessel here", at: [0.33, 0.83, -0.37], side: "right", ring: 0.17 },
      ],
    },
    labels: {
      outside: [
        {
          text: "Open ductus arteriosus",
          note: "Should close after birth",
          at: [0.33, 0.83, -0.37],
          side: "right",
          ring: 0.17,
        },
        chamber("Aorta", [0.25, 1.18, -0.18]),
        chamber("Pulmonary artery", [0.35, 0.79, 0]),
      ],
      inside: [
        { text: "Open ductus arteriosus", note: "Should close after birth", at: [0.475, 1.13, -0.31], side: "right", ring: 0.15 },
      ],
      flow: [
        {
          text: "Open ductus arteriosus",
          at: [0.33, 0.83, -0.37],
          side: "right",
          ring: 0.17,
        },
      ],
    },
  },
  coa: {
    id: "coa",
    name: "Coarctation of the aorta",
    short: "Coarctation of the aorta",
    where: "The aorta, just after the branches to the upper body",
    what: "A part of the aorta is narrower than usual. This blocks normal blood flow to the body.",
    blood:
      "Blood has to squeeze through the narrow part, so less of it reaches the lower body.",
    source: cdc("coarctation-of-the-aorta"),
    focus: [0.36, 0.83, -0.77],
    insideFocus: [0.66, 1.22, -0.52],
    start: "outside",
    views: {
      outside: { yaw: 80, pitch: 12, size: 1.36, target: [0.25, 0.78, -0.42] },
      inside: { ...OPEN, yaw: 56, pitch: 16, size: 1.2, target: [0.25, 0.72, -0.25] },
      flow: { yaw: 70, pitch: 8, size: 1.62, target: [0.15, 0.28, -0.3] },
    },
    healthy: {
      outside: [
        { text: "Full width all the way", at: [0.36, 0.83, -0.77], side: "right", ring: 0.17 },
      ],
      inside: [
        { text: "Full width all the way", at: [0.66, 1.22, -0.52], side: "right", ring: 0.17 },
      ],
      flow: [
        { text: "Full width all the way", at: [0.36, 0.83, -0.77], side: "right", ring: 0.17 },
      ],
    },
    labels: {
      outside: [
        {
          text: "Narrow part of the aorta",
          at: [0.36, 0.83, -0.77],
          side: "right",
          ring: 0.17,
        },
        { text: "Left subclavian artery", at: [0.3, 1.45, -0.33], side: "right" },
      ],
      inside: [
        { text: "Narrow part of the aorta", at: [0.66, 1.22, -0.52], side: "right", ring: 0.17 },
      ],
      flow: [
        {
          text: "Narrow part of the aorta",
          at: [0.36, 0.83, -0.77],
          side: "right",
          ring: 0.17,
        },
      ],
    },
  },
  pvs: {
    id: "pvs",
    name: "Pulmonary valve stenosis",
    short: "Pulmonary valve stenosis",
    where: "Valve between the right ventricle and the pulmonary artery",
    what: "The valve is thickened or fused and does not open fully. This makes it harder for blood to flow to the lungs.",
    blood:
      "The right ventricle pushes harder to send blood through the small opening.",
    source: aha,
    focus: [0.2, 0.2, 0.53],
    insideFocus: [0.2, 0.55, 0.15],
    start: "inside",
    views: {
      outside: FRONT,
      inside: { ...OPEN, yaw: 18, pitch: 48, size: 0.96, target: [0.08, 0.3, 0.05] },
      flow: { ...FLOW, yaw: -18 },
    },
    healthy: {
      outside: [
        { text: "Thin valve, opens fully", at: [0.2, 0.22, 0.52], side: "right", ring: 0.2 },
      ],
      inside: [
        { text: "Thin valve, opens fully", at: [0.21, 0.52, 0.17], side: "right", ring: 0.2 },
        CHAMBERS[0],
        CHAMBERS[2],
        CHAMBERS[3],
      ],
      flow: [
        { text: "Thin valve, opens fully", at: [0.2, 0.22, 0.52], side: "right", ring: 0.2 },
      ],
    },
    labels: {
      inside: [
        { text: "Thick, fused valve", note: "The opening is too small", at: [0.2, 0.56, 0.15], side: "right", ring: 0.2 },
        chamber("Pulmonary artery", [0.25, 0.94, 0.12]),
        CHAMBERS[0],
        CHAMBERS[2],
        CHAMBERS[3],
      ],
      flow: [
        {
          text: "Thick, fused valve",
          at: [0.2, 0.22, 0.52],
          side: "right",
          ring: 0.2,
        },
      ],
    },
  },
  tof: {
    id: "tof",
    name: "Tetralogy of Fallot",
    short: "Tetralogy of Fallot",
    where: "Four changes around the right ventricle",
    what: "Four changes are found together. They reduce the blood flow to the lungs.",
    blood:
      "Less blood gets to the lungs. Some oxygen-poor blood crosses the hole into the aorta and goes out to the body.",
    source: aha,
    focus: [0.1, -0.33, 0.32],
    insideFocus: [0, 0.05, -0.07],
    start: "inside",
    views: {
      outside: FRONT,
      inside: { ...OPEN, yaw: -19, pitch: 4, size: 1.2, target: [0.02, 0.26, 0] },
      flow: { ...FLOW, yaw: -22 },
    },
    healthy: {
      outside: [
        { text: "Open way to the lungs", at: [0.2, 0.18, 0.54], side: "right", ring: 0.12 },
        { text: "The wall is complete", at: [0.1, -0.33, 0.32], side: "left", ring: 0.17 },
      ],
      inside: [
        { text: "Open way to the lungs", at: [0.19, 0.43, 0.22], side: "right", ring: 0.17, above: true },
        { text: "The wall is complete", at: [0.02, 0.09, 0], side: "left", ring: 0.16 },
      ],
      flow: [
        { text: "Open way to the lungs", at: [0.2, 0.18, 0.54], side: "right", ring: 0.12 },
        { text: "The wall is complete", at: [0.1, -0.33, 0.32], side: "left", ring: 0.17 },
      ],
    },
    labels: {
      inside: [
        { text: "1. Narrow way to the lungs", at: [0.32, 0.4, 0.17], side: "right", ring: 0.13, above: true },
        { text: "2. Hole in the wall", at: [0.05, 0.1, -0.05], side: "right", ring: 0.19 },
        { text: "3. Aorta sits over the hole", at: [-0.03, 0.47, -0.06], side: "left", ring: 0.18, above: true },
        { text: "4. Thick right ventricle", at: [-0.42, -0.42, 0], side: "left", ring: 0.12 },
        CHAMBERS[2],
        CHAMBERS[3],
      ],
      flow: [
        { text: "Hole in the wall", at: [0.1, -0.33, 0.32], side: "left", ring: 0.17 },
      ],
    },
  },
  tga: {
    id: "tga",
    name: "Transposition of the great arteries (TGA)",
    short: "Transposition of the great arteries",
    where: "The two main arteries that leave the heart",
    what: "The aorta and the main pulmonary artery are switched, so each one leaves the wrong ventricle.",
    blood:
      "The two circuits run side by side. Oxygen-poor blood goes back to the body, and oxygen-rich blood goes back to the lungs.",
    source: aha,
    focus: [0.1, 0.45, 0.4],
    insideFocus: [0, 0.55, 0],
    start: "inside",
    views: {
      outside: { yaw: 12, pitch: 8, size: 1.62, target: [0.02, 0.32, 0] },
      inside: { ...OPEN, yaw: 12, pitch: 8, size: 1.42, target: [0.05, 0.4, -0.1] },
      flow: { yaw: 10, pitch: 6, size: 2.0, target: [0, 0.05, 0] },
    },
    healthy: {
      outside: [
        { text: "Aorta", note: "Leaves the left ventricle", at: [0, 0.72, 0.2], side: "left", ring: 0.2 },
        { text: "Pulmonary artery", note: "Leaves the right ventricle", at: [0.28, 0.5, 0.4], side: "right", ring: 0.2 },
      ],
      inside: [
        { text: "Aorta", note: "Leaves the left ventricle", at: [-0.2, 0.64, 0], side: "left", ring: 0.16 },
        { text: "Pulmonary artery", note: "Leaves the right ventricle", at: [0.22, 0.7, 0.16], side: "right", ring: 0.15 },
        CHAMBERS[2],
        CHAMBERS[3],
      ],
      flow: [
        { text: "Aorta", note: "Leaves the left ventricle", at: [0, 0.72, 0.2], side: "left", ring: 0.2 },
        { text: "Pulmonary artery", note: "Leaves the right ventricle", at: [0.28, 0.5, 0.4], side: "right", ring: 0.2 },
      ],
    },
    labels: {
      outside: [
        { text: "Aorta", note: "Leaves the right ventricle", at: [0.07, 0.54, 0.56], side: "left", ring: 0.22 },
        { text: "Pulmonary artery", note: "Leaves the left ventricle", at: [0.44, 0.68, 0.1], side: "right", ring: 0.18 },
      ],
      inside: [
        { text: "Aorta", note: "Leaves the right ventricle", at: [-0.1, 0.72, 0.2], side: "left", ring: 0.19 },
        { text: "Pulmonary artery", note: "Leaves the left ventricle", at: [0.24, 0.62, -0.12], side: "right", ring: 0.17 },
        CHAMBERS[2],
        CHAMBERS[3],
      ],
      flow: [
        { text: "Aorta", note: "Leaves the right ventricle", at: [0.1, 0.5, 0.55], side: "left" },
        { text: "Pulmonary artery", note: "Leaves the left ventricle", at: [0.3, 0.6, 0.1], side: "right" },
      ],
    },
  },
};

export const HEART_ORDER: HeartId[] = [
  "normal",
  "asd",
  "vsd",
  "avsd",
  "pda",
  "coa",
  "pvs",
  "tof",
  "tga",
];

export const HEART_MODES: { id: HeartMode; label: string }[] = [
  { id: "outside", label: "Outside" },
  { id: "inside", label: "Inside" },
  { id: "flow", label: "Blood flow" },
];
