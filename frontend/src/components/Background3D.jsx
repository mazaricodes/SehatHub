import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sphere, Line } from '@react-three/drei';
import * as THREE from 'three';

function DnaHelix() {
  const group = useRef();
  
  // Calculate DNA spiral coordinates
  const { strand1, strand2, rungs } = useMemo(() => {
    const pointsCount = 36;
    const s1 = [];
    const s2 = [];
    const r = [];
    
    for (let i = 0; i < pointsCount; i++) {
      const t = (i / pointsCount) * Math.PI * 5; // 2.5 full rotations
      const radius = 1.6;
      const y = (i / pointsCount) * 10 - 5; // spread along Y axis from -5 to 5
      
      const x1 = Math.cos(t) * radius;
      const z1 = Math.sin(t) * radius;
      
      const x2 = Math.cos(t + Math.PI) * radius; // 180 degree phase shift
      const z2 = Math.sin(t + Math.PI) * radius;
      
      const p1 = new THREE.Vector3(x1, y, z1);
      const p2 = new THREE.Vector3(x2, y, z2);
      
      s1.push(p1);
      s2.push(p2);
      
      // Generate connecting rungs
      r.push([p1, p2]);
    }
    return { strand1: s1, strand2: s2, rungs: r };
  }, []);

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = state.clock.elapsedTime * 0.15;
      group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.25) * 0.15;
    }
  });

  return (
    <group ref={group}>
      {/* Rungs (base pairs) */}
      {rungs.map((points, idx) => (
        <Line
          key={`rung-${idx}`}
          points={[points[0], points[1]]}
          color={idx % 2 === 0 ? "#059669" : "#cbd5e1"}
          lineWidth={1.2}
          transparent
          opacity={0.5}
        />
      ))}
      
      {/* Strand 1 Nodes - Emerald */}
      {strand1.map((pos, idx) => (
        <Sphere key={`s1-${idx}`} args={[0.12, 16, 16]} position={pos}>
          <meshPhysicalMaterial
            color="#059669"
            emissive="#059669"
            emissiveIntensity={0.5}
            roughness={0.2}
            clearcoat={1}
          />
        </Sphere>
      ))}

      {/* Strand 2 Nodes - Silver/Slate */}
      {strand2.map((pos, idx) => (
        <Sphere key={`s2-${idx}`} args={[0.12, 16, 16]} position={pos}>
          <meshPhysicalMaterial
            color="#94a3b8"
            emissive="#94a3b8"
            emissiveIntensity={0.3}
            roughness={0.2}
            clearcoat={1}
          />
        </Sphere>
      ))}
    </group>
  );
}

