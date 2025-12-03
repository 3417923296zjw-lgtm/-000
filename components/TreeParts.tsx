
import React, { useMemo, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Instance, Instances, Float, Sparkles, Text, Billboard, useTexture } from '@react-three/drei';
import { THEME_COLORS, OrnamentColor } from '../types';

// --- Constants & Configuration ---
const TREE_HEIGHT = 10;
const BASE_RADIUS = 4;
const BRANCH_COUNT = 900;
const GIFT_COUNT = 8;

// --- Helper: Random Range ---
const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;

// --- Helper: Lerp ---
const lerp = (start: number, end: number, t: number) => start * (1 - t) + end * t;

// --- Component: Luxurious Foliage (The Tree) ---
export const TreeGeometry = ({ magicMode }: { magicMode: boolean }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Generate data for branches
  const branchData = useMemo(() => {
    const data = [];
    for (let i = 0; i < BRANCH_COUNT; i++) {
      const t = i / BRANCH_COUNT; 
      const angle = i * 2.399; // Golden angle
      
      const radius = BASE_RADIUS * (1 - t) * randomRange(0.85, 1.15); 
      const y = (t * TREE_HEIGHT) - (TREE_HEIGHT / 2);
      
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      
      const rotX = 0.3 + t * 0.4; 
      const rotY = -angle; 
      
      // Scale branches
      const scale = (1 - t * 0.5) * randomRange(0.8, 1.3);

      data.push({ pos: [x, y, z], rot: [rotX, rotY, 0], scale });
    }
    return data;
  }, []);

  useFrame((state, delta) => {
    if (groupRef.current) {
        // Dissolve Effect: Shrink solid tree when magicMode is active
        const targetScale = magicMode ? 0.01 : 1;
        const currentScale = groupRef.current.scale.x;
        const newScale = lerp(currentScale, targetScale, delta * 2);
        
        groupRef.current.scale.setScalar(newScale);
        
        // Hide if too small to save draw calls
        groupRef.current.visible = newScale > 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      <Instances range={BRANCH_COUNT}>
        <coneGeometry args={[0.8, 2.5, 4]} /> 
        {/* Upgrade to Physical Material for better shine */}
        <meshPhysicalMaterial 
            color={THEME_COLORS.emerald} 
            roughness={0.4} 
            metalness={0.1}
            clearcoat={0.5} // Waxy pine needle look
            clearcoatRoughness={0.2}
            reflectivity={0.5}
        />
        
        {branchData.map((d, i) => (
          <Instance
            key={i}
            position={d.pos as [number, number, number]}
            rotation={d.rot as [number, number, number]}
            scale={[d.scale, d.scale, d.scale * 0.5]} 
          />
        ))}
      </Instances>
    </group>
  );
};

// --- Component: Particle Phantom Tree (The "Magic" State) ---
export const ParticlePhantomTree = ({ magicMode }: { magicMode: boolean }) => {
    const count = 3000;
    const pointsRef = useRef<THREE.Points>(null);

    // Generate points in the volume of the tree cone
    const positions = useMemo(() => {
        const arr = new Float32Array(count * 3);
        for(let i=0; i<count; i++) {
            const h = Math.random() * TREE_HEIGHT; // 0 to 10
            const y = h - TREE_HEIGHT/2;
            const t = h / TREE_HEIGHT; // 0 (bottom) to 1 (top)
            
            const maxR = BASE_RADIUS * (1 - t);
            const r = Math.sqrt(Math.random()) * maxR; // Uniform distribution in circle
            const theta = Math.random() * Math.PI * 2;
            
            arr[i*3] = Math.cos(theta) * r;
            arr[i*3+1] = y;
            arr[i*3+2] = Math.sin(theta) * r;
        }
        return arr;
    }, []);

    useFrame((state) => {
        if (!pointsRef.current) return;
        
        const material = pointsRef.current.material as THREE.PointsMaterial;
        
        if (magicMode) {
             // Fade in
             material.opacity = lerp(material.opacity, 1, 0.05);
             material.size = lerp(material.size, 0.15, 0.05);
             
             // Swirl effect
             pointsRef.current.rotation.y += 0.005;
             
             // Gentle breathing
             const s = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
             pointsRef.current.scale.setScalar(s);
        } else {
             // Fade out
             material.opacity = lerp(material.opacity, 0, 0.1);
             material.size = lerp(material.size, 0, 0.1);
        }
    });

    return (
        <points ref={pointsRef}>
            <bufferGeometry>
                <bufferAttribute 
                    attach="attributes-position" 
                    count={count} 
                    array={positions} 
                    itemSize={3} 
                />
            </bufferGeometry>
            <pointsMaterial 
                color={THEME_COLORS.gold} 
                transparent 
                opacity={0} 
                size={0} 
                sizeAttenuation={true} 
                blending={THREE.AdditiveBlending}
                depthWrite={false}
            />
        </points>
    );
};

// --- Component: Luxury Ribbon Garland ---
export const Garland = ({ colorTheme, magicMode }: { colorTheme: OrnamentColor, magicMode: boolean }) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const curve = useMemo(() => {
        const points = [];
        const turns = 6;
        const pointsPerTurn = 20;
        
        for (let i = 0; i <= turns * pointsPerTurn; i++) {
            const t = i / (turns * pointsPerTurn);
            const angle = t * Math.PI * 2 * turns;
            const radius = (BASE_RADIUS + 0.3) * (1 - t); 
            const height = (t * TREE_HEIGHT) - (TREE_HEIGHT / 2) + 0.5;
            
            points.push(new THREE.Vector3(
                Math.cos(angle) * radius,
                height,
                Math.sin(angle) * radius
            ));
        }
        return new THREE.CatmullRomCurve3(points);
    }, []);

    useFrame((state, delta) => {
        if (meshRef.current) {
             const targetOpacity = magicMode ? 0 : 1;
             const mat = meshRef.current.material as THREE.MeshStandardMaterial;
             mat.opacity = lerp(mat.opacity, targetOpacity, delta * 2);
             meshRef.current.visible = mat.opacity > 0.01;
        }
    });

    return (
        <mesh ref={meshRef} position={[0,0,0]}>
            <tubeGeometry args={[curve, 128, 0.25, 8, false]} />
            <meshStandardMaterial 
                color={THEME_COLORS[colorTheme]}
                metalness={0.9}
                roughness={0.2}
                transparent
            />
        </mesh>
    );
};

// --- Component: Interactive Surprise Gifts ---
const SURPRISE_WORDS = ["WEALTH", "JOY", "ZJW", "LOVE", "LUXURY", "GLORY", "STYLE", "HOPE"];

const GiftBox = ({ position, rotation, color }: { position: [number, number, number], rotation: [number, number, number], color: string }) => {
    const [opened, setOpened] = useState(false);
    const [hovered, setHovered] = useState(false);
    const boxRef = useRef<THREE.Group>(null);
    const word = useMemo(() => SURPRISE_WORDS[Math.floor(Math.random() * SURPRISE_WORDS.length)], []);

    const handleClick = (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (!opened) setOpened(true);
    };

    useFrame((state) => {
        if (boxRef.current && opened) {
             boxRef.current.position.y += 0.02;
             boxRef.current.rotation.y += 0.05;
             if (boxRef.current.scale.x > 0) {
                 const s = Math.max(0, boxRef.current.scale.x - 0.01);
                 boxRef.current.scale.set(s, s, s);
             }
        }
        
        // Hover breathing
        if (boxRef.current && hovered && !opened) {
            boxRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 4) * 0.05;
        }
    });

    return (
        <group position={position} rotation={rotation} onClick={handleClick} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
            <group ref={boxRef} position={[0,0,0]}>
                <mesh castShadow receiveShadow>
                    <boxGeometry args={[1.2, 1.2, 1.2]} />
                    <meshPhysicalMaterial 
                        color={color} 
                        metalness={0.2} 
                        roughness={0.1} 
                        clearcoat={1} 
                        clearcoatRoughness={0.1}
                    />
                </mesh>
                <mesh position={[0, 0, 0]} scale={[1.01, 1.01, 1.01]}>
                    <boxGeometry args={[0.2, 1.2, 1.22]} />
                    <meshStandardMaterial color="#FFF" metalness={0.1} />
                </mesh>
                <mesh position={[0, 0, 0]} scale={[1.01, 1.01, 1.01]}>
                    <boxGeometry args={[1.22, 1.2, 0.2]} />
                    <meshStandardMaterial color="#FFF" metalness={0.1} />
                </mesh>
                <mesh position={[0, 0.6, 0]} rotation={[0, Math.PI/4, 0]}>
                     <torusKnotGeometry args={[0.2, 0.05, 64, 8]} />
                     <meshStandardMaterial color="#FFF" />
                </mesh>
                
                {hovered && !opened && (
                     <Billboard position={[0, 1.5, 0]}>
                        <Text fontSize={0.3} color="#FFF" font="https://fonts.gstatic.com/s/cinzel/v11/8vIJ7ww63mVu7gt79PT7.woff">
                            UNWRAP
                        </Text>
                     </Billboard>
                )}
            </group>

            {opened && (
                <>
                    <Sparkles count={50} scale={3} size={4} speed={0.4} opacity={1} color="#FFF" />
                    <Billboard position={[0, 2, 0]}>
                        <Text 
                            fontSize={0.8} 
                            color={THEME_COLORS.gold} 
                            font="https://fonts.gstatic.com/s/cinzel/v11/8vIJ7ww63mVu7gt79PT7.woff"
                        >
                            {word}
                            <meshStandardMaterial emissive={THEME_COLORS.gold} emissiveIntensity={2} toneMapped={false} />
                        </Text>
                    </Billboard>
                </>
            )}
        </group>
    );
}

