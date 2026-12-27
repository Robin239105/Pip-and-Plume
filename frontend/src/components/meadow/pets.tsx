"use client";

import { useFrame, type ThreeElements, type ThreeEvent } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { Species } from "@/lib/pets";
import { CONE, LID, LIMB, SPHERE, damp, fur, ground, matte, shiny, stage } from "./stage";

type V3 = [number, number, number];
type PartProps = Omit<ThreeElements["mesh"], "scale"> & { scale: number | V3 };

export const Blob = (p: PartProps) => <mesh geometry={SPHERE} castShadow receiveShadow {...p} />;
const Limb = (p: PartProps) => <mesh geometry={LIMB} castShadow receiveShadow {...p} />;
const Cone = (p: PartProps) => <mesh geometry={CONE} castShadow receiveShadow {...p} />;

type Group = RefObject<THREE.Group | null>;
type Rig = { root: Group; head: Group; eyes: Group; hopping: RefObject<number> };

const HOP = 0.75;

/** Movement every pet shares: hop when greeted, breathe, blink, and look at the pointer. */
function useRig(species: Species, napping: boolean, { lag = 5, reach = 0.7, blink = 4 } = {}): Rig {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const hopping = useRef(9);

  useFrame(({ clock, camera }, delta) => {
    if (!root.current || !head.current || !eyes.current) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime + blink * 3;

    if (stage.hop.delete(species) && !napping) {
      hopping.current = 0;
      stage.hearts.push(head.current.getWorldPosition(new THREE.Vector3()));
    }
    hopping.current += dt;
    const p = Math.min(hopping.current / HOP, 1);
    const air = Math.sin(p * Math.PI);
    const squash = p < 1 ? Math.sin(p * Math.PI * 2) * 0.1 : 0;
    root.current.position.y = air * 0.85;
    const breath = Math.sin(t * 1.9) * 0.012;
    root.current.scale.set(1 - squash * 0.6, 1 + squash + breath, 1 - squash * 0.6);

    const here = head.current.parent!.getWorldPosition(new THREE.Vector3()).project(camera);
    const yaw = napping ? 0.12 : THREE.MathUtils.clamp((stage.pointer.x - here.x) * 0.8, -reach, reach);
    const pitch = napping ? 0.3 : THREE.MathUtils.clamp((here.y + 0.25 - stage.pointer.y) * 0.45, -0.32, 0.3);
    head.current.rotation.y = damp(head.current.rotation.y, yaw, lag, dt);
    head.current.rotation.x = damp(head.current.rotation.x, pitch, lag, dt);
    head.current.rotation.z = damp(head.current.rotation.z, napping ? 0.14 : Math.sin(t * 0.7) * 0.05, lag, dt);

    // Closed lids curve down for sleep and up for joy.
    const [open, lids] = eyes.current.children;
    lids.visible = napping || p < 1;
    open.visible = !lids.visible;
    open.scale.y = t % blink < 0.13 ? 0.1 : 1;
    lids.children.forEach((lid) => (lid.rotation.z = napping ? Math.PI : 0));
  });

  return { root, head, eyes, hopping };
}

function Pet({ species, at, turn = 0, size = 1, rig, children }: {
  species: Species; at: [number, number]; turn?: number; size?: number; rig: Rig; children: React.ReactNode;
}) {
  const greet = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    e.stopPropagation();
    stage.hop.add(species);
  };
  return (
    <group position={[at[0], ground(...at), at[1]]} rotation-y={turn} scale={size}>
      <group
        ref={rig.root}
        onClick={greet}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        {children}
      </group>
    </group>
  );
}

