"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { BathTub, Butterfly, Clouds, Cottage, Hearts, Hills, Plants, Tree } from "./garden";
import { Bird, Cat, Dog, GuineaPig, Rabbit } from "./pets";
import { damp, stage } from "./stage";

function Camera({ napping }: { napping: boolean }) {
  const { camera, size } = useThree();
  const tall = size.width / size.height < 0.85;
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    camera.position.set(0, 3, tall ? 17.5 : 14);
    camera.fov = 36;
    camera.updateProjectionMatrix();
  }, [camera, tall]);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!napping) camera.position.x = damp(camera.position.x, stage.pointer.x * 0.7, 2, dt);
    camera.lookAt(0, tall ? 3.5 : 2.95, 0);
  });
  return null;
}

function Cast({ napping }: { napping: boolean }) {
  const { width, height } = useThree((s) => s.size);
  const aspect = width / height;
  if (aspect < 0.85) {
    return (
      <>
        <Dog at={[0.15, 0.2]} napping={napping} size={0.95} />
        <Cat at={[-1.45, -0.7]} turn={0.15} napping={napping} size={0.95} />
        <Rabbit at={[1.6, 0.3]} turn={-0.15} napping={napping} size={0.92} />
        <GuineaPig at={[-1.05, 1.7]} turn={0.15} napping={napping} size={0.9} />
        <Bird at={[1.5, -2.6]} napping={napping} size={1.05} />
      </>
    );
  }
  const spread = THREE.MathUtils.clamp(aspect / 1.6, 0.62, 1.15);
  return (
    <>
      <Rabbit at={[-4.3 * spread, 1]} turn={0.25} napping={napping} size={1.1} />
      <Cat at={[-2.3 * spread, 0]} turn={0.12} napping={napping} size={1.1} />
      <Dog at={[0, 0.7]} napping={napping} size={1.1} />
      <Bird at={[2.5 * spread, -0.4]} turn={-0.1} napping={napping} size={1.12} />
      <GuineaPig at={[4.3 * spread, 1.5]} turn={-0.3} napping={napping} size={1.15} />
      <BathTub at={[6.4 * spread, -1.2]} size={1.15} napping={napping} />
      <Tree at={[-7.9 * spread, -3]} size={1.2} />
      <Tree at={[9.2 * spread, -5]} size={1.35} color="#74bd6c" />
      <Cottage at={[5.2 * spread, -0.6, -13]} size={1.5} />
    </>
  );
}

export default function Meadow({ napping, onReady }: { napping: boolean; onReady: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    watch.observe(box.current!);
    const move = (e: PointerEvent) => {
      stage.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      stage.pointer.y = 1 - (e.clientY / window.innerHeight) * 2;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      watch.disconnect();
      window.removeEventListener("pointermove", move);
      document.body.style.cursor = "";
    };
  }, []);

  // Napping plays a short settle-down, then stops drawing altogether.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(napping), napping ? 2500 : 0);
    return () => clearTimeout(timer);
  }, [napping]);

  return (
    <div ref={box} className="size-full">
      <Canvas
        shadows="percentage"
        flat
        dpr={[1, 1.75]}
        frameloop={!visible || (napping && settled) ? "demand" : "always"}
        camera={{ position: [0, 3, 14], fov: 36, near: 1, far: 80 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={onReady}
        style={{ touchAction: "pan-y" }}
      >
        <hemisphereLight args={["#ffffff", "#b9dca6", 1.9]} />
        <directionalLight
          position={[-6, 11, 9]} intensity={1.75} color="#fff3df" castShadow
          shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.04} shadow-radius={6}
          shadow-camera-left={-11} shadow-camera-right={11} shadow-camera-top={9} shadow-camera-bottom={-6}
        />
        <Camera napping={napping} />
        <Hills />
        <Plants />
        <Clouds napping={napping} />
        <Cast napping={napping} />
        <Hearts />
        <Butterfly color="#f59fb1" phase={0} center={[-3.2, 2.9, 1.5]} />
        <Butterfly color="#ffc93f" phase={2.6} center={[3.4, 3.4, 0]} />
      </Canvas>
    </div>
  );
}
