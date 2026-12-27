import * as THREE from "three";
import type { Species } from "@/lib/pets";

/**
 * Per-frame state shared between the page and the 3D garden. It lives outside React
 * because it changes every frame and nothing needs to re-render for it.
 */
export const stage = {
  pointer: { x: 0, y: 0 },
  hop: new Set<Species>(),
  hearts: [] as THREE.Vector3[],
  throwBall: false,
};

const RADIUS = 40;
/** Height of the hill at a point. */
export const ground = (x: number, z: number) => Math.sqrt(RADIUS * RADIUS - x * x - z * z) - RADIUS;

export const SPHERE = new THREE.SphereGeometry(1, 32, 24);
export const HILL = new THREE.SphereGeometry(RADIUS, 96, 64);
export const LIMB = new THREE.CapsuleGeometry(0.5, 1, 8, 20);
export const LID = new THREE.TorusGeometry(1, 0.2, 8, 20, Math.PI);
export const CONE = new THREE.ConeGeometry(1, 1, 28);

const cache = new Map<string, THREE.Material>();
function once<T extends THREE.Material>(key: string, make: () => T) {
  let m = cache.get(key) as T | undefined;
  if (!m) cache.set(key, (m = make()));
  return m;
}

/** Plush-toy surface: sheen gives the soft bright edge of real fur without drawing any hairs. */
export const fur = (color: string) =>
  once(`fur${color}`, () =>
    new THREE.MeshPhysicalMaterial({
      color, roughness: 0.95, sheen: 1, sheenRoughness: 0.45,
      sheenColor: new THREE.Color(color).lerp(new THREE.Color("#fff"), 0.55),
    }));
export const matte = (color: string) =>
  once(`matte${color}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.9 }));
export const shiny = (color: string) =>
  once(`shiny${color}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.18 }));

export const damp = THREE.MathUtils.damp;
