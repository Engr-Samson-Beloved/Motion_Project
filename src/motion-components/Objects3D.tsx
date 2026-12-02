import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useVideoConfig } from "remotion";
const metal = "#cbd7dd";
const Box: React.FC<{
  p: [number, number, number];
  s: [number, number, number];
  color: string;
  roughness?: number;
}> = ({ p, s, color, roughness = 0.3 }) => (
  <mesh position={p} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={color} roughness={roughness} />
  </mesh>
);
export const Objects3D: React.FC<{
  kind: "book" | "target" | "clock" | "brain" | "document";
  frame: number;
}> = ({ kind, frame }) => {
  const { width, height } = useVideoConfig();
  const r = Math.sin(frame / 70) * 0.1;
  return (
    <ThreeCanvas
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0 }}
      camera={{ position: [0, 0, 8], fov: 34 }}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={1.4} />
      <directionalLight position={[-4, 6, 8]} intensity={3} />
      <pointLight position={[5, -2, 3]} intensity={30} color="#9bdfff" />
      <group
        position={[0, -0.2, 0]}
        rotation={[0.14, r - 0.2, 0.04 * Math.sin(frame / 55)]}
      >
        {kind === "book" && (
          <group rotation={[0, 0.1, -0.15]}>
            <Box p={[-0.62, 0, 0]} s={[1.22, 1.8, 0.16]} color="#174a72" />
            <Box p={[0.62, 0, 0]} s={[1.22, 1.8, 0.16]} color="#174a72" />
            {[-1, 1].map((side) => (
              <group key={side} rotation={[0, side * -0.16, 0]}>
                <Box
                  p={[side * 0.59, 0, 0.12]}
                  s={[1.15, 1.7, 0.12]}
                  color="#f3f4f5"
                />
                {Array.from({ length: 15 }, (_, i) => (
                  <Box
                    key={i}
                    p={[side * 0.6, 0.7 - i * 0.095, 0.187]}
                    s={[0.86, 0.012, 0.003]}
                    color="#8a9ba6"
                  />
                ))}
              </group>
            ))}
          </group>
        )}
        {kind === "target" && (
          <group rotation={[0, -0.3, 0]}>
            {[1, 0.8, 0.6, 0.4, 0.2].map((radius, i) => (
              <mesh
                key={i}
                position={[0, 0, i * 0.035]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[radius, radius, 0.08, 64]} />
                <meshStandardMaterial
                  color={
                    ["#38454b", "#f3f1db", "#0573a0", "#d14628", "#f8ce25"][i]
                  }
                  roughness={0.4}
                />
              </mesh>
            ))}
            <Box
              p={[-0.48, -1.1, -0.12]}
              s={[0.15, 0.9, 0.14]}
              color="#4d3e32"
            />
            <Box
              p={[0.48, -1.1, -0.12]}
              s={[0.15, 0.9, 0.14]}
              color="#4d3e32"
            />
            <mesh position={[0, 0, 0.8]} rotation={[Math.PI / 2, 0.5, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 3, 12]} />
              <meshStandardMaterial color="#f3e1a0" />
            </mesh>
            <mesh position={[0.7, 0, 1.7]} rotation={[Math.PI / 2, 0, -0.5]}>
              <coneGeometry args={[0.11, 0.35, 12]} />
              <meshStandardMaterial
                color={metal}
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>
          </group>
        )}
        {kind === "clock" &&
          [
            [-1.35, 2.4],
            [1.4, 1.9],
            [-1.4, -1.7],
            [1.4, -2.5],
          ].map(([x, y], i) => (
            <group
              key={i}
              position={[x, y, 0]}
              scale={0.48}
              rotation={[0.1, 0.4 + i * 0.6, -0.2 + i * 0.7]}
            >
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[1.3, 1.3, 0.18, 64]} />
                <meshStandardMaterial
                  color="#765047"
                  metalness={0.45}
                  roughness={0.3}
                />
              </mesh>
              <mesh position={[0, 0, 0.105]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[1.19, 1.19, 0.02, 64]} />
                <meshStandardMaterial color="#ece6d5" />
              </mesh>
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i * Math.PI) / 6;
                return (
                  <group
                    key={i}
                    position={[Math.sin(a) * 1.04, Math.cos(a) * 1.04, 0.14]}
                    rotation={[0, 0, -a]}
                  >
                    <Box
                      p={[0, 0, 0]}
                      s={[0.025, 0.13, 0.01]}
                      color="#262522"
                    />
                  </group>
                );
              })}
              <group rotation={[0, 0, -frame / 50]}>
                <Box p={[0, 0.42, 0.17]} s={[0.035, 0.85, 0.02]} color="#222" />
              </group>
              <group rotation={[0, 0, -1]}>
                <Box p={[0, 0.26, 0.19]} s={[0.05, 0.52, 0.02]} color="#222" />
              </group>
            </group>
          ))}
        {kind === "brain" && (
          <group>
            <mesh position={[0, -1.7, 0]}>
              <cylinderGeometry args={[0.7, 0.7, 2.5, 64]} />
              <meshStandardMaterial
                color="#008ddd"
                metalness={0.5}
                roughness={0.25}
              />
            </mesh>
            {Array.from({ length: 48 }, (_, i) => {
              const a = i * 2.39996;
              const y = 1 - (2 * (i + 0.5)) / 48;
              const rad = Math.sqrt(1 - y * y);
              return (
                <mesh
                  key={i}
                  position={[
                    Math.cos(a) * rad * 0.72,
                    y * 0.7 + 0.2,
                    Math.sin(a) * rad * 0.54,
                  ]}
                  scale={[0.27, 0.23, 0.25]}
                >
                  <sphereGeometry args={[1, 12, 12]} />
                  <meshStandardMaterial
                    color={i % 3 ? "#ba6c79" : "#d18991"}
                    roughness={0.7}
                  />
                </mesh>
              );
            })}
          </group>
        )}
        {kind === "document" && (
          <group rotation={[0, 0.4, -0.08]}>
            <Box p={[0, 0, 0]} s={[1.5, 1.95, 0.22]} color="#0065c5" />
            <Box p={[-0.035, 0, -0.16]} s={[1.5, 1.95, 0.1]} color="#d7e7ec" />
            {Array.from({ length: 4 }, (_, i) => (
              <Box
                key={i}
                p={[-0.1, 0.25 - i * 0.23, 0.12]}
                s={[0.84, 0.075, 0.015]}
                color="#e9faff"
              />
            ))}
            <Box
              p={[0.42, 0.69, 0.14]}
              s={[0.45, 0.06, 0.02]}
              color="#ffe02d"
            />
            <Box
              p={[0.42, 0.69, 0.14]}
              s={[0.06, 0.45, 0.02]}
              color="#ffe02d"
            />
          </group>
        )}
      </group>
    </ThreeCanvas>
  );
};
