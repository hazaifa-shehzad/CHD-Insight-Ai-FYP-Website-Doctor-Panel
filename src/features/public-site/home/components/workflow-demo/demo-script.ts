/** A part of the 1200 x 760 board the camera frames: left, top, width, height. */
export type Shot = readonly [number, number, number, number];

export interface Beat {
  /** Seconds since the step began. */
  readonly at: number;
  readonly shot: Shot;
  /** A closer shot for narrow screens. */
  readonly phone?: Shot;
  /** Where the pointer goes. Left out while the pointer is away. */
  readonly pointer?: readonly [number, number];
}

export interface StepScript {
  readonly beats: readonly Beat[];
  /** Seconds until the next step takes over. */
  readonly length: number;
}

const ALL: Shot = [0, 0, 1200, 760];

/**
 * What happens in each step, beat by beat. Every scene reads the number of the
 * beat, so a new beat here must match the numbers used in demo-scenes.tsx.
 */
export const DEMO_SCRIPT: readonly StepScript[] = [
  {
    length: 11.5,
    beats: [
      { at: 0, shot: ALL, phone: [200, 60, 680, 520] },
      { at: 0.9, shot: [212, 74, 660, 418], phone: [222, 76, 440, 420], pointer: [430, 300] },
      { at: 2.1, shot: [212, 74, 660, 418], phone: [222, 150, 400, 330], pointer: [330, 262] },
      { at: 3.9, shot: [212, 74, 660, 418], phone: [480, 150, 400, 330], pointer: [640, 262] },
      { at: 5.2, shot: [212, 110, 660, 418], phone: [222, 200, 400, 330], pointer: [420, 352] },
      { at: 7.4, shot: [212, 200, 620, 393], phone: [222, 280, 400, 260], pointer: [318, 442] },
      { at: 7.9, shot: [212, 200, 660, 418], phone: [400, 330, 470, 240], pointer: [318, 442] },
    ],
  },
  {
    length: 13.5,
    beats: [
      { at: 0, shot: ALL, phone: [200, 60, 700, 640] },
      { at: 0.7, shot: [140, 90, 960, 608], phone: [212, 80, 560, 600], pointer: [1010, 860] },
      { at: 1.3, shot: [212, 118, 600, 440], phone: [222, 124, 520, 500], pointer: [470, 382] },
      { at: 2.7, shot: [212, 118, 560, 500], phone: [222, 124, 520, 500], pointer: [600, 470] },
      { at: 5.0, shot: [700, 118, 520, 330], phone: [746, 130, 432, 330], pointer: [880, 242] },
      { at: 6.7, shot: [700, 140, 520, 330], phone: [746, 180, 432, 330], pointer: [880, 334] },
      { at: 8.5, shot: [700, 200, 520, 330], phone: [746, 250, 432, 330], pointer: [880, 426] },
      { at: 10.2, shot: [660, 210, 580, 368], phone: [746, 270, 432, 330], pointer: [1010, 560] },
    ],
  },
  {
    length: 13,
    beats: [
      { at: 0, shot: ALL, phone: [222, 80, 560, 560] },
      { at: 0.8, shot: [620, 110, 580, 440], phone: [760, 130, 424, 410], pointer: [1100, 300] },
      { at: 2.2, shot: [660, 150, 530, 390], phone: [760, 170, 424, 380], pointer: [970, 420] },
      { at: 2.7, shot: [212, 74, 976, 480], phone: [222, 124, 540, 430], pointer: [1010, 470] },
      { at: 4.6, shot: [212, 74, 976, 480], phone: [760, 130, 424, 330], pointer: [1060, 560] },
      { at: 6.2, shot: [212, 74, 976, 480], phone: [760, 130, 424, 330] },
      { at: 7.8, shot: [212, 72, 976, 618], phone: [216, 330, 560, 320] },
    ],
  },
  {
    length: 14.5,
    beats: [
      { at: 0, shot: ALL, phone: [222, 80, 560, 560] },
      { at: 0.8, shot: [212, 118, 600, 430], phone: [222, 124, 540, 440], pointer: [296, 452] },
      { at: 1.9, shot: [212, 118, 600, 460], phone: [222, 124, 540, 450], pointer: [546, 452] },
      { at: 3.6, shot: [212, 118, 600, 460], phone: [222, 124, 540, 450], pointer: [681, 452] },
      { at: 5.5, shot: [700, 118, 500, 420], phone: [764, 130, 416, 400], pointer: [1090, 440] },
      { at: 7.3, shot: [700, 118, 500, 420], phone: [764, 200, 416, 350], pointer: [972, 476] },
      { at: 8.4, shot: [700, 130, 500, 420], phone: [764, 200, 416, 350], pointer: [972, 476] },
      { at: 8.9, shot: [430, 190, 680, 430], phone: [550, 200, 440, 400], pointer: [1050, 640] },
    ],
  },
];
