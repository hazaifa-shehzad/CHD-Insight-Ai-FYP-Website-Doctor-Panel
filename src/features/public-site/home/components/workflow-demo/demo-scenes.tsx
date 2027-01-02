"use client";

import { motion } from "motion/react";
import Image from "next/image";

import { box, EASE, Field, Pop, Tick, u } from "./demo-parts";
import styles from "./workflow-demo.module.css";

/** `beat` counts up while a step plays. A scene only reads it. */
export interface SceneProps {
  beat: number;
}

const SCAN = "/demo/views/four-chamber.webp";

export function CreateCaseScene({ beat }: SceneProps) {
  return (
    <>
      <p className={`absolute ${styles.title}`} style={box(232, 84, 500)}>
        Create a new case
      </p>
      <div className={styles.panel} style={box(232, 134, 620, 420)}>
        <p
          className="absolute rounded-[0.5em]"
          style={{
            ...box(22, 20, 576),
            background: "#e3f0f4",
            padding: `${u(10)} ${u(14)}`,
          }}
        >
          No patient names. The case reference is made for you.
        </p>
        <Field
          label="Study date"
          value="29 December 2026"
          on={beat >= 2}
          focus={beat === 2}
          style={box(22, 80, 276)}
        />
        <Field
          label="Priority"
          value="Routine"
          on={beat >= 3}
          focus={beat === 3}
          style={box(322, 80, 276)}
        />
        <Field
          label="Facility"
          value="Clinical Research Unit"
          on={beat >= 4}
          focus={beat === 4}
          style={box(22, 170, 576)}
        />
        <div
          className={styles.button}
          data-press={beat === 5 ? "" : undefined}
          style={{ left: u(22), top: u(280) }}
        >
          Create case
        </div>
        <Pop
          show={beat >= 6}
          className="absolute flex items-center rounded-[0.6em]"
          style={{
            ...box(190, 268, 408, 70),
            background: "#04182f",
            color: "#fff",
            gap: u(14),
            padding: `0 ${u(18)}`,
          }}
        >
          <span style={{ color: "#7edbe9", fontSize: u(24) }}>
            <Tick />
          </span>
          <span>
            <span
              className="block"
              style={{ color: "#abc4d5", fontSize: u(13.5) }}
            >
              Anonymized case created
            </span>
            <strong style={{ fontSize: u(21) }}>CHD-2026-1049</strong>
          </span>
        </Pop>
      </div>
    </>
  );
}

const CLINICAL = [
  { label: "Maternal age", value: "29", unit: "years", at: 4 },
  { label: "Gestational age", value: "22", unit: "weeks", at: 5 },
  { label: "Week of imaging", value: "22", unit: "weeks", at: 6 },
] as const;

export function InputsScene({ beat }: SceneProps) {
  const dropped = beat >= 3;
  return (
    <>
      <p className={`absolute ${styles.title}`} style={box(232, 84, 600)}>
        Add image and clinical inputs
      </p>
      <div className={styles.panel} style={box(232, 134, 500, 540)}>
        <p
          className={`absolute ${styles.panelTitle}`}
          style={box(22, 18, 300)}
        >
          Ultrasound image
        </p>
        <div className={styles.drop} style={box(22, 56, 456, 336)}>
          Drop an ultrasound image here
          <small>Four standard heart views are supported</small>
        </div>
        <Pop show={dropped} className={styles.echo} style={box(22, 56, 456, 336)}>
          <Image src={SCAN} alt="" width={960} height={698} />
        </Pop>
        <div
          className={`absolute ${styles.bar}`}
          style={{ ...box(22, 412, 456), opacity: dropped ? 1 : 0 }}
        >
          <motion.div
            initial={false}
            animate={{ scaleX: dropped ? 1 : 0 }}
            transition={{ duration: dropped ? 1.1 : 0, ease: "easeInOut" }}
          />
        </div>
        <Pop
          show={dropped}
          delay={0.9}
          className="absolute flex justify-between"
          style={box(22, 440, 456)}
        >
          <strong className="font-semibold">Four-chamber view</strong>
          <span className={styles.ok}>
            <Tick /> Checked
          </span>
        </Pop>
      </div>
      <div className={styles.panel} style={box(756, 134, 412, 540)}>
        <p
          className={`absolute ${styles.panelTitle}`}
          style={box(22, 18, 300)}
        >
          Clinical inputs
        </p>
        {CLINICAL.map((field, index) => (
          <Field
            key={field.label}
            label={field.label}
            value={field.value}
            unit={field.unit}
            on={beat >= field.at}
            focus={beat === field.at}
            style={box(22, 60 + index * 92, 368)}
          />
        ))}
        <Pop show={beat >= 7} className="absolute" style={box(22, 350, 368)}>
          <span className={styles.ok} style={{ fontSize: u(17) }}>
            <Tick /> 3 of 3 required fields complete
          </span>
        </Pop>
      </div>
      {/* the picture being carried in: it leaves with the drop */}
      <motion.div
        className="absolute overflow-hidden rounded-[0.6em]"
        style={{ width: u(150), height: u(110), left: 0, top: 0, background: "#030c18" }}
        initial={false}
        animate={{
          x: u(beat >= 2 ? 385 : 930),
          y: u(beat >= 2 ? 300 : 800),
          rotate: beat >= 2 ? 0 : 9,
          opacity: beat >= 1 && !dropped ? 1 : 0,
        }}
        transition={{
          x: { duration: 1.15, ease: EASE },
          y: { duration: 1.15, ease: [0.4, 0.12, 0.2, 1] },
          rotate: { duration: 1.15, ease: EASE },
          opacity: { duration: 0.25 },
        }}
      >
        <Image src={SCAN} alt="" width={300} height={218} />
      </motion.div>
    </>
  );
}

