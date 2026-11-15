import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group, Points } from "three";

export type SceneVariant = "relic" | "portal" | "victory";

function FloatingRelic({ reduced }: { reduced: boolean }) {
  const relic = useRef<Group>(null);
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    const node = relic.current;
    if (!node || reduced) return;
    elapsed.current += delta;
    node.rotation.y += delta * 0.4;
    node.position.y = Math.sin(elapsed.current * 0.85) * 0.18;
  });

  return (
    <group ref={relic}>
      <mesh>
        <octahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial color="#d8b4fe" emissive="#6d28d9" emissiveIntensity={0.35} metalness={0.2} roughness={0.28} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.1, 0.028, 10, 48]} />
        <meshStandardMaterial color="#67e8f9" emissive="#22d3ee" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function RunePortal({ reduced }: { reduced: boolean }) {
  const portal = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!portal.current || reduced) return;
    portal.current.rotation.z += delta * 0.25;
  });
  return (
    <group ref={portal}>
      <mesh>
        <torusGeometry args={[1.05, 0.045, 8, 6]} />
        <meshStandardMaterial color="#f9a8d4" emissive="#6d28d9" emissiveIntensity={0.4} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 6]}>
        <torusGeometry args={[0.72, 0.03, 8, 4]} />
        <meshStandardMaterial color="#67e8f9" emissive="#22d3ee" emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
}

function CrystalBurst({ reduced }: { reduced: boolean }) {
  const points = useRef<Points>(null);
  const positions = useMemo(() => {
    const count = 18;
    const values = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      values[index * 3] = ((index % 6) - 2.5) * 0.45;
      values[index * 3 + 1] = (Math.floor(index / 6) - 1) * 0.5;
      values[index * 3 + 2] = 0;
    }
    return values;
  }, []);

  useFrame((_, delta) => {
    if (!points.current || reduced) return;
    points.current.rotation.y += delta * 0.2;
  });

  return (
    <group>
      <points ref={points}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#67e8f9" size={0.09} sizeAttenuation />
      </points>
      <FloatingRelic reduced={reduced} />
    </group>
  );
}

export default function MythScene({ variant, reduced }: { variant: SceneVariant; reduced: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0.1, 3.5], fov: 40 }}
      dpr={[1, 1.5]}
      frameloop={reduced ? "never" : "always"}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.7} color="#ddd6fe" />
      <directionalLight position={[2, 2.4, 2]} intensity={2} color="#f5f3ff" />
      <pointLight position={[-1.8, 0.2, 1.4]} intensity={10} color="#22d3ee" distance={7} />
      {variant === "portal" ? <RunePortal reduced={reduced} /> : null}
      {variant === "relic" ? <FloatingRelic reduced={reduced} /> : null}
      {variant === "victory" ? <CrystalBurst reduced={reduced} /> : null}
    </Canvas>
  );
}
