"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Blob } from "./pets";
import { CONE, HILL, LIMB, SPHERE, fur, ground, matte, shiny, stage } from "./stage";

/** Repeatable scatter, so the garden looks the same on every visit. */
function scatter(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

type Placed = { p: THREE.Vector3; r?: THREE.Euler; s: THREE.Vector3; c: string };

function Many({ items, geometry }: { items: Placed[]; geometry: THREE.BufferGeometry }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = mesh.current!;
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.copy(it.p);
      o.rotation.copy(it.r ?? new THREE.Euler());
      o.scale.copy(it.s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, new THREE.Color(it.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, items.length]} receiveShadow>
      <meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  );
}

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function Plants() {
  const { grass, petals, hearts } = useMemo(() => {
    const rnd = scatter(77);
    const grass: Placed[] = [], petals: Placed[] = [], hearts: Placed[] = [];
    for (let i = 0; i < 1100; i++) {
      const x = (rnd() - 0.5) * 24, z = rnd() * 13 - 8, h = 0.09 + rnd() * 0.15;
      grass.push({
        p: v(x, ground(x, z) + h * 0.4, z), r: new THREE.Euler((rnd() - 0.5) * 0.6, 0, (rnd() - 0.5) * 0.8),
        s: v(0.04, h, 0.04), c: ["#7fc26e", "#9ad788", "#78bb68"][i % 3],
      });
    }
    const colors = ["#ffffff", "#f7b9c8", "#ffd873", "#ffb48c", "#ffffff"];
    for (let i = 0; i < 64; i++) {
      const x = (rnd() - 0.5) * 21, z = rnd() * 11 - 6.5;
      const y = ground(x, z) + 0.2 + rnd() * 0.12, size = 0.065 + rnd() * 0.035;
      hearts.push({ p: v(x, y, z), s: v(size * 0.8, size * 0.6, size * 0.8), c: i % 5 === 2 ? "#e98a3f" : "#ffc93f" });
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        petals.push({ p: v(x + Math.cos(a) * size * 1.25, y, z + Math.sin(a) * size * 1.25), s: v(size, size * 0.4, size), c: colors[i % 5] });
      }
    }
    return { grass, petals, hearts };
  }, []);
  return (
    <>
      <Many items={grass} geometry={CONE} />
      <Many items={petals} geometry={SPHERE} />
      <Many items={hearts} geometry={SPHERE} />
    </>
  );
}

export function Hills() {
  return (
    <>
      <mesh geometry={HILL} position-y={-40} receiveShadow material={matte("#8ccb7a")} />
      <mesh geometry={HILL} position={[-19, -39.6, -17]} material={matte("#a3d794")} />
      <mesh geometry={HILL} position={[21, -39, -21]} material={matte("#b4e0a8")} />
      <mesh geometry={HILL} position={[2, -39.4, -30]} material={matte("#c5e9c4")} />
    </>
  );
}

export function Tree({ at, size = 1, color = "#5fae5f" }: { at: [number, number]; size?: number; color?: string }) {
  const leaf = fur(color);
  return (
    <group position={[at[0], ground(...at), at[1]]} scale={size}>
      <mesh geometry={LIMB} scale={[0.34, 1.1, 0.34]} position-y={0.9} material={matte("#a87850")} castShadow />
      <Blob scale={[1.15, 1.05, 1.1]} position={[0, 2.6, 0]} material={leaf} />
      <Blob scale={0.75} position={[-0.8, 2.15, 0.2]} material={leaf} />
      <Blob scale={0.7} position={[0.8, 2.2, 0.15]} material={leaf} />
      <Blob scale={0.65} position={[0.1, 3.3, 0]} material={leaf} />
    </group>
  );
}

