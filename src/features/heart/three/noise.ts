import * as THREE from "three";

/**
 * Small tiling 3D noise volume. R holds the value, GBA hold the slope, so one
 * texture read gives the shader both tissue colour variation and relief.
 */
let cached: THREE.Data3DTexture | null = null;

export function getNoiseVolume(): THREE.Data3DTexture {
  if (cached) return cached;

  const size = 40;
  const cells = 8;
  let seed = 9176;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const lattice = Float32Array.from({ length: cells ** 3 }, random);
  const at = (x: number, y: number, z: number) =>
    lattice[(x % cells) * cells * cells + (y % cells) * cells + (z % cells)];
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;

  const field = new Float32Array(size ** 3);
  for (let x = 0; x < size; x += 1) {
    const u = (x / size) * cells;
    const xi = Math.floor(u);
    const fx = fade(u - xi);
    for (let y = 0; y < size; y += 1) {
      const v = (y / size) * cells;
      const yi = Math.floor(v);
      const fy = fade(v - yi);
      for (let z = 0; z < size; z += 1) {
        const w = (z / size) * cells;
        const zi = Math.floor(w);
        const fz = fade(w - zi);
        const near = mix(
          mix(at(xi, yi, zi), at(xi + 1, yi, zi), fx),
          mix(at(xi, yi + 1, zi), at(xi + 1, yi + 1, zi), fx),
          fy,
        );
        const far = mix(
          mix(at(xi, yi, zi + 1), at(xi + 1, yi, zi + 1), fx),
          mix(at(xi, yi + 1, zi + 1), at(xi + 1, yi + 1, zi + 1), fx),
          fy,
        );
        field[x * size * size + y * size + z] = mix(near, far, fz);
      }
    }
  }

  const read = (x: number, y: number, z: number) =>
    field[
      ((x + size) % size) * size * size +
        ((y + size) % size) * size +
        ((z + size) % size)
    ];
  const data = new Uint8Array(size ** 3 * 4);
  const slope = (value: number) =>
    Math.round(127.5 + 127.5 * Math.max(-1, Math.min(1, value * 2.4)));

  for (let x = 0; x < size; x += 1) {
    for (let y = 0; y < size; y += 1) {
      for (let z = 0; z < size; z += 1) {
        // texture memory order is x fastest, then y, then z
        const o = (z * size * size + y * size + x) * 4;
        data[o] = Math.round(read(x, y, z) * 255);
        data[o + 1] = slope(read(x + 1, y, z) - read(x - 1, y, z));
        data[o + 2] = slope(read(x, y + 1, z) - read(x, y - 1, z));
        data[o + 3] = slope(read(x, y, z + 1) - read(x, y, z - 1));
      }
    }
  }

  const texture = new THREE.Data3DTexture(data, size, size, size);
  texture.format = THREE.RGBAFormat;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.wrapR = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  cached = texture;
  return texture;
}