function Eyes({ gap, y, z, r = 0.085, rig }: { gap: number; y: number; z: number; r?: number; rig: Rig }) {
  return (
    <group ref={rig.eyes} position={[0, y, z]}>
      <group>
        {[-gap, gap].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <Blob scale={[r, r * 1.12, r * 0.7]} material={shiny("#14282b")} castShadow={false} />
            <Blob scale={r * 0.32} position={[r * 0.32, r * 0.42, r * 0.6]} material={matte("#ffffff")} castShadow={false} />
          </group>
        ))}
      </group>
      <group visible={false}>
        {[-gap, gap].map((x) => (
          <mesh key={x} geometry={LID} position={[x, 0, r * 0.55]} rotation-y={x * 0.9} scale={r * 1.15} material={shiny("#14282b")} />
        ))}
      </group>
    </group>
  );
}

const Cheeks = ({ gap, y, z }: { gap: number; y: number; z: number }) =>
  [-1, 1].map((s) => (
    <Blob key={s} scale={[0.1, 0.065, 0.035]} position={[s * gap, y, z]} rotation={[0, s * 0.6, 0]}
      material={matte("#f59fb1")} castShadow={false} />
  ));

export type PetProps = { at: [number, number]; turn?: number; size?: number; napping: boolean };

export function Dog({ napping, ...place }: PetProps) {
  const rig = useRig("dog", napping, { lag: 9, reach: 0.8, blink: 3.7 });
  const tail = useRef<THREE.Group>(null);
  const run = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Mesh>(null);
  const fetch = useRef(99);
  const coat = fur("#e9a04f"), white = fur("#fff6ea"), dark = fur("#a8622f");

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    if (!tail.current || !run.current || !ball.current) return;
    const excited = rig.hopping.current < 1.6 || fetch.current < 3.4;
    tail.current.rotation.z = napping ? 0 : Math.sin(t * (excited ? 26 : 9)) * (excited ? 0.75 : 0.4);

    if (stage.throwBall) {
      stage.throwBall = false;
      if (!napping && fetch.current > 3.4) fetch.current = 0;
    }
    fetch.current += dt;
    const f = fetch.current;
    const far = 2.7, depth = 1.5;
    // Out (0.35-1.4s), back (1.5-2.7s), then the ball rests a moment.
    const out = THREE.MathUtils.smoothstep(f, 0.35, 1.4), back = THREE.MathUtils.smoothstep(f, 1.5, 2.7);
    const along = f < 3.4 ? out - back : 0;
    const moving = (f > 0.35 && f < 1.4) || (f > 1.5 && f < 2.7);
    run.current.position.set(along * far, moving ? Math.abs(Math.sin(f * 11)) * 0.32 : 0, along * depth);
    const facing = f > 0.25 && f < 1.4 ? 1.1 : f >= 1.4 && f < 2.6 ? -1.1 : 0;
    run.current.rotation.y = damp(run.current.rotation.y, facing, 10, dt);

    ball.current.visible = f < 3.6;
    if (f < 1.4) {
      const p = Math.min(f / 0.9, 1);
      ball.current.position.set(p * (far + 0.55), 0.2 + Math.sin(p * Math.PI) * 2.6, 1.6 + p * 0.4);
    } else {
      const drop = THREE.MathUtils.clamp((f - 2.7) / 0.25, 0, 1);
      ball.current.position.set(
        run.current.position.x + Math.sin(run.current.rotation.y) * 0.95,
        run.current.position.y + THREE.MathUtils.lerp(1.42, 0.2, drop),
        run.current.position.z + Math.cos(run.current.rotation.y) * 0.95 + drop * 0.25,
      );
    }
  });

  return (
    <group>
      <Pet species="dog" rig={rig} {...place}>
        <group ref={run}>
          <Blob scale={[0.62, 0.78, 0.6]} position={[0, 0.78, 0]} material={coat} />
          <Blob scale={[0.44, 0.58, 0.36]} position={[0, 0.82, 0.3]} material={white} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <Blob scale={[0.3, 0.4, 0.46]} position={[s * 0.48, 0.36, 0]} material={coat} />
              <Blob scale={[0.18, 0.12, 0.27]} position={[s * 0.56, 0.12, 0.42]} material={white} />
              <Limb scale={[0.27, 0.36, 0.27]} position={[s * 0.23, 0.4, 0.5]} material={coat} />
              <Blob scale={[0.17, 0.12, 0.22]} position={[s * 0.23, 0.12, 0.6]} material={white} />
            </group>
          ))}
          <group ref={tail} position={[0, 0.5, -0.5]}>
            <Limb scale={[0.24, 0.4, 0.24]} position={[0, 0.32, -0.12]} rotation={[-0.4, 0, 0]} material={coat} />
            <Blob scale={0.15} position={[0, 0.66, -0.27]} material={white} />
          </group>
          <mesh position={[0, 1.38, 0.04]} rotation={[Math.PI / 2 + 0.12, 0, 0]} material={matte("#0f6b66")}>
            <torusGeometry args={[0.42, 0.075, 12, 40]} />
          </mesh>
          <Blob scale={[0.11, 0.11, 0.05]} position={[0, 1.22, 0.5]} material={shiny("#ffd25e")} />
          <group position={[0, 1.5, 0.05]}>
            <group ref={rig.head}>
              <Blob scale={[0.7, 0.64, 0.62]} position={[0, 0.42, 0]} material={coat} />
              <Blob scale={[0.17, 0.42, 0.14]} position={[0, 0.66, 0.46]} rotation={[-0.42, 0, 0]} material={white} />
              <Blob scale={[0.33, 0.24, 0.27]} position={[0, 0.24, 0.55]} material={white} />
              <Blob scale={[0.105, 0.075, 0.07]} position={[0, 0.36, 0.8]} material={shiny("#2b2426")} />
              <Blob scale={[0.09, 0.14, 0.045]} position={[0, 0.06, 0.72]} rotation={[0.25, 0, 0]} material={matte("#ee7f92")} />
              <Eyes gap={0.27} y={0.5} z={0.55} r={0.09} rig={rig} />
              <Cheeks gap={0.45} y={0.29} z={0.47} />
              {[-1, 1].map((s) => (
                <Blob key={s} scale={[0.16, 0.42, 0.25]} position={[s * 0.68, 0.38, 0]} rotation={[0.1, 0, s * 0.26]} material={dark} />
              ))}
            </group>
          </group>
        </group>
        <mesh ref={ball} geometry={SPHERE} scale={0.2} material={matte("#f0607a")} castShadow visible={false} />
      </Pet>
    </group>
  );
}