const STAGES = [
  { text: "Reading the ultrasound image", at: 3 },
  { text: "Reading the clinical inputs", at: 4 },
  { text: "Combining both", at: 5 },
] as const;

export function InferenceScene({ beat }: SceneProps) {
  const running = beat >= 3;
  const done = beat >= 6;
  return (
    <>
      <p className={`absolute ${styles.title}`} style={box(232, 84, 600)}>
        {done
          ? "Clinical decision-support result"
          : running
            ? "Analysis in progress"
            : "Ready for analysis"}
      </p>
      <div className={styles.echo} style={box(232, 134, 520, 392)}>
        <Image src={SCAN} alt="" width={960} height={698} />
        <motion.div
          className="absolute inset-y-0"
          style={{
            width: u(90),
            left: 0,
            background:
              "linear-gradient(90deg, transparent, rgb(126 219 233 / 0.42))",
            borderRight: `${u(2)} solid #a9eaf4`,
          }}
          initial={false}
          animate={
            running && !done
              ? { x: [u(-95), u(520), u(520), u(-95)], opacity: [1, 1, 0, 0] }
              : { x: u(-95), opacity: 0 }
          }
          transition={
            running && !done
              ? {
                  duration: 2.3,
                  times: [0, 0.86, 0.9, 1],
                  ease: "easeInOut",
                  repeat: Infinity,
                }
              : { duration: 0.2 }
          }
        />
      </div>
      <div className={styles.panel} style={box(776, 134, 392, 392)}>
        <p
          className={`absolute ${styles.panelTitle}`}
          style={box(22, 18, 340)}
        >
          CHD-2026-1049
        </p>
        <ul className="absolute" style={box(22, 62, 348)}>
          {STAGES.map((stage) => (
            <li
              key={stage.text}
              className="flex items-center transition-colors duration-500"
              style={{
                height: u(48),
                gap: u(12),
                fontSize: u(16.5),
                fontWeight: beat === stage.at ? 650 : 500,
                color: beat >= stage.at ? "#0a2240" : "#7590a2",
              }}
            >
              <span
                className="grid shrink-0 place-items-center rounded-full transition-colors duration-500"
                style={{
                  width: u(26),
                  height: u(26),
                  color: "#fff",
                  fontSize: u(14),
                  background:
                    beat > stage.at
                      ? "#02809c"
                      : beat === stage.at
                        ? "#58b6c9"
                        : "#d5e4ea",
                }}
              >
                {beat > stage.at ? <Tick /> : null}
              </span>
              {stage.text}
            </li>
          ))}
        </ul>
        <div className={`absolute ${styles.bar}`} style={box(22, 222, 348)}>
          <motion.div
            initial={false}
            animate={{ scaleX: running ? 1 : 0 }}
            transition={{ duration: running ? 4.6 : 0, ease: "easeInOut" }}
          />
        </div>
        <div
          className={styles.button}
          data-press={beat === 2 ? "" : undefined}
          style={{ ...box(22, 262, 348), opacity: running ? 0.45 : 1 }}
        >
          {done ? "Analysis complete" : running ? "Running" : "Run analysis"}
        </div>
      </div>
      <Pop
        show={done}
        className="absolute rounded-[0.8em]"
        style={{
          ...box(232, 400, 936, 176),
          background: "#04182f",
          color: "#fff",
          padding: `${u(26)} ${u(32)}`,
        }}
      >
        <strong
          className="block tracking-[-0.02em]"
          style={{ fontSize: u(38), lineHeight: 1.1 }}
        >
          CHD pattern detected
        </strong>
        <span
          className="block"
          style={{
            marginTop: u(10),
            color: "#cfe0ea",
            fontSize: u(17.5),
            maxWidth: u(640),
          }}
        >
          Example output. The answer is only ever CHD or Non-CHD, and a
          specialist decides what it means.
        </span>
      </Pop>
    </>
  );
}

