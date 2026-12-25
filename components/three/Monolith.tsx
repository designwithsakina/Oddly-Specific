"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { scroll, lerp, smoothstep } from "@/lib/state";

/**
 * The hero object: a faceted crystalline shard floating at the head of the
 * river. It grows and quickens as `scroll.hero` rises — the feeling of
 * travelling toward it and falling in. A fresnel rim keeps it ethereal rather
 * than solid/techy, and a halo + core light bleed it into the surrounding mist.
 */
export default function Monolith() {
  const group = useRef<THREE.Group>(null);
  const shard = useRef<THREE.Mesh>(null);
  const fresnel = useRef<THREE.ShaderMaterial>(null);
  const light = useRef<THREE.PointLight>(null);
  const haloMesh = useRef<THREE.Mesh>(null);
  const spin = useRef(0);

  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1, 0).toNonIndexed();
    geo.scale(0.82, 1.35, 0.82);
    geo.computeVertexNormals(); // non-indexed → crisp flat facets
    return geo;
  }, []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        fog: true,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 1.0 },
          uCore: { value: new THREE.Color("#1a1746") },
          uRim: { value: new THREE.Color("#79e3ff") },
          uHot: { value: new THREE.Color("#b69bff") },
          ...THREE.UniformsLib.fog,
        },
        vertexShader: /* glsl */ `
          #include <fog_pars_vertex>
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vView = normalize(-mvPosition.xyz);
            gl_Position = projectionMatrix * mvPosition;
            #include <fog_vertex>
          }
        `,
        fragmentShader: /* glsl */ `
          #include <fog_pars_fragment>
          varying vec3 vNormal;
          varying vec3 vView;
          uniform float uTime;
          uniform float uOpacity;
          uniform vec3 uCore;
          uniform vec3 uRim;
          uniform vec3 uHot;
          void main() {
            float f = 1.0 - max(dot(vNormal, vView), 0.0);
            float rim = pow(f, 2.0);
            float pulse = 0.5 + 0.5 * sin(uTime * 1.2);
            vec3 col = mix(uCore, uRim, rim);
            col += uHot * pow(f, 5.0) * (0.6 + 0.4 * pulse);
            float alpha = 0.34 + rim * 0.66;
            gl_FragColor = vec4(col, alpha * uOpacity);
            #include <fog_fragment>
          }
        `,
      }),
    []
  );

  const halo = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
        uniforms: { 
          uColor: { value: new THREE.Color("#5b7bff") },
          uOpacity: { value: 1.0 }
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
        `,
        fragmentShader: /* glsl */ `
          varying vec2 vUv; uniform vec3 uColor; uniform float uOpacity;
          void main(){
            float d = length(vUv - 0.5) * 2.0;
            float a = smoothstep(1.0, 0.0, d);
            gl_FragColor = vec4(uColor, pow(a, 2.0) * 0.5 * uOpacity);
          }
        `,
      }),
    []
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const p = smoothstep(0, 1, scroll.hero);

    const morphProgress = smoothstep(0.8, 1.0, scroll.hero);

    if (fresnel.current) {
      fresnel.current.uniforms.uTime.value = t;
      fresnel.current.uniforms.uOpacity.value = 1.0 - morphProgress;
    }
    
    if (halo) {
      halo.uniforms.uOpacity.value = 1.0 - morphProgress;
    }

    if (group.current) {
      const diveScale = morphProgress * 2.0; // Grows by +2.0 scale as it fades out
      const s = lerp(0.7, 2.45, p) + diveScale;
      group.current.scale.setScalar(s);
      // gentle idle float + faster spin as you approach
      group.current.position.y = 1.45 + Math.sin(t * 0.6) * 0.06;
      // add up the turn a little each frame. Multiplying total time by a speed that changes with scroll
      // made it whirl round, and faster the longer the page had been open.
      spin.current += Math.min(dt, 0.05) * (0.12 + p * 0.25);
      group.current.rotation.y = spin.current + diveScale;
      group.current.rotation.z = Math.sin(t * 0.3) * 0.05;
      // the glow behind it always faces the viewer (turned side-on it showed as a thin blue line)
      if (haloMesh.current) {
        haloMesh.current.quaternion.copy(group.current.quaternion).invert();
        haloMesh.current.position.set(0, 0, -0.6).applyQuaternion(haloMesh.current.quaternion);
      }
    }
    if (light.current) light.current.intensity = lerp(6, 16, p);
  });

  return (
    <group ref={group} position={[0, 1.45, 0]}>
      <mesh ref={shard} geometry={geometry}>
        <primitive object={material} ref={fresnel} attach="material" />
      </mesh>

      {/* billboard-ish halo behind the shard */}
      <mesh ref={haloMesh} position={[0, 0, -0.6]} scale={[4.2, 4.6, 1]} material={halo}>
        <planeGeometry args={[1, 1]} />
      </mesh>

      <pointLight ref={light} color="#7fb4ff" intensity={6} distance={18} decay={2} />
    </group>
  );
}