export function Cat({ napping, ...place }: PetProps) {
  // Slow to look over. It's a cat.
  const rig = useRig("cat", napping, { lag: 1.8, reach: 0.6, blink: 6.1 });
  const tail = useRef<THREE.Group>(null);
  const coat = fur("#8f9fac"), pale = fur("#f4f6f7"), dark = fur("#5f6f7d"), pink = matte("#f7a9ba");
  const tailShape = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.45, 0.02, 0.05), new THREE.Vector3(0.75, 0.4, 0.05),
      new THREE.Vector3(0.62, 0.85, 0), new THREE.Vector3(0.82, 1.15, 0),
    ]), 40, 0.105, 14), []);

  useFrame(({ clock }) => {
    if (!tail.current) return;
    const t = clock.elapsedTime;
    tail.current.rotation.z = napping ? -0.5 : Math.sin(t * 1.4) * 0.14;
    tail.current.rotation.y = napping ? 0 : Math.sin(t * 0.9) * 0.3;
  });

  return (
    <Pet species="cat" rig={rig} {...place}>
      <Blob scale={[0.5, 0.72, 0.5]} position={[0, 0.7, 0]} material={coat} />
      <Blob scale={[0.32, 0.48, 0.28]} position={[0, 0.74, 0.27]} material={pale} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Blob scale={[0.26, 0.34, 0.42]} position={[s * 0.36, 0.32, 0]} material={coat} />
          <Limb scale={[0.2, 0.32, 0.2]} position={[s * 0.16, 0.34, 0.42]} material={coat} />
          <Blob scale={[0.14, 0.1, 0.18]} position={[s * 0.16, 0.1, 0.5]} material={pale} />
        </group>
      ))}
      <group ref={tail} position={[0.3, 0.2, -0.25]}>
        <mesh geometry={tailShape} material={coat} castShadow />
        <Blob scale={0.13} position={[0.82, 1.17, 0]} material={dark} />
      </group>
      <group position={[0, 1.28, 0.05]}>
        <group ref={rig.head}>
          <Blob scale={[0.66, 0.54, 0.54]} position={[0, 0.36, 0]} material={coat} />
          <Blob scale={[0.25, 0.17, 0.18]} position={[0, 0.2, 0.44]} material={pale} />
          <Blob scale={[0.06, 0.045, 0.04]} position={[0, 0.29, 0.6]} material={pink} />
          <Eyes gap={0.25} y={0.42} z={0.48} r={0.095} rig={rig} />
          <Cheeks gap={0.42} y={0.23} z={0.4} />
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.4, 0.84, 0]} rotation={[0, 0, -s * 0.3]}>
              <Cone scale={[0.24, 0.46, 0.15]} material={coat} />
              <Cone scale={[0.15, 0.32, 0.08]} position={[0, -0.03, 0.1]} material={pink} castShadow={false} />
            </group>
          ))}
          {[-0.14, 0, 0.14].map((x) => (
            <Limb key={x} scale={[0.055, x ? 0.08 : 0.11, 0.05]} position={[x, 0.79 - Math.abs(x) * 0.25, 0.34]}
              rotation={[-0.85, 0, 0]} material={dark} castShadow={false} />
          ))}
          {[-1, 1].flatMap((s) => [-0.12, 0.08].map((r) => (
            <Limb key={`${s}${r}`} scale={[0.012, 0.21, 0.012]} position={[s * 0.52, 0.21 + r * 0.4, 0.42]}
              rotation={[0, -s * 0.35, Math.PI / 2 + s * r]} material={matte("#3b4c55")} castShadow={false} />
          )))}
        </group>
      </group>
    </Pet>
  );
}

