import * as THREE from "three";

import {
  HEARTS,
  type CameraView,
  type HeartFile,
  type HeartMode,
  type Vec3,
} from "@/features/heart/data/conditions";

import { Blood } from "./blood";
import { loadHeart, type HeartAsset } from "./load-heart";
import {
  createGlassMaterial,
  createPartMaterial,
  createRevealUniforms,
  createSharedUniforms,
  createTissueMaterial,
  type RevealUniforms,
} from "./materials";

const FOV = 26;
const DEG = Math.PI / 180;
const BEAT_SECONDS = 1.04;
const SCAN_REACH = 4;

interface Heart {
  file: HeartFile;
  group: THREE.Group;
  solid: THREE.Object3D[];
  shell: THREE.Object3D[];
  reveal: RevealUniforms;
  opacity: { value: number };
  blood: Blood;
  dispose: () => void;
}

interface TrackedPoint {
  element: HTMLElement;
  text: HTMLElement | null;
  textWidth: number;
  side: "left" | "right";
  point: THREE.Vector3;
  radius: number;
  above: boolean;
}

export interface HeartEngineOptions {
  reducedMotion: boolean;
  onReady?: () => void;
  /** The model now on the canvas. Labels must wait for this. */
  onShown?: (file: HeartFile) => void;
  onError?: () => void;
}

const damp = (from: number, to: number, speed: number, dt: number) =>
  THREE.MathUtils.damp(from, to, speed, dt);
const bump = (t: number, start: number, end: number) => {
  if (t <= start || t >= end) return 0;
  return Math.sin(((t - start) / (end - start)) * Math.PI) ** 2;
};
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

/**
 * Draws the heart. Plain three.js on purpose: one object owns the renderer,
 * the loop and every GPU resource, so React only mounts and unmounts it.
 */
export class HeartEngine {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  private readonly shared = createSharedUniforms();
  private readonly tracked = new Map<string, TrackedPoint>();
  private readonly environment: THREE.Texture;
  private readonly options: HeartEngineOptions;

  private current: Heart | null = null;
  private leaving: Heart | null = null;
  private wanted: HeartFile | null = null;
  private scan = 1;

  private mode: HeartMode = "outside";
  private glass = 0;
  private cellScale = 0;

  private view: CameraView = HEARTS.normal.views.outside;
  private goal = { yaw: 0, pitch: 0, size: 2, target: new THREE.Vector3() };
  private pose = { yaw: 0, pitch: 0, size: 2, target: new THREE.Vector3() };
  private zoomFactor = 1;
  private spin = { yaw: 0, pitch: 0 };
  private dragging = false;
  private touchedAt = -10;
  private settled = false;