/** The shop itself, up on the far hill. */
export function Cottage({ at, size = 1 }: { at: [number, number, number]; size?: number }) {
  return (
    <group position={at} scale={size} rotation-y={-0.35}>
      <mesh position-y={0.8} material={matte("#fff4e8")} castShadow>
        <boxGeometry args={[2.6, 1.6, 1.8]} />
      </mesh>
      <mesh position={[0, 2.1, 0]} rotation-y={Math.PI / 4} scale={[1.05, 1, 0.8]} material={matte("#0f8179")} castShadow>
        <coneGeometry args={[2.1, 1.3, 4]} />
      </mesh>
      <mesh position={[0, 0.55, 0.92]} material={matte("#ff9e6d")}>
        <boxGeometry args={[0.55, 1.1, 0.06]} />
      </mesh>
      {[-0.85, 0.85].map((x) => (
        <mesh key={x} position={[x, 0.95, 0.92]} material={shiny("#aee0ef")}>
          <boxGeometry args={[0.5, 0.5, 0.06]} />
        </mesh>
      ))}
      <mesh position={[0.75, 2.5, -0.1]} material={matte("#f7b9c8")}>
        <boxGeometry args={[0.32, 0.9, 0.32]} />
      </mesh>
    </group>
  );
}

export function Clouds({ napping }: { napping: boolean }) {
  const group = useRef<THREE.Group>(null);
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#dff2f7", emissiveIntensity: 0.55, roughness: 1 }), []);
  useFrame((_, dt) => {
    if (napping) return;
    group.current?.children.forEach((c, i) => {
      c.position.x += dt * (0.12 + i * 0.03);
      if (c.position.x > 19) c.position.x = -19;
    });
  });
  return (
    <group ref={group}>
      {([[-13, 8.6, -16, 1.1], [12, 9.6, -18, 1.35], [3, 11.5, -21, 0.9]] as const).map(([x, y, z, s]) => (
        <group key={x} position={[x, y, z]} scale={s}>
          <mesh geometry={SPHERE} scale={[1.4, 0.75, 0.7]} material={white} />
          <mesh geometry={SPHERE} scale={[0.95, 0.65, 0.6]} position={[-1.2, -0.12, 0]} material={white} />
          <mesh geometry={SPHERE} scale={[1, 0.6, 0.6]} position={[1.25, -0.15, 0]} material={white} />
          <mesh geometry={SPHERE} scale={[0.8, 0.75, 0.6]} position={[0.35, 0.45, 0]} material={white} />
        </group>
      ))}
    </group>
  );
}

const BUBBLES = 46;