function OrbitalCore() {
  const coreRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();

  useFrame((state) => {
    if (coreRef.current) {
      coreRef.current.rotation.y = -state.clock.elapsedTime * 0.08;
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.06;
      coreRef.current.scale.set(pulse, pulse, pulse);
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = state.clock.elapsedTime * 0.2;
      ring1Ref.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -state.clock.elapsedTime * 0.25;
      ring2Ref.current.rotation.x = -state.clock.elapsedTime * 0.08;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.8}>
      {/* Central Core */}
      <group ref={coreRef}>
        <Sphere args={[0.9, 32, 32]}>
          <meshPhysicalMaterial
            color="#f1f5f9"
            emissive="#059669"
            emissiveIntensity={0.4}
            transmission={0.8}
            roughness={0.15}
            ior={1.6}
            thickness={0.5}
          />
        </Sphere>
      </group>
      
      {/* Outer Green Ring */}
      <group ref={ring1Ref}>
        <mesh>
          <torusGeometry args={[2.5, 0.02, 8, 64]} />
          <meshBasicMaterial color="#059669" transparent opacity={0.4} />
        </mesh>
      </group>
      
      {/* Outer Silver Ring */}
      <group ref={ring2Ref}>
        <mesh>
          <torusGeometry args={[2.8, 0.015, 8, 64]} />
          <meshBasicMaterial color="#94a3b8" transparent opacity={0.35} />
        </mesh>
      </group>
    </Float>
  );
}

function SideLattice({ position, color1 = "#059669", color2 = "#94a3b8" }) {
  const groupRef = useRef();
  
  // Create vertices of an octahedron structure
  const nodes = useMemo(() => [
    [0, 1.2, 0],
    [1, 0, 1],
    [-1, 0, 1],
    [-1, 0, -1],
    [1, 0, -1],
    [0, -1.2, 0]
  ], []);

  const connections = useMemo(() => [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [1, 2], [2, 3], [3, 4], [4, 1],
    [5, 1], [5, 2], [5, 3], [5, 4]
  ], []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.15;
      groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.18) * 0.15;
      groupRef.current.position.y = position[2] + Math.sin(state.clock.elapsedTime * 0.3 + position[0]) * 0.12 + position[1];
    }
  });

  return (
    <group position={[position[0], position[1], -1.5]} ref={groupRef} scale={0.65}>
      {connections.map(([a, b], idx) => (
        <Line
          key={`edge-${idx}`}
          points={[nodes[a], nodes[b]]}
          color={color2}
          lineWidth={0.8}
          transparent
          opacity={0.3}
        />
      ))}
      {nodes.map((pos, idx) => (
        <Sphere key={`node-${idx}`} args={[0.08, 16, 16]} position={pos}>
          <meshPhysicalMaterial
            color={idx % 2 === 0 ? color1 : color2}
            emissive={idx % 2 === 0 ? color1 : color2}
            emissiveIntensity={0.3}
            roughness={0.2}
          />
        </Sphere>
      ))}
    </group>
  );
}

function FloatingMolecules({ count = 35 }) {
  const group = useRef();
  
  const molecules = useMemo(() => {
    return Array.from({ length: count }).map(() => {
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(Math.random() * 2 - 1);
      const r = 5 + Math.random() * 6; // distance from center
      return {
        position: [
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi)
        ],
        scale: Math.random() * 0.08 + 0.03,
        speed: Math.random() * 0.15 + 0.05,
        color: Math.random() > 0.5 ? "#059669" : "#94a3b8"
      };
    });
  }, [count]);

  useFrame((state) => {
    if (group.current) {
      group.current.children.forEach((child, i) => {
        const mol = molecules[i];
        if (mol) {
          child.position.y += Math.sin(state.clock.elapsedTime * mol.speed + i) * 0.005;
          child.rotation.x += 0.005;
          child.rotation.y += 0.008;
        }
      });
      // Mouse Parallax
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, (state.pointer.y * Math.PI) / 8, 0.05);
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, (state.pointer.x * Math.PI) / 8, 0.05);
    }
  });

  return (
    <group ref={group}>
      {molecules.map((data, idx) => (
        <mesh key={idx} position={data.position} scale={data.scale}>
          <tetrahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial
            color={data.color}
            emissive={data.color}
            emissiveIntensity={0.4}
            wireframe
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function Background3D() {
  return (
    <div className="canvas-container">
      <Canvas camera={{ position: [0, 0, 9], fov: 50 }} gl={{ antialias: true, alpha: true }}>
        <color attach="background" args={['#ebeff3']} />
        
        {/* Lights */}
        <ambientLight intensity={0.75} color="#cbd5e1" />
        <pointLight position={[6, 8, 5]} color="#059669" intensity={30} distance={25} decay={2} />
        <pointLight position={[-6, -8, 5]} color="#94a3b8" intensity={20} distance={25} decay={2} />
        <pointLight position={[0, 0, 2]} color="#10b981" intensity={15} distance={15} decay={2} />
        
        <DnaHelix />
        <OrbitalCore />
        <FloatingMolecules count={45} />
        
        {/* 3D Side Filler Objects */}
        <SideLattice position={[-6.2, 1.8, 0]} color1="#059669" color2="#94a3b8" />
        <SideLattice position={[6.2, -1.8, 0]} color1="#0d9488" color2="#94a3b8" />
      </Canvas>
    </div>
  );
}