export const GiftsUnderTree = ({ magicMode }: { magicMode: boolean }) => {
    const groupRef = useRef<THREE.Group>(null);
    const gifts = useMemo(() => {
        const items = [];
        const colors = ["#600000", "#0a0a0a", "#013020", "#B8860B", "#4A403A"];
        for (let i = 0; i < GIFT_COUNT; i++) {
            const angle = (i / GIFT_COUNT) * Math.PI * 2 + Math.random();
            const r = randomRange(3.5, 5.5);
            items.push({ 
                pos: [Math.cos(angle) * r, -TREE_HEIGHT/2 + 0.6, Math.sin(angle) * r] as [number, number, number], 
                rot: [0, Math.random() * Math.PI, 0] as [number, number, number],
                color: colors[i % colors.length]
            });
        }
        return items;
    }, []);

    useFrame((_, delta) => {
        if(groupRef.current) {
             const targetScale = magicMode ? 0 : 1;
             groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 2);
        }
    });

    return (
        <group ref={groupRef}>
            {gifts.map((g, i) => (
                <GiftBox key={i} position={g.pos} rotation={g.rot} color={g.color} />
            ))}
        </group>
    )
}

// --- Component: Ornaments ---
export const Ornaments = ({ colorTheme, lightsOn, magicMode }: { colorTheme: OrnamentColor; lightsOn: boolean; magicMode: boolean }) => {
  const count = 150;
  const groupRef = useRef<THREE.Group>(null);
  
  const data = useMemo(() => {
    return new Array(count).fill(0).map((_, i) => {
      const t = i / count;
      const angle = t * Math.PI * 25; 
      const radius = (BASE_RADIUS * 0.9) * (1 - t); 
      const y = (t * TREE_HEIGHT) - (TREE_HEIGHT / 2);
      
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      
      return { 
          position: [x, y, z] as [number, number, number], 
          scale: Math.random() * 0.2 + 0.15 
      };
    });
  }, []);

  useFrame((state, delta) => {
      if(groupRef.current) {
          if (magicMode) {
              // Explode Effect
              groupRef.current.children.forEach((child, i) => {
                  const noise = Math.sin(state.clock.elapsedTime + i);
                  child.position.x += noise * 0.05;
                  child.position.y += 0.05;
                  child.scale.multiplyScalar(0.95); // Shrink away
              });
              // Fade out whole group
              groupRef.current.scale.lerp(new THREE.Vector3(0,0,0), delta);
          } else {
              // Reset (Ideally this would be smarter, but for now we just scale back up)
              groupRef.current.scale.lerp(new THREE.Vector3(1,1,1), delta * 2);
          }
      }
  })

  const colorHex = THEME_COLORS[colorTheme];

  return (
    <group ref={groupRef}>
      <Instances range={count}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial
          color={colorHex}
          roughness={0.1}
          metalness={1}
          clearcoat={1}
          clearcoatRoughness={0.1}
          envMapIntensity={2}
        />
        {data.map((props, i) => (
          <Instance key={i} position={props.position} scale={props.scale} />
        ))}
      </Instances>

      {/* Fairy Lights */}
      {lightsOn && (
         <Instances range={count}>
         <sphereGeometry args={[0.08, 16, 16]} />
         <meshStandardMaterial
           emissive="#ffcc77"
           emissiveIntensity={3}
           toneMapped={false}
           color="#ffcc77"
         />
         {data.map((props, i) => (
           <Instance 
            key={`light-${i}`} 
            position={[props.position[0] * 0.9, props.position[1] + 0.15, props.position[2] * 0.9]} 
           />
         ))}
       </Instances>
      )}
    </group>
  );
};

