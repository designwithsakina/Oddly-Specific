"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import * as THREE from "three";
import { PHONE } from "@/lib/media";
import CameraRig from "./three/CameraRig";
import { opening } from "@/lib/state";
import WorkSpiral from "./three/WorkSpiral";
import UnderwaterRipple from "./three/UnderwaterRipple";

interface HeroExperienceProps {
  video1: HTMLVideoElement | null;
  video2: HTMLVideoElement | null;
}

/**
 * Fixed full-viewport WebGL stage for the work section. The home and about scenes
 * have their own stage now (components/Opening.tsx), so this one rests while they play.
 */
export default function HeroExperience({ video1, video2 }: HeroExperienceProps) {
  const [resting, setResting] = useState(opening.active);
  useEffect(() => {
    const on = (e: Event) => setResting((e as CustomEvent).detail && opening.stop < 7);
    window.addEventListener("opening-active", on);
    return () => window.removeEventListener("opening-active", on);
  }, []);

  return (
    <>
      {/* Solid background for Section 1 & 2 */}
      <div className="fixed inset-0 bg-[#0a0916] pointer-events-none" style={{ zIndex: 0 }} />

      {/* 3D Canvas stage (transparent background, overlays on top of video backgrounds) */}
      <div id="webgl-canvas-container" className="fixed inset-0 pointer-events-none" style={{ zIndex: 3, willChange: "filter, transform", transform: "translate3d(0, 0, 0)" }}>
        <Canvas
          frameloop={resting ? "never" : "always"}
          dpr={[1, typeof window !== "undefined" && window.matchMedia(PHONE).matches ? 1.5 : 2]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ fov: 42, near: 0.1, far: 140, position: [0, 1.15, 4.5] }}
          onCreated={({ gl, scene }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.05;
            scene.fog = new THREE.FogExp2("#0a0916", 0.03);
          }}
        >
          <ambientLight intensity={0.5} color="#5a6bdc" />

          <Suspense fallback={null}>
            <WorkSpiral />
          </Suspense>

          <Suspense fallback={null}>
            <UnderwaterRipple video1={video1} video2={video2} activeThreshold={3.0 / 17.0} />
          </Suspense>

          <CameraRig />
        </Canvas>
      </div>
    </>
  );
}
