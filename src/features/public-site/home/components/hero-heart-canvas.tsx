"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

function HeartModel() {
  const groupRef = useRef<THREE.Group>(null);
  const shouldReduceMotion = useReducedMotion();

  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 28);
    shape.bezierCurveTo(0, 28, -32, 52, -55, 22);
    shape.bezierCurveTo(-86, -18, -42, -55, 0, -82);
    shape.bezierCurveTo(42, -55, 86, -18, 55, 22);
    shape.bezierCurveTo(32, 52, 0, 28, 0, 28);

    const heartGeometry = new THREE.ExtrudeGeometry(shape, {
      depth: 18,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 5,
      bevelThickness: 5,
      curveSegments: 18,
    });
    heartGeometry.center();
    return heartGeometry;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, delta) => {
    if (!groupRef.current || shouldReduceMotion) {
      return;
    }

    groupRef.current.rotation.y += delta * 0.18;
    groupRef.current.rotation.z =
      Math.sin(state.clock.elapsedTime * 0.45) * 0.04 - 0.08;
    groupRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.75) * 0.08;
  });

  return (
    <group ref={groupRef} rotation={[0.18, -0.45, -0.08]} scale={0.026}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#0f766e"
          roughness={0.38}
          metalness={0.08}
          clearcoat={0.45}
          clearcoatRoughness={0.3}
        />
      </mesh>
      <mesh geometry={geometry} scale={1.035}>
        <meshBasicMaterial
          color="#5eead4"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

function ClinicalOrbit() {
  const orbitRef = useRef<THREE.Group>(null);
  const shouldReduceMotion = useReducedMotion();

  useFrame((_, delta) => {
    if (orbitRef.current && !shouldReduceMotion) {
      orbitRef.current.rotation.z -= delta * 0.08;
      orbitRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <group ref={orbitRef} rotation={[0.7, 0.2, 0.2]}>
      <mesh>
        <torusGeometry args={[2.05, 0.012, 8, 120]} />
        <meshBasicMaterial color="#5f8f9d" transparent opacity={0.45} />
      </mesh>
      {[-1.8, -0.9, 0, 0.9, 1.8].map((angle) => (
        <mesh
          key={angle}
          position={[Math.cos(angle) * 2.05, Math.sin(angle) * 2.05, 0]}
        >
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshBasicMaterial color="#99f6e4" />
        </mesh>
      ))}
    </group>
  );
}

export default function HeroHeartCanvas() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="h-full min-h-[360px] w-full" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 6.5], fov: 38 }}
        dpr={[1, 1.5]}
        frameloop={shouldReduceMotion ? "demand" : "always"}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <ambientLight intensity={1.45} />
        <directionalLight
          position={[4, 5, 6]}
          intensity={2.2}
          color="#dffbf7"
        />
        <pointLight position={[-4, -2, 3]} intensity={1.15} color="#7dd3fc" />
        <HeartModel />
        <ClinicalOrbit />
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 2.5}
          maxPolarAngle={Math.PI / 1.7}
        />
      </Canvas>
    </div>
  );
}
