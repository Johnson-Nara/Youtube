'use client';

import React, {
  Suspense,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Physics, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { StoryScene } from '@/types/story';

export interface StageHandle {
  getCanvas: () => HTMLCanvasElement | null;
}

interface ThreeBibleStageProps {
  scene: StoryScene;
  isPlaying: boolean;
  isSpeaking: boolean;
  isPortrait: boolean;
  getVoiceAmplitude?: () => number;
}

const _camPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _dummy = new THREE.Object3D();

const ENV_COLORS: Record<
  StoryScene['environment'],
  { sky: string; ground: string; hill: string; fog: string }
> = {
  meadow: { sky: '#BAE6FD', ground: '#4ADE80', hill: '#22C55E', fog: '#DBEAFE' },
  sea: { sky: '#7DD3FC', ground: '#0284C7', hill: '#38BDF8', fog: '#E0F2FE' },
  desert: { sky: '#FDBA74', ground: '#F59E0B', hill: '#D97706', fog: '#FEF3C7' },
  garden: { sky: '#DDD6FE', ground: '#22C55E', hill: '#15803D', fog: '#EDE9FE' },
  village: { sky: '#BFDBFE', ground: '#FDBA74', hill: '#EA580C', fog: '#FEF3C7' },
  palace: { sky: '#C4B5FD', ground: '#A78BFA', hill: '#7C3AED', fog: '#F3E8FF' },
  starry_night: { sky: '#1E1B4B', ground: '#312E81', hill: '#1E1B4B', fog: '#1E1B4B' },
};

function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function EnvironmentSetup({ fogColor }: { fogColor: string }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return (
    <>
      <color attach="background" args={[fogColor]} />
      <fog attach="fog" args={[fogColor, 12, 34]} />
      <hemisphereLight args={['#E0F2FE', '#92400E', 0.85]} />
      <directionalLight
        position={[6, 10, 6]}
        intensity={1.55}
        color="#FFF7ED"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-5, 4, -5]} intensity={0.45} color="#C4B5FD" />
    </>
  );
}

/**
 * Video ShotCraft: Smooth camera choreography using exponential damping
 */
function VideoShotCraftCamera({
  shot,
  isPlaying,
  isPortrait,
}: {
  shot: StoryScene['cameraShot'];
  isPlaying: boolean;
  isPortrait: boolean;
}) {
  const { camera } = useThree();
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    timeRef.current += isPlaying ? dt : dt * 0.25;
    const t = timeRef.current;

    const zScale = isPortrait ? 1.25 : 1.0;

    switch (shot) {
      case 'establishing':
        _camPos.set(Math.sin(t * 0.48) * 2.5, 3.05 + Math.sin(t * 0.6) * 0.14, 7.5 * zScale);
        _lookTarget.set(0, 1.15, 0);
        break;
      case 'medium_follow':
        _camPos.set(Math.sin(t * 0.72) * 1.55, 2.08 + Math.cos(t * 0.8) * 0.1, 5.1 * zScale);
        _lookTarget.set(Math.sin(t * 0.72) * 0.45, 1.38, 0);
        break;
      case 'close_up':
        _camPos.set(Math.sin(t * 0.55) * 0.72, 1.84 + Math.sin(t * 0.9) * 0.06, 3.35 * zScale);
        _lookTarget.set(0, 1.62, 0);
        break;
      case 'low_angle_hero':
        _camPos.set(-1.5 + Math.sin(t * 0.55) * 0.95, 1.12, 4.75 * zScale);
        _lookTarget.set(0, 1.55, 0);
        break;
      case 'orbit':
        _camPos.set(Math.sin(t * 0.68) * 5.4 * zScale, 2.55, Math.cos(t * 0.68) * 5.4 * zScale);
        _lookTarget.set(0, 1.22, 0);
        break;
    }

    // Fast 0.4s-feel smooth exponential transition between shots
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPos.x, 5.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPos.y, 5.5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPos.z, 5.5, dt);
    camera.lookAt(_lookTarget);
  });

  return null;
}

/**
 * ClaudeAnimationBase: Articulated procedural 3D Bible Hero
 * with continuous walking, running, praying, waving, jumping, speaking,
 * real-time audio-driven lip sync, blinking & expressive eyebrows.
 */
