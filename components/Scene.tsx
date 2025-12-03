
import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, PresentationControls, ContactShadows, Text } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise, TiltShift2 } from '@react-three/postprocessing';
import * as THREE from 'three';
import { TreeGeometry, Ornaments, StarTopper, FloatingDust, Garland, GiftsUnderTree, ParticlePhantomTree, SignatureText } from './TreeParts';
import { AppState, THEME_COLORS } from '../types';

interface SceneContentProps {
  appState: AppState;
}

const SceneContent: React.FC<SceneContentProps> = ({ appState }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Gentle auto rotation slow luxury feel
      groupRef.current.rotation.y += delta * 0.08;
    }
  });

  return (
    <>
      {/* --- Cinematic Lighting Setup --- */}
      <ambientLight intensity={0.2} color="#ffffff" />
      
      {/* Key Light - Warm Gold - Moves slightly */}
      <spotLight
        position={[15, 15, 10]}
        angle={0.25}
        penumbra={1}
        intensity={4}
        color="#ffeebb"
        castShadow
        shadow-bias={-0.0001}
      />
      
      {/* Fill Light - Cool Emerald Tone */}
      <pointLight position={[-10, 5, -10]} intensity={2} color="#003322" />
      
      {/* Rim Light - Sharp Highlight for edges */}
      <spotLight
        position={[0, 10, -10]}
        angle={0.6}
        penumbra={0.5}
        intensity={6}
        color="#D4AF37"
      />
      
      {/* "God Ray" Volumetric Simulation (Cone of light) */}
      <mesh position={[0, 8, 0]} rotation={[0,0,0]}>
        <cylinderGeometry args={[0.1, 8, 20, 32, 1, true]} />
        <meshBasicMaterial 
            color="#FFF8E7" 
            transparent 
            opacity={0.03} 
            side={THREE.DoubleSide} 
            blending={THREE.AdditiveBlending} 
            depthWrite={false}
        />
      </mesh>

      {/* Main Object Group */}
      <group ref={groupRef} position={[0, -3.5, 0]}>
        {/* The Solid Tree Components */}
        <TreeGeometry magicMode={appState.magicMode} />
        <Garland colorTheme={appState.ornamentColor} magicMode={appState.magicMode} />
        <Ornaments colorTheme={appState.ornamentColor} lightsOn={appState.lightsOn} magicMode={appState.magicMode} />
        <StarTopper magicMode={appState.magicMode} />
        <GiftsUnderTree magicMode={appState.magicMode} />
        
        {/* The Phantom Particle Tree */}
        <ParticlePhantomTree magicMode={appState.magicMode} />
        
        <FloatingDust magicMode={appState.magicMode} />
        <SignatureText magicMode={appState.magicMode} />

        {/* Luxurious Reflection on Floor */}
        <ContactShadows 
            resolution={1024} 
            scale={30} 
            blur={2.5} 
            opacity={0.5} 
            far={10} 
            color="#000000" 
        />
      </group>

      {/* Floating Merry Christmas Text in Scene (Behind tree) */}
      <Text
        font="https://fonts.gstatic.com/s/cinzel/v11/8vIJ7ww63mVu7gt79PT7.woff"
        fontSize={3}
        position={[0, 0, -8]}
        color={THEME_COLORS.gold}
        anchorX="center"
        anchorY="middle"
        fillOpacity={0.1}
      >
        MERRY CHRISTMAS
      </Text>

      {/* High Quality Environment for metal reflections */}
      <Environment preset="city" environmentIntensity={0.6} />
    </>
  );
};

interface SceneProps {
  appState: AppState;
}

const Scene: React.FC<SceneProps> = ({ appState }) => {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 1, 15], fov: 40 }}
      dpr={[1, 2]} 
      gl={{ 
        antialias: false, 
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
        stencil: false,
        depth: true
      }}
    >
      <color attach="background" args={['#050505']} />
      
      <fog attach="fog" args={['#050505', 8, 40]} />

      <PresentationControls
        global
        snap={true}
        rotation={[0, 0, 0]}
        polar={[-Math.PI / 12, Math.PI / 6]} 
        azimuth={[-Math.PI / 4, Math.PI / 4]} 
      >
        <SceneContent appState={appState} />
      </PresentationControls>

      <EffectComposer enableNormalPass={false}>
        <Bloom 
            luminanceThreshold={1.1} // Only very bright things glow
            mipmapBlur 
            intensity={0.8} 
            radius={0.6}
        />
        <Noise opacity={0.04} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
        <TiltShift2 blur={0.03} />
      </EffectComposer>
    </Canvas>
  );
};

export default Scene;