export function Rabbit({ napping, ...place }: PetProps) {
  const rig = useRig("rabbit", napping, { lag: 6, blink: 4.7 });
  const ears = useRef<(THREE.Group | null)[]>([]);
  const nose = useRef<THREE.Mesh>(null);
  const coat = fur("#fbf1e6"), shade = fur("#ecd9c6"), pink = matte("#f7a9ba");

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const up = rig.hopping.current < HOP;
    ears.current.forEach((ear, i) => {
      if (!ear) return;
      const rest = i ? -0.62 : 0.13;
      const goal = napping ? (i ? -1.2 : 1.2) : up ? 0 : rest + Math.sin(t * 1.3 + i * 2) * 0.05;
      ear.rotation.z = damp(ear.rotation.z, goal, 8, Math.min(dt, 0.05));
    });
    if (nose.current && !napping) nose.current.position.y = 0.27 + Math.sin(t * 13) * 0.009 * (Math.sin(t) > 0 ? 1 : 0);
  });

  return (
    <Pet species="rabbit" rig={rig} {...place}>
      <Blob scale={[0.5, 0.56, 0.52]} position={[0, 0.55, 0]} material={coat} />
      <Blob scale={[0.3, 0.36, 0.2]} position={[0, 0.55, 0.37]} material={fur("#ffffff")} />
      <Blob scale={0.2} position={[0.28, 0.35, -0.45]} material={fur("#ffffff")} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Blob scale={[0.17, 0.11, 0.33]} position={[s * 0.32, 0.1, 0.36]} material={coat} />
          <Blob scale={[0.11, 0.17, 0.11]} position={[s * 0.16, 0.52, 0.52]} material={shade} />
        </group>
      ))}
      <group position={[0, 0.98, 0.06]}>
        <group ref={rig.head}>
          <Blob scale={[0.5, 0.46, 0.46]} position={[0, 0.32, 0]} material={coat} />
          <Blob scale={[0.2, 0.14, 0.14]} position={[0, 0.2, 0.39]} material={fur("#ffffff")} />
          <mesh ref={nose} geometry={SPHERE} scale={[0.055, 0.04, 0.035]} position={[0, 0.27, 0.51]} material={pink} />
          <mesh position={[0, 0.095, 0.47]} material={matte("#ffffff")}>
            <boxGeometry args={[0.095, 0.1, 0.03]} />
          </mesh>
          <Eyes gap={0.22} y={0.38} z={0.4} r={0.075} rig={rig} />
          <Cheeks gap={0.34} y={0.22} z={0.34} />
          {[-1, 1].map((s, i) => (
            <group key={s} ref={(g) => { ears.current[i] = g; }} position={[s * 0.19, 0.68, 0]}>
              <Blob scale={[0.14, 0.52, 0.09]} position={[0, 0.42, 0]} material={coat} />
              <Blob scale={[0.075, 0.38, 0.05]} position={[0, 0.42, 0.055]} material={pink} castShadow={false} />
            </group>
          ))}
        </group>
      </group>
    </Pet>
  );
}