function AnimatedBibleCharacter({
  scene,
  isPlaying,
  isSpeaking,
  getVoiceAmplitude,
}: {
  scene: StoryScene;
  isPlaying: boolean;
  isSpeaking: boolean;
  getVoiceAmplitude?: () => number;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const mouthRef = useRef<THREE.Mesh>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftBrowRef = useRef<THREE.Mesh>(null);
  const rightBrowRef = useRef<THREE.Mesh>(null);
  const tRef = useRef(0);
  const mouthSmoothedRef = useRef(0.35);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    // Keep subtle alive idle motion even before user clicks Play
    tRef.current += isPlaying ? dt : dt * 0.35;
    const t = tRef.current;
    const action = scene.characterAction;

    if (!rootRef.current) return;

    // Root locomotion + continuous lively weight shift
    let bobY = Math.sin(t * 2.6) * 0.035;
    let posX = Math.sin(t * 0.7) * 0.14;
    const posZ = Math.cos(t * 0.5) * 0.08;
    let bodyTiltX = Math.sin(t * 1.9) * 0.03;

    if (action === 'walk') {
      posX = Math.sin(t * 1.25) * 1.25;
      bobY = Math.abs(Math.sin(t * 5.0)) * 0.08;
      rootRef.current.rotation.y = Math.cos(t * 1.25) * 0.38;
    } else if (action === 'run') {
      posX = Math.sin(t * 2.2) * 1.65;
      bobY = Math.abs(Math.sin(t * 8.8)) * 0.15;
      bodyTiltX = 0.15;
      rootRef.current.rotation.y = Math.cos(t * 2.2) * 0.56;
    } else if (action === 'jump') {
      bobY = Math.abs(Math.sin(t * 4.2)) * 0.58;
      rootRef.current.rotation.y = Math.sin(t * 1.4) * 0.3;
    } else if (action === 'shepherd') {
      posX = Math.sin(t * 0.9) * 0.85;
      bobY = Math.abs(Math.sin(t * 3.6)) * 0.05;
      rootRef.current.rotation.y = Math.sin(t * 0.9) * 0.28;
    } else {
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        Math.sin(t * 1.0) * 0.22,
        5,
        dt
      );
    }

    rootRef.current.position.set(posX, bobY, posZ);
    rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, bodyTiltX, 6, dt);

    // Legs (subtle weight shift even when standing/speaking)
    const legSpeed = action === 'run' ? 8.8 : action === 'walk' ? 5.0 : action === 'shepherd' ? 3.6 : 2.2;
    const legAmp = action === 'run' ? 0.68 : action === 'walk' ? 0.45 : action === 'shepherd' ? 0.28 : 0.06;
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.damp(
        leftLegRef.current.rotation.x,
        Math.sin(t * legSpeed) * legAmp,
        7,
        dt
      );
      rightLegRef.current.rotation.x = THREE.MathUtils.damp(
        rightLegRef.current.rotation.x,
        -Math.sin(t * legSpeed) * legAmp,
        7,
        dt
      );
    }

    // Expressive Arms (continuous storytelling gestures across every action)
    if (leftArmRef.current && rightArmRef.current) {
      let targetLX = 0;
      let targetLZ = 0.18;
      let targetRX = 0;
      let targetRZ = -0.18;

      if (action === 'pray') {
        targetLX = -0.95 + Math.sin(t * 2.2) * 0.08;
        targetLZ = -0.32;
        targetRX = -0.95 + Math.sin(t * 2.2) * 0.08;
        targetRZ = 0.32;
      } else if (action === 'wave') {
        targetLX = Math.sin(t * 2.4) * 0.16;
        targetLZ = 0.22 + Math.sin(t * 2.0) * 0.06;
        targetRX = -0.38;
        targetRZ = -2.15 + Math.sin(t * 7.8) * 0.42;
      } else if (action === 'jump') {
        targetLX = -0.45;
        targetLZ = 1.15 + Math.sin(t * 4.2) * 0.35;
        targetRX = -0.45;
        targetRZ = -1.15 - Math.sin(t * 4.2) * 0.35;
      } else if (action === 'speak' || isSpeaking) {
        targetLX = -0.48 + Math.sin(t * 3.8) * 0.24;
        targetLZ = 0.28 + Math.sin(t * 2.5) * 0.1;
        targetRX = -0.52 + Math.cos(t * 3.8) * 0.26;
        targetRZ = -0.28 - Math.cos(t * 2.5) * 0.1;
      } else if (action === 'shepherd') {
        targetLX = -Math.sin(t * legSpeed) * 0.25;
        targetLZ = 0.2;
        targetRX = -0.4 + Math.sin(t * 2.8) * 0.18;
        targetRZ = -0.24;
      } else {
        const armSwing = legAmp * 0.88;
        targetLX = -Math.sin(t * legSpeed) * armSwing;
        targetLZ = 0.18;
        targetRX = Math.sin(t * legSpeed) * armSwing;
        targetRZ = -0.18;
      }

      leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, targetLX, 8, dt);
      leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, targetLZ, 8, dt);
      rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, targetRX, 8, dt);
      rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, targetRZ, 8, dt);
    }

    // Head tilts, nods & curious turns
    if (headRef.current) {
      const headPitch =
        action === 'pray'
          ? -0.2 + Math.sin(t * 1.9) * 0.05
          : scene.emotion === 'amazed'
            ? -0.08 + Math.sin(t * 2.2) * 0.07
            : Math.sin(t * 2.4) * 0.08;
      const headYaw = Math.sin(t * 1.35) * 0.18;
      const headRoll = Math.cos(t * 1.1) * 0.07;
      headRef.current.rotation.x = THREE.MathUtils.damp(headRef.current.rotation.x, headPitch, 6, dt);
      headRef.current.rotation.y = THREE.MathUtils.damp(headRef.current.rotation.y, headYaw, 6, dt);
      headRef.current.rotation.z = THREE.MathUtils.damp(headRef.current.rotation.z, headRoll, 6, dt);
    }

    // Natural eye blinking every ~2.8s
    const blinkCycle = t % 2.8;
    const eyeScaleY = blinkCycle > 2.66 ? 0.12 : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = eyeScaleY;
      rightEyeRef.current.scale.y = eyeScaleY;
    }

    // Dynamic eyebrow emotion bounce
    if (leftBrowRef.current && rightBrowRef.current) {
      const browRaise =
        scene.emotion === 'amazed' || scene.emotion === 'joyful'
          ? 0.115 + Math.sin(t * 3.0) * 0.012
          : scene.emotion === 'curious'
            ? 0.11 + Math.sin(t * 2.2) * 0.015
            : 0.1;
      leftBrowRef.current.position.y = browRaise;
      rightBrowRef.current.position.y = scene.emotion === 'curious' ? browRaise + 0.015 : browRaise;
    }

    // Real-time audio-driven lip sync
    if (mouthRef.current) {
      const amp = getVoiceAmplitude ? getVoiceAmplitude() : 0;
      const talking = isPlaying && (isSpeaking || action === 'speak' || amp > 0.03);
      const targetOpen = talking
        ? amp > 0.03
          ? 0.35 + amp * 1.65
          : 0.4 + Math.abs(Math.sin(t * 14)) * 1.2
        : 0.28 + Math.sin(t * 2) * 0.05;
      mouthSmoothedRef.current = THREE.MathUtils.damp(mouthSmoothedRef.current, targetOpen, 20, dt);
      mouthRef.current.scale.y = mouthSmoothedRef.current;
      mouthRef.current.scale.x = 1 + (mouthSmoothedRef.current - 0.35) * 0.18;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* Ground contact shadow disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.62, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.22} depthWrite={false} />
      </mesh>

      {/* Left & Right Legs (bottom-center grounded) */}
      <group ref={leftLegRef} position={[-0.18, 0.52, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.28, 6, 12]} />
          <meshStandardMaterial color="#D97706" roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.46, 0.06]} castShadow>
          <boxGeometry args={[0.18, 0.09, 0.28]} />
          <meshStandardMaterial color="#78350F" roughness={0.85} />
        </mesh>
      </group>

      <group ref={rightLegRef} position={[0.18, 0.52, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.28, 6, 12]} />
          <meshStandardMaterial color="#D97706" roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.46, 0.06]} castShadow>
          <boxGeometry args={[0.18, 0.09, 0.28]} />
          <meshStandardMaterial color="#78350F" roughness={0.85} />
        </mesh>
      </group>

      {/* Torso Tunic */}
      <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.42, 0.92, 16]} />
        <meshStandardMaterial color={scene.tunicColor} roughness={0.62} />
      </mesh>

      {/* Sash Belt */}
      <mesh position={[0, 0.88, 0]} castShadow>
        <cylinderGeometry args={[0.33, 0.35, 0.14, 16]} />
        <meshStandardMaterial color={scene.sashColor} roughness={0.45} metalness={0.15} />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.36, 1.28, 0]}>
        <mesh position={[-0.08, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.085, 0.34, 6, 12]} />
          <meshStandardMaterial color={scene.tunicColor} roughness={0.65} />
        </mesh>
        <mesh position={[-0.08, -0.46, 0]} castShadow>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color="#FDBA74" roughness={0.55} />
        </mesh>
      </group>

      {/* Right Arm + Prop */}
      <group ref={rightArmRef} position={[0.36, 1.28, 0]}>
        <mesh position={[0.08, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.085, 0.34, 6, 12]} />
          <meshStandardMaterial color={scene.tunicColor} roughness={0.65} />
        </mesh>
        <mesh position={[0.08, -0.46, 0]} castShadow>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color="#FDBA74" roughness={0.55} />
        </mesh>

        {/* Hero Hand Prop */}
        {scene.propType === 'staff' && (
          <mesh position={[0.14, -0.2, 0.12]} castShadow>
            <cylinderGeometry args={[0.032, 0.038, 1.65, 10]} />
            <meshStandardMaterial color="#78350F" roughness={0.85} />
          </mesh>
        )}
        {scene.propType === 'lantern' && (
          <mesh position={[0.14, -0.58, 0.1]} castShadow>
            <octahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial
              color="#FDE047"
              emissive="#F59E0B"
              emissiveIntensity={1.2}
              roughness={0.2}
            />
          </mesh>
        )}
        {scene.propType === 'harp' && (
          <mesh position={[0.16, -0.35, 0.14]} rotation={[0, 0.4, 0]} castShadow>
            <torusGeometry args={[0.18, 0.035, 8, 18, Math.PI * 1.4]} />
            <meshStandardMaterial color="#FBBF24" metalness={0.8} roughness={0.22} />
          </mesh>
        )}
      </group>

      {/* Head & Facial Expressions */}
      <group ref={headRef} position={[0, 1.72, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.32, 20, 20]} />
          <meshStandardMaterial color="#FDBA74" roughness={0.55} />
        </mesh>

        {/* Hair / Headpiece */}
        <mesh position={[0, 0.1, -0.03]} castShadow>
          <sphereGeometry args={[0.33, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#451A03" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.15, 0]} rotation={[0.12, 0, 0]}>
          <torusGeometry args={[0.29, 0.04, 8, 20]} />
          <meshStandardMaterial color={scene.sashColor} roughness={0.4} />
        </mesh>

        {/* Eyes */}
        <mesh ref={leftEyeRef} position={[-0.1, 0.02, 0.28]}>
          <sphereGeometry args={[0.042, 10, 10]} />
          <meshStandardMaterial color="#1E1B2E" roughness={0.2} />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.1, 0.02, 0.28]}>
          <sphereGeometry args={[0.042, 10, 10]} />
          <meshStandardMaterial color="#1E1B2E" roughness={0.2} />
        </mesh>

        {/* Expressive Eyebrows */}
        <mesh
          ref={leftBrowRef}
          position={[-0.1, 0.1, 0.29]}
          rotation={[0, 0, scene.emotion === 'brave' ? -0.25 : 0.12]}
        >
          <boxGeometry args={[0.09, 0.022, 0.02]} />
          <meshStandardMaterial color="#451A03" />
        </mesh>
        <mesh
          ref={rightBrowRef}
          position={[0.1, 0.1, 0.29]}
          rotation={[0, 0, scene.emotion === 'brave' ? 0.25 : -0.12]}
        >
          <boxGeometry args={[0.09, 0.022, 0.02]} />
          <meshStandardMaterial color="#451A03" />
        </mesh>

        {/* Lip-sync Mouth */}
        <mesh ref={mouthRef} position={[0, -0.11, 0.285]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color="#9A3412" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Cute Lamb Companion inside Rapier Physics RigidBody
 */
function PhysicsLamb({ isPlaying }: { isPlaying: boolean }) {
  const lambRef = useRef<THREE.Group>(null);
  const tRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (isPlaying) tRef.current += dt;
    if (lambRef.current) {
      lambRef.current.position.y = Math.abs(Math.sin(tRef.current * 2.6)) * 0.12;
      lambRef.current.rotation.y = Math.sin(tRef.current * 0.9) * 0.25 - 0.35;
    }
  });

  return (
    <RigidBody colliders="ball" restitution={0.5} position={[1.55, 0.8, 0.35]}>
      <group ref={lambRef}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <sphereGeometry args={[0.28, 14, 14]} />
          <meshStandardMaterial color="#FFFBEB" roughness={0.9} />
        </mesh>
        <mesh position={[-0.18, 0.38, 0.12]} castShadow>
          <sphereGeometry args={[0.15, 12, 12]} />
          <meshStandardMaterial color="#78350F" roughness={0.7} />
        </mesh>
        <mesh position={[0.15, 0.32, -0.08]} castShadow>
          <sphereGeometry args={[0.18, 12, 12]} />
          <meshStandardMaterial color="#FEF3C7" roughness={0.9} />
        </mesh>
      </group>
    </RigidBody>
  );
}

