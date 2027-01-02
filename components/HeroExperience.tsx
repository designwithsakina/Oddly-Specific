"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import * as THREE from "three";
import { PHONE } from "@/lib/media";
import CameraRig from "./three/CameraRig";
import { opening, scroll, tunnel } from "@/lib/state";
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
  const [resting, setResting] = useState(opening.active), [frozen, setFrozen] = useState(false);
  useEffect(() => {
    // it rests all the way through the dive too, and wakes when you have almost arrived
    let busy = opening.active || tunnel.active;
    // Services covers it completely, so there it rests as well. behind the tunnel as it comes in, its last picture simply stays
    const look = () => { setResting(busy || opening.gone < 0.86 || scroll.raw / window.innerHeight > 22.25); setFrozen(tunnel.show > 0.2); }, on = (e: Event) => { busy = (e as CustomEvent).detail; look(); };
    const id = setInterval(look, 120);
    window.addEventListener("opening-active", on);
    return () => { clearInterval(id); window.removeEventListener("opening-active", on); };
  }, []);

  return (
    <>
      {/* Solid background for Section 1 & 2 */}
      <div className="fixed inset-0 bg-[#0a0916] pointer-events-none" style={{ zIndex: 0 }} />

      {/* 3D Canvas stage (transparent background, overlays on top of video backgrounds) */}
      <div id="webgl-canvas-container" className="fixed inset-0 pointer-events-none" style={{ zIndex: 3, visibility: resting ? "hidden" : "visible", willChange: "filter, transform", transform: "translate3d(0, 0, 0)" }}>
        <Canvas
          frameloop={resting || frozen ? "never" : "always"}
          dpr={[1, typeof window !== "undefined" && window.matchMedia(PHONE).matches ? 1.25 : 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ fov: 42, near: 0.1, far: 140, position: [0, 1.15, 4.5] }}
          onCreated={({ gl, scene }) => {
            gl.debug.checkShaderErrors = false; // asking for them makes the page wait for the graphics card
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.05;
            scene.fog = new THREE.FogExp2("#0a0916", 0.03);
          }}
        >
          <ambientLight intensity={0.5} color="#5a6bdc" />

          <Suspense fallback={null}>
            <UnderwaterRipple video1={video1} video2={video2} activeThreshold={3.0 / 17.0} />
          </Suspense>

          <CameraRig />
        </Canvas>
      </div>
    </>
  );
}