export function GuineaPig({ napping, ...place }: PetProps) {
  const rig = useRig("small", napping, { lag: 7, blink: 3.1 });
  const carrot = useRef<THREE.Group>(null);
  const coat = fur("#c5803f"), white = fur("#fffaf2"), dark = fur("#6d4630");

  useFrame(({ clock }) => {
    if (carrot.current && !napping) carrot.current.position.y = 0.34 + Math.abs(Math.sin(clock.elapsedTime * 8)) * 0.025;
  });

  return (
    <Pet species="small" rig={rig} {...place}>
      <Blob scale={[0.52, 0.44, 0.6]} position={[0, 0.44, -0.2]} material={coat} />
      <Blob scale={[0.53, 0.42, 0.24]} position={[0, 0.45, -0.12]} material={white} />
      {[-1, 1].map((s) => (
        <Blob key={s} scale={[0.1, 0.07, 0.15]} position={[s * 0.24, 0.06, 0.24]} material={matte("#f7a9ba")} />
      ))}
      <group position={[0, 0.42, 0.18]}>
        <group ref={rig.head}>
          <Blob scale={[0.47, 0.42, 0.42]} position={[0, 0.12, 0.05]} material={coat} />
          <Blob scale={[0.15, 0.3, 0.16]} position={[0, 0.27, 0.32]} rotation={[-0.5, 0, 0]} material={white} />
          <Blob scale={[0.25, 0.19, 0.18]} position={[0, 0.02, 0.37]} material={white} />
          <Blob scale={[0.055, 0.04, 0.035]} position={[0, 0.1, 0.545]} material={matte("#e88598")} />
          <Eyes gap={0.25} y={0.19} z={0.38} r={0.075} rig={rig} />
          {[-1, 1].map((s) => (
            <Blob key={s} scale={[0.17, 0.12, 0.05]} position={[s * 0.4, 0.42, 0]} rotation={[0, s * 0.3, -s * 0.5]} material={dark} />
          ))}
          <Blob scale={[0.13, 0.12, 0.13]} position={[0, 0.54, 0.02]} material={white} />
        </group>
      </group>
      <group ref={carrot} position={[0, 0.34, 0.76]} rotation={[0.25, 0, 1.35]}>
        <Cone scale={[0.09, 0.42, 0.09]} rotation={[0, 0, Math.PI]} material={matte("#ff8a4c")} />
        {[-0.3, 0, 0.3].map((r) => (
          <Limb key={r} scale={[0.035, 0.09, 0.035]} position={[-r * 0.2, 0.28, 0]} rotation={[0, 0, r]} material={matte("#5dad55")} />
        ))}
      </group>
    </Pet>
  );
}