/**
 * PixelFX: InstancedMesh Particle System (sunbeams, fireflies, sparkles, water_spray, manna_glow, rainbow_mist)
 */
function PixelFXParticles({
  effect,
  isPlaying,
}: {
  effect: StoryScene['particleEffect'];
  isPlaying: boolean;
}) {
  const count = 48;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const tRef = useRef(0);

  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 37) % 100) / 10 - 5,
        y: ((i * 53) % 45) / 10 + 0.4,
        z: ((i * 29) % 80) / 10 - 4,
        speed: 0.4 + (i % 5) * 0.22,
        phase: i * 0.7,
      })),
    []
  );

  const color =
    effect === 'water_spray'
      ? '#BAE6FD'
      : effect === 'rainbow_mist'
        ? '#F472B6'
        : effect === 'fireflies'
          ? '#FDE047'
          : '#FCD34D';

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const dt = Math.min(delta, 0.05);
    if (isPlaying) tRef.current += dt;
    const t = tRef.current;

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const y = ((s.y + t * s.speed) % 4.6) + 0.3;
      const x = s.x + Math.sin(t * 1.5 + s.phase) * 0.35;
      const scale = 0.045 + Math.abs(Math.sin(t * 2.5 + s.phase)) * 0.05;
      _dummy.position.set(x, y, s.z);
      _dummy.scale.setScalar(scale);
      _dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, _dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.4}
        roughness={0.2}
      />
    </instancedMesh>
  );
}