const INFLUENCE = [
  { label: "Ultrasound image", share: 0.86 },
  { label: "Gestational age", share: 0.44 },
  { label: "Maternal age", share: 0.3 },
  { label: "Body mass index", share: 0.18 },
] as const;

export function ReviewScene({ beat }: SceneProps) {
  const open = beat >= 3 ? 0.86 : beat >= 2 ? 0.6 : 0.12;
  return (
    <>
      <p className={`absolute ${styles.title}`} style={box(232, 84, 600)}>
        Result review and report
      </p>
      <div className={styles.echo} style={box(232, 134, 520, 392)}>
        <Image src={SCAN} alt="" width={960} height={698} />
        <motion.div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 25% 26% at 49% 50%, rgb(255 214 74 / 0.72), rgb(240 104 44 / 0.5) 45%, rgb(214 40 57 / 0.24) 75%, transparent)",
            mixBlendMode: "screen",
          }}
          initial={false}
          animate={{ clipPath: `inset(0 ${(1 - open) * 100}% 0 0)` }}
          transition={{ duration: 1.05, ease: EASE }}
        />
        <motion.div
          className="absolute inset-y-0"
          style={{ left: 0, width: u(2.5), background: "#fff" }}
          initial={false}
          animate={{ x: u(520 * open) }}
          transition={{ duration: 1.05, ease: EASE }}
        >
          <span
            className="absolute grid place-items-center rounded-full"
            style={{
              left: u(-15),
              top: u(300),
              width: u(32),
              height: u(32),
              background: "#fff",
              color: "#04182f",
              fontSize: u(15),
              fontWeight: 700,
            }}
          >
            ↔
          </span>
        </motion.div>
      </div>
      <p
        className="absolute"
        style={{ ...box(232, 538, 520), color: "#3f566c" }}
      >
        Planned view with example values. Not in the portal yet.
      </p>
      <div className={styles.panel} style={box(776, 134, 392, 392)}>
        <p
          className={`absolute ${styles.panelTitle}`}
          style={box(22, 18, 340)}
        >
          Planned: influence of each input
        </p>
        {INFLUENCE.map((item, index) => (
          <div
            key={item.label}
            className="absolute"
            style={box(22, 60 + index * 56, 348)}
          >
            <span className={styles.label}>{item.label}</span>
            <div className={styles.bar} style={{ marginTop: u(6) }}>
              <motion.div
                initial={false}
                animate={{ scaleX: beat >= 4 ? item.share : 0 }}
                transition={{
                  duration: beat >= 4 ? 0.9 : 0,
                  delay: beat >= 4 ? index * 0.14 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            </div>
          </div>
        ))}
        <div
          className={styles.button}
          data-press={beat === 6 ? "" : undefined}
          style={box(22, 318, 348)}
        >
          Create report
        </div>
      </div>
      <Pop
        show={beat >= 7}
        className="absolute rounded-[0.7em]"
        style={{
          ...box(560, 210, 420, 380),
          background: "#fff",
          boxShadow: `0 ${u(18)} ${u(60)} rgb(4 24 47 / 0.35)`,
          padding: `${u(26)} ${u(30)}`,
        }}
      >
        <Image
          src="/brand/logo.webp"
          alt=""
          width={720}
          height={267}
          style={{ width: u(150), height: "auto" }}
        />
        <strong
          className="block tracking-[-0.02em]"
          style={{ marginTop: u(16), fontSize: u(25), lineHeight: 1.15 }}
        >
          Case report
        </strong>
        <span className="block" style={{ color: "#3f566c" }}>
          CHD-2026-1049
        </span>
        {["Inputs and model version", "Result with its limits", "Specialist review"].map(
          (line, index) => (
            <Pop
              key={line}
              show={beat >= 7}
              delay={0.45 + index * 0.35}
              className={styles.ok}
              style={{ display: "flex", marginTop: u(index ? 12 : 22), fontSize: u(17) }}
            >
              <Tick /> <span style={{ color: "#0a2240" }}>{line}</span>
            </Pop>
          ),
        )}
      </Pop>
    </>
  );
}
