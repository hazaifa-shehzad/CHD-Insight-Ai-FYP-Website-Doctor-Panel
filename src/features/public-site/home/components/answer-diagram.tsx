"use client";

import Image from "next/image";
import type { CSSProperties, PointerEvent } from "react";

import { homeContent } from "@/features/home/content";

import { NetworkModel } from "@/features/home/components/network-model";

import styles from "./answer-diagram.module.css";

const SCANS = ["rvot", "lvot", "four-chamber"];
const LINES = ["72%", "100%", "56%", "84%"];

/** Where a piece stands: x and y on the tall board, then on the wide one. */
const place = (x: number, y: number, wx: number, wy: number) =>
  ({ "--x": x, "--y": y, "--wx": wx, "--wy": wy }) as CSSProperties;

const BOARDS = [
  {
    name: "tall",
    viewBox: "0 0 360 520",
    into: [
      "M92 184C92 200 151 186 151 203",
      "M268 184C268 200 209 186 209 203",
    ],
    out: ["M151 341C151 357 92 350 92 366", "M209 341C209 357 268 350 268 366"],
  },
  {
    name: "wide",
    viewBox: "0 0 760 430",
    into: [
      "M190 96C240 96 232 158 282 158",
      "M190 306C240 306 232 242 282 242",
    ],
    out: [
      "M478 158C496 158 485 104 503 104",
      "M478 242C496 242 485 304 503 304",
    ],
  },
];

/** Two kinds of evidence go in, and one of two answers comes out. */
export function AnswerDiagram() {
  const { inputs, model, answers, note } = homeContent.scope;

  // the scene leans a little towards the mouse, which shows its depth
  const lean = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty("--tilt-y", (x * 14).toFixed(2));
    event.currentTarget.style.setProperty("--tilt-x", (y * -8).toFixed(2));
  };
  const rest = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty("--tilt-y", "0");
    event.currentTarget.style.setProperty("--tilt-x", "0");
  };

  return (
    <figure>
      <div className={styles.container}>
        <div
          className={styles.scene}
          onPointerMove={lean}
          onPointerLeave={rest}
        >
          <div className={styles.stage}>
            {BOARDS.map((board) => (
              <svg
                key={board.name}
                aria-hidden="true"
                viewBox={board.viewBox}
                data-board={board.name}
                className={styles.lines}
              >
                {[...board.into, ...board.out].map((d, index) => (
                  <g key={d}>
                    <path d={d} className={styles.tube} />
                    <path d={d} className={styles.shine} />
                    <path
                      d={d}
                      pathLength={100}
                      className={styles.pulse}
                      data-out={index > 1 ? "" : undefined}
                    />
                  </g>
                ))}
              </svg>
            ))}

            <ul>
              <li
                className={`${styles.item} ${styles.input}`}
                style={place(92, 72, 132, 88)}
              >
                {SCANS.map((scan) => (
                  <span key={scan} className={styles.plate}>
                    <Image
                      src={`/demo/views/${scan}.webp`}
                      alt=""
                      fill
                      sizes="200px"
                      className="object-cover"
                    />
                  </span>
                ))}
                <span className={styles.inputLabel}>{inputs.scan}</span>
              </li>
              <li
                className={`${styles.item} ${styles.input}`}
                style={place(268, 72, 132, 306)}
              >
                {SCANS.map((sheet) => (
                  <span
                    key={sheet}
                    className={`${styles.plate} ${styles.sheet}`}
                  >
                    {LINES.map((width) => (
                      <i key={width} style={{ width }} />
                    ))}
                  </span>
                ))}
                <span className={styles.inputLabel}>{inputs.record}</span>
              </li>
            </ul>

            <div
              className={`${styles.item} ${styles.model}`}
              style={place(180, 272, 380, 200)}
            >
              <NetworkModel className={styles.network} />
              <span className={styles.modelLabel}>{model}</span>
            </div>
            <ul>
              {answers.map((answer, index) => (
                <li
                  key={answer.name}
                  className={`${styles.item} ${styles.answer}`}
                  style={
                    index === 0
                      ? place(92, 440, 618, 104)
                      : place(268, 440, 618, 304)
                  }
                >
                  <span aria-hidden="true" className={styles.floor} />
                  <span aria-hidden="true" className={styles.side} />
                  <span aria-hidden="true" className={styles.side} />
                  <span aria-hidden="true" className={styles.top} />
                  <div className={styles.front}>
                    <strong>{answer.name}</strong>
                    <span>{answer.meaning}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-sm leading-6 text-white/90 short:mt-1">
        {note}
      </figcaption>
    </figure>
  );
}
