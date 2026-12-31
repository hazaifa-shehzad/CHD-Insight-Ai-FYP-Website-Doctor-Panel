import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import type { HeartFile } from "@/features/heart/data/conditions";

export type BloodKind = "poor" | "rich" | "mix" | "shunt";

export interface BloodRoute {
  /** 64 evenly spaced points along the route. */
  p: [number, number, number][];
  k: BloodKind;
  /** Number of cells on this route. */
  n: number;
  /** Spread around the centre line at the start and the end. */
  r: [number, number];
}

export interface HeartAsset {
  heart: THREE.BufferGeometry;
  coronaries: THREE.BufferGeometry;
  valves: THREE.BufferGeometry;
  routes: BloodRoute[];
}

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

const cache = new Map<HeartFile, Promise<HeartAsset>>();

/** Files store positions as packed integers. Unpack them into model space. */
function unpack(mesh: THREE.Mesh): THREE.BufferGeometry {
  const source = mesh.geometry;
  mesh.updateWorldMatrix(true, false);
  const packed = source.getAttribute("position");
  const positions = new Float32Array(packed.count * 3);
  const point = new THREE.Vector3();
  for (let i = 0; i < packed.count; i += 1) {
    point.fromBufferAttribute(packed, i).applyMatrix4(mesh.matrixWorld);
    point.toArray(positions, i * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", source.getAttribute("normal"));
  geometry.setAttribute("color", source.getAttribute("color"));
  const tissue = source.getAttribute("_tissue");
  if (tissue) geometry.setAttribute("tissue", tissue);
  geometry.setIndex(source.getIndex());
  geometry.computeBoundingSphere();
  return geometry;
}

export function loadHeart(file: HeartFile): Promise<HeartAsset> {
  const known = cache.get(file);
  if (known) return known;

  const request = Promise.all([
    loader.loadAsync(`/heart/${file}.glb`),
    fetch(`/heart/${file}.json`).then((response) => {
      if (!response.ok) throw new Error(`Heart routes for ${file} did not load.`);
      return response.json() as Promise<{ flows: BloodRoute[] }>;
    }),
  ]).then(([gltf, meta]) => {
    const part = (name: string) => {
      const found = gltf.scene.getObjectByName(name);
      if (!(found instanceof THREE.Mesh)) {
        throw new Error(`Heart file ${file} has no ${name}.`);
      }
      return unpack(found);
    };
    return {
      heart: part("heart"),
      coronaries: part("coronaries"),
      valves: part("valves"),
      routes: meta.flows,
    };
  });

  // a failed download must be allowed to try again
  request.catch(() => cache.delete(file));
  cache.set(file, request);
  return request;
}
