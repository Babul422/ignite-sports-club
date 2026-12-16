import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createFootballTexture } from '../../utils/proceduralTextures';

interface FootballProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  glowIntensity?: number;
}

export const FootballModel: React.FC<FootballProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  glowIntensity = 1,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => createFootballTexture(), []);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame((_, delta) => {
    if (meshRef.current) {
      const dt = Math.min(delta, 0.1);
      // Natural athletic forward tumble & spin
      meshRef.current.rotation.x += dt * 2.4;
      meshRef.current.rotation.y += dt * 2.8;
      meshRef.current.rotation.z += dt * 1.1;
    }
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh ref={meshRef} castShadow receiveShadow>
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhysicalMaterial
          map={texture}
          roughness={0.24}
          metalness={0.12}
          clearcoat={0.4}
          clearcoatRoughness={0.15}
          emissive="#C5794B"
          emissiveIntensity={0.15 * glowIntensity}
        />
      </mesh>
    </group>
  );
};