/** A wooden wash tub that never runs out of bubbles. */
export function BathTub({ at, size = 1, napping }: { at: [number, number]; size?: number; napping: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(() => {
    const rnd = scatter(31);
    return Array.from({ length: BUBBLES }, () => ({ x: rnd() - 0.5, z: rnd() - 0.5, offset: rnd(), speed: 0.09 + rnd() * 0.09, size: 0.05 + rnd() * 0.13 }));
  }, []);
  const helper = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    if (!mesh.current || (napping && clock.elapsedTime > 1)) return;
    seeds.forEach((b, i) => {
      const p = (clock.elapsedTime * b.speed + b.offset) % 1;
      const sway = Math.sin(p * 9 + b.offset * 20) * 0.3;
      helper.position.set(b.x * (0.9 + p * 2.6) + sway * p, 0.85 + p * 5.2, b.z * (0.8 + p));
      helper.scale.setScalar(b.size * Math.min(p * 8, 1) * (p > 0.96 ? 0 : 1));
      helper.updateMatrix();
      mesh.current!.setMatrixAt(i, helper.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={[at[0], ground(...at), at[1]]} scale={size}>
      <mesh position-y={0.42} material={matte("#c99566")} castShadow receiveShadow>
        <cylinderGeometry args={[0.95, 0.78, 0.84, 36]} />
      </mesh>
      {[0.2, 0.64].map((y) => (
        <mesh key={y} position-y={y} rotation-x={Math.PI / 2} material={shiny("#0f6b66")}>
          <torusGeometry args={[0.84 + y * 0.13, 0.035, 10, 48]} />
        </mesh>
      ))}
      {([[0, 0, 0.42], [-0.45, 0.1, 0.34], [0.45, 0.05, 0.36], [0.1, 0.42, 0.33], [-0.2, -0.4, 0.36], [0.3, -0.4, 0.3], [-0.5, -0.35, 0.28], [0.62, 0.35, 0.24], [-0.4, 0.5, 0.28]] as const).map(([x, z, r]) => (
        <Blob key={`${x}${z}`} scale={r} position={[x, 0.84, z]} material={matte("#f7fdff")} />
      ))}
      <instancedMesh ref={mesh} args={[SPHERE, undefined, BUBBLES]} frustumCulled={false}>
        <meshPhysicalMaterial color="#e6f8ff" transparent opacity={0.42} roughness={0.05} iridescence={1} iridescenceIOR={1.4} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}

function wingShape() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.05, 0.28, 0.34, 0.3, 0.3, 0.08);
  s.bezierCurveTo(0.36, -0.02, 0.24, -0.2, 0.1, -0.16);
  s.bezierCurveTo(0.03, -0.14, 0, -0.06, 0, 0);
  return new THREE.ShapeGeometry(s, 8);
}

export function Butterfly({ color, phase, center }: { color: string; phase: number; center: [number, number, number] }) {
  const body = useRef<THREE.Group>(null);
  const left = useRef<THREE.Mesh>(null);
  const right = useRef<THREE.Mesh>(null);
  const shape = useMemo(() => wingShape(), []);
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.7 }), [color]);
  useFrame(({ clock }) => {
    if (!body.current || !left.current || !right.current) return;
    const t = clock.elapsedTime * 0.45 + phase;
    body.current.position.set(center[0] + Math.sin(t) * 2, center[1] + Math.sin(t * 2.3) * 0.45, center[2] + Math.cos(t * 1.3) * 0.9);
    body.current.rotation.set(-0.7, Math.cos(t) * 0.9, 0);
    const flap = Math.sin(clock.elapsedTime * 13 + phase) * 0.85;
    right.current.rotation.y = -flap;
    left.current.rotation.y = Math.PI + flap;
  });
  return (
    <group ref={body} scale={0.8}>
      <mesh geometry={LIMB} scale={[0.04, 0.13, 0.04]} material={matte("#17383b")} />
      <mesh ref={right} geometry={shape} material={paint} />
      <mesh ref={left} geometry={shape} material={paint} />
    </group>
  );
}

const HEARTS = 18;

/** Little hearts that float up from a pet you've said hello to. */
export function Hearts() {
  const pool = useRef<THREE.Group>(null);
  const live = useRef(Array.from({ length: HEARTS }, () => ({ age: 9, x: 0 })));
  const next = useRef(0);
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.5);
    s.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.3);
    s.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5);
    return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4 });
  }, []);
  useFrame((_, delta) => {
    if (!pool.current) return;
    for (const from of stage.hearts.splice(0)) {
      for (let k = 0; k < 4; k++) {
        const i = next.current++ % HEARTS;
        pool.current.children[i].position.set(from.x + (k - 1.5) * 0.35, from.y + 0.9 + (k % 2) * 0.3, from.z + 0.4);
        live.current[i] = { age: -k * 0.07, x: (k - 1.5) * 0.35 };
      }
    }
    pool.current.children.forEach((heart, i) => {
      const h = live.current[i];
      h.age += Math.min(delta, 0.05);
      heart.visible = h.age > 0 && h.age < 1.3;
      if (!heart.visible) return;
      heart.position.y += delta * 1.1;
      heart.position.x += delta * h.x;
      heart.rotation.y = Math.sin(h.age * 6) * 0.6;
      heart.scale.setScalar(0.24 * Math.min(h.age * 7, 1) * Math.min((1.3 - h.age) * 4, 1));
    });
  });
  return (
    <group ref={pool}>
      {Array.from({ length: HEARTS }, (_, i) => (
        <mesh key={i} geometry={shape} material={shiny("#f0607a")} visible={false} />
      ))}
    </group>
  );
}