// --- Component: 3D ZJW Text ---
export const SignatureText = ({ magicMode }: { magicMode: boolean }) => {
    return (
        <group position={[0, -4.5, 4]}>
            <Float speed={2} rotationIntensity={0.2} floatIntensity={0.2}>
                <Text
                    font="https://fonts.gstatic.com/s/cinzel/v11/8vIJ7ww63mVu7gt79PT7.woff"
                    fontSize={1.2}
                    letterSpacing={0.2}
                    textAlign="center"
                    position={[0, 0, 0]}
                    rotation={[-0.2, 0, 0]}
                >
                    ZJW
                    <meshStandardMaterial
                         color={THEME_COLORS.gold}
                         emissive={THEME_COLORS.gold}
                         emissiveIntensity={0.8}
                         metalness={1}
                         roughness={0.2}
                    />
                </Text>
            </Float>
             {/* Magic Mode Extra Text */}
             {magicMode && (
                 <group position={[0, 10, 0]}>
                    <Sparkles scale={12} count={200} size={5} color={THEME_COLORS.gold} />
                 </group>
             )}
        </group>
    )
}

// --- Component: Star Topper ---
export const StarTopper = ({ magicMode }: { magicMode: boolean }) => {
  const meshRef = useRef<THREE.Group>(null);
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
      
      // Pulse effect
      const s = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.1;
      const targetScale = magicMode ? 0 : 1;
      
      // If magic mode, shrink away, otherwise pulse
      if (magicMode) {
          meshRef.current.scale.lerp(new THREE.Vector3(0,0,0), delta * 2);
      } else {
          meshRef.current.scale.set(s,s,s);
      }
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <group ref={meshRef} position={[0, TREE_HEIGHT / 2 + 0.5, 0]}>
        <mesh castShadow>
          <icosahedronGeometry args={[0.8, 0]} />
          <meshStandardMaterial
            color={THEME_COLORS.gold}
            emissive={THEME_COLORS.gold}
            emissiveIntensity={2}
            toneMapped={false}
          />
          <pointLight intensity={3} distance={10} color="#ffeebb" decay={2} />
        </mesh>
        
        {/* Rays */}
        {[0, 1, 2].map(i => (
             <mesh key={i} rotation={[0, 0, (Math.PI/3) * i]}>
                <boxGeometry args={[0.1, 2.5, 0.1]} />
                <meshStandardMaterial color={THEME_COLORS.gold} emissive={THEME_COLORS.gold} emissiveIntensity={2} />
             </mesh>
        ))}

        <mesh>
          <sphereGeometry args={[1.2, 32, 32]} />
          <meshBasicMaterial color={THEME_COLORS.gold} transparent opacity={0.2} />
        </mesh>
      </group>
    </Float>
  );
};

// --- Component: Ambient Magic ---
export const FloatingDust = ({ magicMode }: { magicMode: boolean }) => {
    return (
        <Sparkles 
            count={magicMode ? 2000 : 300} // Increase particles in magic mode
            scale={[15, 20, 15]}
            size={magicMode ? 4 : 5}
            speed={magicMode ? 1.5 : 0.2}
            opacity={magicMode ? 0.8 : 0.6}
            color={magicMode ? "#FFD700" : "#FFF"} // Gold in magic mode
        />
    )
}