  private width = 1;
  /** Pixels on the left kept free for text. The heart centres in the rest. */
  private inset = 0;
  private height = 1;
  private ratio: number;
  private slowFrames = 0;
  private frame = 0;
  private running = false;
  private last = 0;
  private time = 0;
  private travel = 0;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, options: HeartEngineOptions) {
    this.options = options;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.environment = this.createStudio();
    this.scene.environment = this.environment;
    this.scene.environmentIntensity = 0.82;

    const key = new THREE.DirectionalLight(0xfff4ec, 1.7);
    key.position.set(-3.2, 4.6, 5);
    const rim = new THREE.DirectionalLight(0xcfeaf4, 1.5);
    rim.position.set(4, 1.5, -3.5);
    this.scene.add(key, rim);
    canvas.addEventListener("webglcontextlost", this.handleContextLost);
  }

  /** Soft boxes in an empty room, baked once. Nothing is downloaded. */
  private createStudio(): THREE.Texture {
    const room = new THREE.Scene();
    room.background = new THREE.Color(0.5, 0.53, 0.56);
    const meshes: THREE.Mesh[] = [];
    const box = (w: number, h: number, at: Vec3, light: number) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(light, light, light),
          side: THREE.DoubleSide,
        }),
      );
      mesh.position.set(...at);
      mesh.lookAt(0, 0, 0);
      room.add(mesh);
      meshes.push(mesh);
    };
    box(6, 3.4, [-4.5, 5.5, 4.5], 7);
    box(2.4, 6, [6.5, 1.5, 2.5], 3.4);
    box(8, 2.5, [0, -6, 2], 0.7);
    box(4, 4, [-6, -0.5, -4], 2.2);
    box(1, 4.5, [-1.6, 1.8, 7.5], 2.2);

    const generator = new THREE.PMREMGenerator(this.renderer);
    const texture = generator.fromScene(room, 0.035).texture;
    generator.dispose();
    meshes.forEach((mesh) => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    });
    return texture;
  }

  private build(file: HeartFile, asset: HeartAsset): Heart {
    const reveal = createRevealUniforms();
    const group = new THREE.Group();
    const tissue = createTissueMaterial(this.shared, reveal);
    const vessels = createPartMaterial(this.shared, reveal, "coronaries");
    const leaflets = createPartMaterial(this.shared, reveal, "valves");
    const { depth, glass, opacity } = createGlassMaterial(this.shared, reveal);

    const solid = [
      new THREE.Mesh(asset.heart, tissue),
      new THREE.Mesh(asset.coronaries, vessels),
      new THREE.Mesh(asset.valves, leaflets),
    ];
    const shellDepth = new THREE.Mesh(asset.heart, depth);
    const shellGlass = new THREE.Mesh(asset.heart, glass);
    shellDepth.renderOrder = 5;
    shellGlass.renderOrder = 6;
    const shell = [shellDepth, shellGlass];
    [...solid, ...shell].forEach((mesh) => {
      mesh.frustumCulled = false;
      group.add(mesh);
    });

    // fewer cells in an opened heart, so the defect itself stays in view
    const share = file.endsWith("-in") ? 0.55 : 1;
    const blood = new Blood(
      asset.routes.map((route) => ({
        ...route,
        n: Math.ceil(route.n * share),
      })),
    );
    group.add(blood.mesh);
    this.scene.add(group);

    return {
      file,
      group,
      solid,
      shell,
      reveal,
      opacity,
      blood,
      dispose: () => {
        this.scene.remove(group);
        [tissue, vessels, leaflets, depth, glass].forEach((m) => m.dispose());
        blood.dispose();
      },
    };
  }

  /** Loads a model and scans it in, starting from `focus`. */
  async setHeart(file: HeartFile, focus: Vec3) {
    if (this.wanted === file) return;
    this.wanted = file;
    try {
      const asset = await loadHeart(file);
      if (this.disposed || this.wanted !== file) return;

      // finish any scan still running before starting the next one
      this.leaving?.dispose();
      this.leaving = this.current;
      this.current = this.build(file, asset);
      const first = this.leaving === null;
      this.scan = first || this.options.reducedMotion ? 1 : 0;
      this.current.reveal.uReveal.value.set(...focus, 0);
      this.current.reveal.uRevealSign.value = 1;
      if (this.leaving) {
        this.leaving.reveal.uReveal.value.set(...focus, 0);
        this.leaving.reveal.uRevealSign.value = -1;
      }
      this.options.onShown?.(file);
      if (first) this.options.onReady?.();
      this.renderOnce();
    } catch {
      if (this.disposed || this.wanted !== file) return;
      this.wanted = this.current?.file ?? null;
      this.options.onError?.();
    }
  }

  setMode(mode: HeartMode) {
    this.mode = mode;
    // the first heart opens in its mode, only later changes are animated
    if (!this.current) this.glass = mode === "flow" ? 1 : 0;
    this.renderOnce();
  }

  setView(view: CameraView, instant = false) {
    this.view = view;
    this.zoomFactor = 1;
    this.spin.yaw = 0;
    this.spin.pitch = 0;
    // take the short way round
    const turn = Math.round((this.pose.yaw - view.yaw) / 360) * 360;
    this.goal.yaw = view.yaw + turn;
    this.goal.pitch = view.pitch;
    this.goal.size = view.size;
    this.goal.target.set(...view.target);
    if (instant || !this.settled || this.options.reducedMotion) {
      this.pose.yaw = this.goal.yaw;
      this.pose.pitch = this.goal.pitch;
      this.pose.size = this.goal.size;
      this.pose.target.copy(this.goal.target);
      this.settled = true;
    }
    this.renderOnce();
  }

  resetView() {
    this.setView(this.view);
  }

  zoom(step: number) {
    this.zoomFactor = THREE.MathUtils.clamp(this.zoomFactor * step, 0.5, 1.5);
    this.goal.size = this.view.size * this.zoomFactor;
    this.renderOnce();
  }

  turn(yaw: number, pitch: number) {
    this.goal.yaw += yaw;
    this.goal.pitch = THREE.MathUtils.clamp(this.goal.pitch + pitch, -70, 78);
    this.touchedAt = this.time;
    this.renderOnce();
  }

  dragStart() {
    this.dragging = true;
    this.spin.yaw = 0;
    this.spin.pitch = 0;
  }

  drag(dx: number, dy: number) {
    const yaw = -dx * 0.38;
    const pitch = dy * 0.3;
    this.spin.yaw = yaw * 0.7 + this.spin.yaw * 0.3;
    this.spin.pitch = pitch * 0.7 + this.spin.pitch * 0.3;
    this.turn(yaw, pitch);
  }

  dragEnd() {
    this.dragging = false;
    this.touchedAt = this.time;
    // hand the speed of the drag over to the heart so it coasts to a stop
    this.goal.yaw += this.spin.yaw * 7;
    this.goal.pitch = THREE.MathUtils.clamp(
      this.goal.pitch + this.spin.pitch * 5,
      -70,
      78,
    );
  }

  track(
    key: string,
    element: HTMLElement,
    point: Vec3,
    side: "left" | "right",
    radius = 0,
    above = false,
  ) {
    const text = element.querySelector<HTMLElement>("[data-label-text]");
    this.tracked.set(key, {
      element,
      text,
      textWidth: text?.offsetWidth ?? 0,
      side,
      point: new THREE.Vector3(...point),
      radius,
      above,
    });
    this.renderOnce();
  }

  untrack(key: string) {
    this.tracked.delete(key);
  }

  resize(width: number, height: number, inset = this.inset) {
    this.inset = inset;
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.setViewOffset(
      this.width,
      this.height,
      -this.inset / 2,
      0,
      this.width,
      this.height,
    );
    this.renderOnce();
  }

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  /** Lets still scenes (reduced motion) respond without a running loop. */
  private renderOnce() {
    if (!this.running && !this.disposed) this.step(0);
  }

  private readonly loop = (now: number) => {
    if (!this.running) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.watchSpeed(dt);
    this.step(dt);
    this.frame = requestAnimationFrame(this.loop);
  };

  /** Drops the pixel ratio a step when a device cannot keep up. */
  private watchSpeed(dt: number) {
    this.slowFrames = dt > 0.03 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 0.5);
    if (this.slowFrames > 40 && this.ratio > 1) {
      this.ratio = Math.max(1, this.ratio - 0.4);
      this.slowFrames = 0;
      this.resize(this.width, this.height);
    }
  }

  private step(dt: number) {
    const still = this.options.reducedMotion;
    const snap = dt === 0 && still;
    this.time += dt;

    // heartbeat: the atria squeeze first, then the ventricles
    const beat = (this.time % BEAT_SECONDS) / BEAT_SECONDS;
    const ventricles = still ? 0 : bump(beat, 0.16, 0.58);
    const atria = still ? 0 : bump(beat, 0, 0.24);
    this.shared.uBeat.value.set(ventricles, atria);
    this.travel += dt * (0.03 + ventricles * 0.085);

    // the glass fades in over the solid heart
    const glassGoal = this.mode === "flow" ? 1 : 0;
    this.glass = snap ? glassGoal : damp(this.glass, glassGoal, 5, dt);
    const cellGoal = { outside: 0, inside: 0.66, flow: 1 }[this.mode];
    this.cellScale = snap ? cellGoal : damp(this.cellScale, cellGoal, 4, dt);

    if (this.scan < 1) this.scan = Math.min(1, this.scan + dt / 1.25);
    const reach = this.scan >= 1 ? 99 : easeInOut(this.scan) * SCAN_REACH;
    if (this.scan >= 1 && this.leaving) {
      this.leaving.dispose();
      this.leaving = null;
    }
    [this.current, this.leaving].forEach((heart) => {
      if (!heart) return;
      heart.reveal.uReveal.value.w = reach;
      heart.reveal.uSolid.value = 1 - this.glass;
      heart.opacity.value = this.glass;
      heart.solid.forEach((o) => (o.visible = this.glass < 0.985));
      heart.shell.forEach((o) => (o.visible = this.glass > 0.015));
      const active = heart === this.current;
      heart.blood.mesh.visible = active && this.cellScale > 0.02;
      if (heart.blood.mesh.visible) {
        heart.blood.update(
          this.travel,
          this.cellScale * Math.min(1, this.scan * 1.4),
        );
      }
    });

    // camera
    const idle = !still && !this.dragging && this.time - this.touchedAt > 2.5;
    const sway = idle ? Math.sin(this.time * 0.32) * (this.view.sway ?? 5) : 0;
    const speed = this.dragging ? 16 : 3.6;
    const pose = this.pose;
    if (snap) {
      pose.yaw = this.goal.yaw;
      pose.pitch = this.goal.pitch;
      pose.size = this.goal.size;
      pose.target.copy(this.goal.target);
    } else {
      pose.yaw = damp(pose.yaw, this.goal.yaw + sway, speed, dt);
      pose.pitch = damp(pose.pitch, this.goal.pitch, speed, dt);
      pose.size = damp(pose.size, this.goal.size, 3.6, dt);
      pose.target.x = damp(pose.target.x, this.goal.target.x, 3.6, dt);
      pose.target.y = damp(pose.target.y, this.goal.target.y, 3.6, dt);
      pose.target.z = damp(pose.target.z, this.goal.target.z, 3.6, dt);
    }
    // step back when the frame is narrow, and sooner when text sits beside it
    const open = (this.width - this.inset) / this.height;
    const fit = Math.max(1, (this.inset > 0 ? 1.1 : 0.86) / open);
    const distance = (pose.size * fit) / Math.tan((FOV / 2) * DEG);
    this.camera.position
      .setFromSphericalCoords(distance, (90 - pose.pitch) * DEG, pose.yaw * DEG)
      .add(pose.target);
    this.camera.lookAt(pose.target);
    this.camera.updateMatrixWorld();

    this.renderer.render(this.scene, this.camera);
    this.placeLabels(distance);
  }

  private readonly projected = new THREE.Vector3();

  private placeLabels(distance: number) {
    const pixels = this.height / 2 / (distance * Math.tan((FOV / 2) * DEG));
    this.tracked.forEach((label) => {
      const { element, text, textWidth, point, radius, side, above } = label;
      this.projected.copy(point).project(this.camera);
      const x = (this.projected.x * 0.5 + 0.5) * this.width;
      const y = (-this.projected.y * 0.5 + 0.5) * this.height;
      const ring = radius * pixels;
      element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (radius) element.style.setProperty("--ring", `${ring.toFixed(1)}px`);
      if (!text) return;

      // keep the words inside the frame: slide them in, under or over the ring
      const gap = (radius ? ring : 9) + 9;
      const room =
        side === "left" ? x - gap - this.inset - 8 : this.width - x - gap - 8;
      const over = Math.min(textWidth, Math.max(0, textWidth - room));
      const dx = side === "right" ? -over : over;
      const step = (radius ? ring : 9) + 22;
      const dy = over > gap * 0.4 ? (above ? -step : step) : 0;
      text.style.transform = over
        ? `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`
        : "";
    });
  }

  private readonly handleContextLost = (event: Event) => {
    event.preventDefault();
    this.stop();
    this.options.onError?.();
  };

  dispose() {
    this.disposed = true;
    this.stop();
    this.tracked.clear();
    this.renderer.domElement.removeEventListener(
      "webglcontextlost",
      this.handleContextLost,
    );
    this.current?.dispose();
    this.leaving?.dispose();
    this.environment.dispose();
    this.renderer.dispose();
  }
}
