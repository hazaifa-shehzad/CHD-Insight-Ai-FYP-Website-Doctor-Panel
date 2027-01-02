import * as THREE from "three";

import type { BloodKind, BloodRoute } from "./load-heart";

const CELL_COLOURS: Record<BloodKind, string> = {
  poor: "#3f78c4",
  rich: "#e0453f",
  mix: "#8d5bb0",
  shunt: "#e0453f",
};

/** A red cell: a disc with a dimple on both faces. */
function createCellGeometry(): THREE.BufferGeometry {
  const profile: THREE.Vector2[] = [];
  const steps = 9;
  for (let i = 0; i <= steps; i += 1) {
    const a = -Math.PI / 2 + (Math.PI * i) / steps;
    const x = Math.cos(a);
    const dimple = 0.2 + 0.24 * Math.min(1, x * 1.5);
    profile.push(new THREE.Vector2(Math.max(0.0001, x), Math.sin(a) * dimple));
  }
  return new THREE.LatheGeometry(profile, 14);
}

interface Cell {
  route: number;
  phase: number;
  side: number;
  lift: number;
  spin: number;
  size: number;
}

/** Blood cells moving along the routes of one heart. */
export class Blood {
  readonly mesh: THREE.InstancedMesh;

  private readonly routes: { points: Float32Array; route: BloodRoute }[];
  private readonly cells: Cell[] = [];
  private readonly dummy = new THREE.Object3D();
  private readonly tangent = new THREE.Vector3();
  private readonly sideways = new THREE.Vector3();
  private readonly upward = new THREE.Vector3();
  private readonly reference = new THREE.Vector3(0.31, 0.2, 0.93).normalize();

  constructor(routes: BloodRoute[]) {
    this.routes = routes.map((route) => ({
      route,
      points: new Float32Array(route.p.flat()),
    }));

    let seed = 77;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    routes.forEach((route, index) => {
      for (let i = 0; i < route.n; i += 1) {
        const angle = random() * Math.PI * 2;
        const reach = Math.sqrt(random());
        this.cells.push({
          route: index,
          phase: (i + random() * 0.8) / route.n,
          side: Math.cos(angle) * reach,
          lift: Math.sin(angle) * reach,
          spin: random() * 6.28,
          size: 0.036 * (0.85 + random() * 0.35),
        });
      }
    });

    this.mesh = new THREE.InstancedMesh(
      createCellGeometry(),
      new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0 }),
      this.cells.length,
    );
    this.mesh.frustumCulled = false;
    const colour = new THREE.Color();
    this.cells.forEach((cell, i) => {
      this.mesh.setColorAt(i, colour.set(CELL_COLOURS[routes[cell.route].k]));
    });
  }

  update(travel: number, scale: number) {
    const { dummy, tangent, sideways, upward } = this;
    for (let i = 0; i < this.cells.length; i += 1) {
      const cell = this.cells[i];
      const { points, route } = this.routes[cell.route];
      const last = points.length / 3 - 1;
      const u = (cell.phase + travel) % 1;
      const at = u * last;
      const k = Math.min(last - 1, Math.floor(at));
      const f = at - k;
      const a = k * 3;
      const b = a + 3;
      tangent
        .set(
          points[b] - points[a],
          points[b + 1] - points[a + 1],
          points[b + 2] - points[a + 2],
        )
        .normalize();
      sideways.crossVectors(tangent, this.reference).normalize();
      upward.crossVectors(sideways, tangent);
      const spread = route.r[0] + (route.r[1] - route.r[0]) * u;
      dummy.position.set(
        points[a] + (points[b] - points[a]) * f,
        points[a + 1] + (points[b + 1] - points[a + 1]) * f,
        points[a + 2] + (points[b + 2] - points[a + 2]) * f,
      );
      dummy.position.addScaledVector(sideways, cell.side * spread);
      dummy.position.addScaledVector(upward, cell.lift * spread);
      dummy.rotation.set(cell.spin + travel * 40, cell.spin * 2 + travel * 26, 0);
      // cells grow in and shrink out at the open ends instead of popping
      const ends = Math.min(1, Math.min(u, 1 - u) * 26);
      dummy.scale.setScalar(Math.max(0.0001, cell.size * ends * scale));
      dummy.updateMatrix();
      this.mesh.setMatrixAt(i, dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
  }
}
