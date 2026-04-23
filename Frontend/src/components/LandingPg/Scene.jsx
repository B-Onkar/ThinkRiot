import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import { useRef } from "react";

function Particles() {
  const ref = useRef();

  const particles = new Float32Array(5000);
  for (let i = 0; i < 5000; i++) {
    particles[i] = (Math.random() - 0.5) * 10;
  }

  useFrame(() => {
    ref.current.rotation.y += 0.0005;
  });

  return (
    <Points ref={ref} positions={particles} stride={3}>
      <PointMaterial
        transparent
        color="#00ffff"
        size={0.02}
        sizeAttenuation
        depthWrite={false}
      />
    </Points>
  );
}

const Scene = () => {
  return (
    <div className="absolute inset-0">
      <Canvas>
        <Particles />
      </Canvas>
    </div>
  );
}

export default Scene;