export function Bird({ napping, ...place }: PetProps) {
  const rig = useRig("bird", napping, { lag: 12, reach: 0.9, blink: 2.9 });
  const flight = useRef<THREE.Group>(null);
  const wings = useRef<(THREE.Group | null)[]>([]);
  const fly = useRef(-3);
  const coat = fur("#63bd62"), belly = fur("#ffe07a"), dark = fur("#2f8f86"), blue = fur("#58b3dc");
  const wood = matte("#b98a5e");

  useFrame((_, delta) => {
    if (!flight.current) return;
    const dt = Math.min(delta, 0.05);
    fly.current += dt;
    // A lap of the garden when greeted, or every so often just because.
    if (rig.hopping.current < 0.1 && fly.current > 4) fly.current = 0;
    if (fly.current > 16) fly.current = 0;
    if (napping && fly.current > 4) fly.current = 4;

    const p = THREE.MathUtils.clamp(fly.current / 4, 0, 1);
    const a = (p * p * (3 - 2 * p)) * Math.PI * 2;
    const airborne = p > 0 && p < 1;
    flight.current.position.set(Math.sin(a) * 1.7, (1 - Math.cos(a)) * 0.3, (Math.cos(a) - 1) * 1.1);
    flight.current.rotation.y = damp(flight.current.rotation.y, airborne ? (a < 1.57 || a > 4.7 ? 1.1 : -1.1) : 0, 6, dt);
    flight.current.rotation.x = damp(flight.current.rotation.x, airborne ? 0.35 : 0, 6, dt);
    const flap = airborne ? 0.9 + Math.sin(fly.current * 34) * 0.75 : 0.06;
    wings.current.forEach((w, i) => w && (w.rotation.z = (i ? 1 : -1) * flap));
  });

  return (
    <group>
      <group position={[place.at[0], ground(...place.at), place.at[1]]} scale={place.size}>
        <Limb scale={[0.17, 0.75, 0.17]} position={[0, 0.7, 0]} material={wood} />
        <Limb scale={[0.13, 0.55, 0.13]} position={[0, 1.42, 0]} rotation={[0, 0, Math.PI / 2]} material={wood} />
      </group>
      <Pet species="bird" rig={rig} {...place}>
        <group ref={flight}>
          <group position={[0, 1.5, 0]}>
            <Blob scale={[0.37, 0.46, 0.37]} position={[0, 0.42, 0]} material={coat} />
            <Blob scale={[0.28, 0.35, 0.2]} position={[0, 0.38, 0.2]} material={belly} />
            <Blob scale={[0.1, 0.42, 0.05]} position={[0, -0.02, -0.38]} rotation={[0.55, 0, 0]} material={blue} />
            {[-1, 1].map((s, i) => (
              <group key={s} ref={(g) => { wings.current[i] = g; }} position={[s * 0.3, 0.62, -0.03]}>
                <Blob scale={[0.09, 0.34, 0.22]} position={[s * 0.06, -0.25, 0]} material={dark} />
              </group>
            ))}
            {[-0.1, 0.1].map((x) => (
              <Blob key={x} scale={[0.06, 0.05, 0.1]} position={[x, 0, 0.09]} material={matte("#ff9e6d")} />
            ))}
            <group position={[0, 0.78, 0.02]}>
              <group ref={rig.head}>
                <Blob scale={[0.36, 0.34, 0.33]} position={[0, 0.16, 0]} material={coat} />
                <Blob scale={[0.27, 0.22, 0.16]} position={[0, 0.12, 0.2]} material={belly} />
                <Cone scale={[0.085, 0.2, 0.085]} position={[0, 0.1, 0.41]} rotation={[Math.PI / 2 + 0.45, 0, 0]} material={shiny("#ff8d55")} />
                <Eyes gap={0.18} y={0.22} z={0.285} r={0.062} rig={rig} />
                {[-0.35, 0, 0.35].map((r) => (
                  <Blob key={r} scale={[0.045, 0.16, 0.045]} position={[-r * 0.16, 0.55, -0.02]} rotation={[-0.35, 0, r]} material={blue} />
                ))}
              </group>
            </group>
          </group>
        </group>
      </Pet>
    </group>
  );
}
