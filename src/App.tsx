import {
  Box,
  CubeCamera,
  Environment,
  OrbitControls,
  Sphere,
  useEnvironment,
} from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import { ReactNode, useRef } from "react";
import { Group } from "three";
import "./App.css";
import Diamond from "./diamond";
import Glass from "./glass";
import Coin from "./coin";

function Rotator({ children }: { children: ReactNode }) {
  const groupRef = useRef<Group>(null!);

  useFrame(() => {
    groupRef.current.children.forEach((child) => {
      if (child.isObject3D) {
        child.rotateX(0.02);
        child.rotateY(0.02);
      }
    });
  });

  return <group ref={groupRef}>{children}</group>;
}

function ReflectiveSphere() {

  return (
    <Sphere args={[1, 256, 256]}>
      <meshStandardMaterial roughness={0.4} metalness={0.5} />
    </Sphere>
  );
}

function ThreeScene() {

  const tweakableProperties = useControls({
    roughness: { value: 0.1, min: 0, max: 1 },
    metalness: { value: 1, min: 0, max: 1 },
    transmission: { value: 1, min: 0, max: 1 },
    opacity: { value: 1, min: 0, max: 1 },
    ior: { value: 1, min: 0, max: 100 },
  });

  const envMap = useEnvironment({ path: "/modern buildings" });

  return (
    <>
      <ambientLight />
      <pointLight position={[5, 5, 5]} />
      <pointLight position={[-3, -3, 2]} />
      <OrbitControls />

      <Environment map={envMap} background />

      <CubeCamera frames={Infinity}>
        {/* @ts-ignore */}
        {(texture) => (
          <>
            <Environment map={texture} />
            <ReflectiveSphere />
          </>
        )}
      </CubeCamera>

      <Rotator>
        <group position={[0, 0, 3]}>
          <Diamond {...tweakableProperties}/>
        </group>
      </Rotator>
    </>
  );
}

function App() {
  return (
    <div className="App h-screen">
      <Canvas>
        <ThreeScene />
      </Canvas>
    </div>
  );
}

export default App;