/**
 * Stylized Biblical Olive Tree (composite trunk + 3 canopies)
 */
function OliveTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.24, 1.8, 10]} />
        <meshStandardMaterial color="#78350F" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.0, 0]} castShadow>
        <dodecahedronGeometry args={[0.82, 1]} />
        <meshStandardMaterial color="#16A34A" roughness={0.8} />
      </mesh>
      <mesh position={[-0.45, 1.75, 0.2]} castShadow>
        <dodecahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#22C55E" roughness={0.82} />
      </mesh>
      <mesh position={[0.45, 1.8, -0.15]} castShadow>
        <dodecahedronGeometry args={[0.52, 1]} />
        <meshStandardMaterial color="#15803D" roughness={0.85} />
      </mesh>
    </group>
  );
}

function BiblicalScenery({ scene }: { scene: StoryScene }) {
  const palette = ENV_COLORS[scene.environment];
  const showRainbow = scene.particleEffect === 'rainbow_mist' || scene.propType === 'rainbow';

  return (
    <group>
      {/* Extended Outdoor Ground */}
      <RigidBody type="fixed" restitution={0.2}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <circleGeometry args={[28, 48]} />
          <meshStandardMaterial color={palette.ground} roughness={0.88} />
        </mesh>
      </RigidBody>

      {/* Distant Natural Hills */}
      <mesh position={[-6.5, 0.9, -7.5]} receiveShadow>
        <sphereGeometry args={[4.5, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color={palette.hill} roughness={0.92} />
      </mesh>
      <mesh position={[6.8, 1.1, -8.5]} receiveShadow>
        <sphereGeometry args={[5.2, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color={palette.hill} roughness={0.92} />
      </mesh>

      {/* Olive Trees & Natural Perimeter */}
      <OliveTree position={[-3.6, 0, -2.8]} />
      <OliveTree position={[4.1, 0, -3.5]} />
      <OliveTree position={[-5.4, 0, 1.4]} />

      {/* Decorative Stone Pillars for Palace / Village */}
      {(scene.environment === 'palace' || scene.environment === 'village') && (
        <group position={[0, 0, -3.8]}>
          <mesh position={[-2.2, 1.4, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.28, 2.8, 12]} />
            <meshStandardMaterial color="#FDE68A" roughness={0.65} />
          </mesh>
          <mesh position={[2.2, 1.4, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.28, 2.8, 12]} />
            <meshStandardMaterial color="#FDE68A" roughness={0.65} />
          </mesh>
          <mesh position={[0, 2.9, 0]} castShadow>
            <boxGeometry args={[5.2, 0.38, 0.7]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.55} />
          </mesh>
        </group>
      )}

      {/* Promise Rainbow Arch */}
      {showRainbow && (
        <group position={[0, 0.5, -5.5]}>
          {['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#8B5CF6'].map((col, idx) => (
            <mesh key={col} position={[0, 0, -idx * 0.02]}>
              <torusGeometry args={[4.4 - idx * 0.2, 0.09, 10, 48, Math.PI]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.35} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

export const ThreeBibleStage = forwardRef<StageHandle, ThreeBibleStageProps>(
  function ThreeBibleStage(
    { scene, isPlaying, isSpeaking, isPortrait, getVoiceAmplitude },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [mounted, setMounted] = useState(false);
    const [isSoftwareGl, setIsSoftwareGl] = useState(false);
    const [contextLost, setContextLost] = useState(false);

    useEffect(() => {
      setIsSoftwareGl(detectSoftwareGl());
      setMounted(true);
    }, []);

    useImperativeHandle(ref, () => ({
      getCanvas: () => containerRef.current?.querySelector('canvas') ?? null,
    }));

    const palette = ENV_COLORS[scene.environment];

    return (
      <div
        ref={containerRef}
        className="relative h-full w-full overflow-hidden bg-slate-950"
      >
        {!mounted ? (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-violet-950 to-slate-950 text-xs font-medium text-violet-200">
            Loading 3D Stage...
          </div>
        ) : contextLost ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-violet-900 to-slate-950 p-6 text-center text-white">
            <p className="text-base font-semibold">3D Preview Paused</p>
            <p className="mt-1 text-xs text-violet-200">
              WebGL context is recovering. Click Play to resume animation.
            </p>
          </div>
        ) : (
          <Canvas
            shadows={!isSoftwareGl}
            dpr={isSoftwareGl ? 1 : [1, 2]}
            camera={{ position: [0, 2.4, isPortrait ? 7.2 : 5.8], fov: isPortrait ? 48 : 44 }}
            gl={{
              preserveDrawingBuffer: true,
              antialias: !isSoftwareGl,
              powerPreference: 'high-performance',
            }}
            onCreated={({ gl }) => {
              gl.outputColorSpace = THREE.SRGBColorSpace;
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.1;
              gl.domElement.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setContextLost(true);
              });
              gl.domElement.addEventListener('webglcontextrestored', () => {
                setContextLost(false);
              });
            }}
          >
            <EnvironmentSetup fogColor={palette.fog} />
            <VideoShotCraftCamera
              shot={scene.cameraShot}
              isPlaying={isPlaying}
              isPortrait={isPortrait}
            />
            <Suspense fallback={null}>
              <Physics gravity={[0, -9.81, 0]}>
                <BiblicalScenery scene={scene} />
                <AnimatedBibleCharacter
                  scene={scene}
                  isPlaying={isPlaying}
                  isSpeaking={isSpeaking}
                  getVoiceAmplitude={getVoiceAmplitude}
                />
                <PhysicsLamb isPlaying={isPlaying} />
              </Physics>
              <PixelFXParticles effect={scene.particleEffect} isPlaying={isPlaying} />
            </Suspense>
          </Canvas>
        )}
      </div>
    );
  }
);
