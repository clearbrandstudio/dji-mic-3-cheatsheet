import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { HardwareFocus, LedMode, MicSettings } from '../data/cheatsheet';
import { createOledCanvas, drawOledScreen } from './oledTexture';

interface Mic3StageProps {
  ledMode: LedMode;
  focus: HardwareFocus;
  settings: MicSettings;
  motionPaused: boolean;
  reducedMotion: boolean;
  onSelectFocus: (focus: HardwareFocus) => void;
}

const LED_HEX: Record<LedMode, string> = {
  green: '#10b981',
  blue: '#3b82f6',
  red: '#ef4444',
  yellow: '#eab308',
};

const CAMERA_VANTAGES: Record<
  HardwareFocus,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  kit: { pos: [0.35, 2.35, 5.2], target: [0, 0.25, 0] },
  tx: { pos: [-2.25, 1.45, 2.75], target: [-1.45, 0.45, 0.35] },
  rx: { pos: [0.25, 1.75, 2.85], target: [0.2, 0.35, 0.45] },
  case: { pos: [2.65, 2.15, 3.35], target: [1.55, 0.38, -0.35] },
};

function CameraRig({
  focus,
  reducedMotion,
}: {
  focus: HardwareFocus;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const isTransitioning = useRef(true);

  useEffect(() => {
    const v = CAMERA_VANTAGES[focus];
    targetPos.set(...v.pos);
    targetLook.set(...v.target);
    isTransitioning.current = true;
    if (reducedMotion) {
      camera.position.copy(targetPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(targetLook);
        controlsRef.current.update();
      }
      isTransitioning.current = false;
    }
  }, [focus, reducedMotion, camera, targetPos, targetLook]);

  useFrame((_, rawDelta) => {
    if (!isTransitioning.current) return;
    const dt = Math.min(rawDelta, 0.05);
    const alpha = 1 - Math.exp(-5.2 * dt);
    camera.position.lerp(targetPos, alpha);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLook, alpha);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(targetPos) < 0.015) {
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      minDistance={2.2}
      maxDistance={7.4}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2 - 0.08}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

function TransmitterTX({
  ledMode,
  isFocused,
  settings,
  onClick,
  motionPaused,
  reducedMotion,
}: {
  ledMode: LedMode;
  isFocused: boolean;
  settings: MicSettings;
  onClick: () => void;
  motionPaused: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ledMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const linkBtnMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ledColor = useMemo(() => new THREE.Color(LED_HEX[ledMode]), [ledMode]);
  const elapsedRef = useRef(0);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (!motionPaused && !reducedMotion) {
      elapsedRef.current += dt;
      if (groupRef.current) {
        groupRef.current.position.y = 0.56 + Math.sin(elapsedRef.current * 1.4) * 0.035;
      }
    }
    if (ledMatRef.current) {
      ledMatRef.current.color.copy(ledColor);
      ledMatRef.current.emissive.copy(ledColor);
      // Yellow blinks gently (~1.2Hz, well under WCAG 3Hz threshold); solid for others
      if (ledMode === 'yellow' && !reducedMotion) {
        const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsedRef.current * 5.2));
        ledMatRef.current.emissiveIntensity = pulse * 3.4;
      } else {
        ledMatRef.current.emissiveIntensity = 2.6;
      }
    }
    if (linkBtnMatRef.current) {
      linkBtnMatRef.current.emissiveIntensity = isFocused ? 0.85 : 0.12;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[-1.5, 0.56, 0.45]}
      rotation={[0, 0.34, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Matte dark-titanium transmitter body (lifted albedo so bevels separate cleanly from obsidian stage) */}
      <RoundedBox args={[0.92, 1.12, 0.38]} radius={0.1} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#2b3342" roughness={0.34} metalness={0.42} />
      </RoundedBox>

      {/* Subtle brushed-aluminum edge chamfer trim */}
      <RoundedBox args={[0.94, 1.14, 0.14]} radius={0.08} smoothness={3} position={[0, 0, 0]}>
        <meshStandardMaterial color="#465266" roughness={0.28} metalness={0.78} />
      </RoundedBox>

      {/* Front machined dark-glass acoustic face plate */}
      <RoundedBox args={[0.76, 0.96, 0.04]} radius={0.06} smoothness={3} position={[0, 0, 0.185]}>
        <meshStandardMaterial color="#181e29" roughness={0.2} metalness={0.62} />
      </RoundedBox>

      {/* Top metallic capsule grille ring */}
      <mesh position={[0, 0.59, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.23, 0.1, 24]} />
        <meshStandardMaterial color="#67758c" roughness={0.26} metalness={0.86} />
      </mesh>
      {/* Capsule acoustic mesh cap */}
      <mesh position={[0, 0.645, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.025, 24]} />
        <meshStandardMaterial color="#364052" roughness={0.5} metalness={0.55} />
      </mesh>

      {/* Hardware Status LED Lens (front face upper right) */}
      <mesh position={[0.24, 0.32, 0.21]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshStandardMaterial
          ref={ledMatRef}
          color={LED_HEX[ledMode]}
          emissive={LED_HEX[ledMode]}
          emissiveIntensity={2.6}
          toneMapped={false}
        />
      </mesh>

      {/* Internal 32-bit Float Recording Mini Indicator (upper left) */}
      <mesh position={[-0.24, 0.32, 0.21]}>
        <boxGeometry args={[0.12, 0.032, 0.02]} />
        <meshStandardMaterial
          color={settings.float32 ? '#ef4444' : '#333b48'}
          emissive={settings.float32 ? '#ef4444' : '#000000'}
          emissiveIntensity={settings.float32 ? 1.8 : 0}
          toneMapped={false}
        />
      </mesh>

      {/* Side Power Button (left edge) */}
      <mesh position={[-0.475, 0.18, 0]}>
        <boxGeometry args={[0.05, 0.2, 0.12]} />
        <meshStandardMaterial color="#3c4556" roughness={0.3} metalness={0.75} />
      </mesh>

      {/* Side Linking Button (right edge — highlights in TX focus) */}
      <mesh position={[0.475, -0.08, 0]}>
        <boxGeometry args={[0.055, 0.22, 0.12]} />
        <meshStandardMaterial
          ref={linkBtnMatRef}
          color="#f59e0b"
          emissive="#f59e0b"
          emissiveIntensity={0.12}
          roughness={0.35}
          metalness={0.6}
        />
      </mesh>

      {/* Rear magnetic spring clip */}
      <RoundedBox args={[0.52, 0.78, 0.08]} radius={0.03} smoothness={2} position={[0, -0.04, -0.23]}>
        <meshStandardMaterial color="#252c38" roughness={0.32} metalness={0.82} />
      </RoundedBox>
    </group>
  );
}

function ReceiverRX({
  settings,
  ledMode,
  onClick,
  motionPaused,
  reducedMotion,
}: {
  settings: MicSettings;
  ledMode: LedMode;
  onClick: () => void;
  motionPaused: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { canvas, texture } = useMemo(() => createOledCanvas(), []);
  const phaseRef = useRef(0);
  const frameSkipRef = useRef(0);

  useEffect(() => {
    drawOledScreen(canvas, settings, ledMode, phaseRef.current, reducedMotion);
    texture.needsUpdate = true;
  }, [canvas, texture, settings, ledMode, reducedMotion]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (!motionPaused && !reducedMotion) {
      phaseRef.current += dt;
      frameSkipRef.current += 1;
      // Redraw OLED meter smoothly at ~20fps for ultra-low CPU overhead
      if (frameSkipRef.current % 3 === 0) {
        drawOledScreen(canvas, settings, ledMode, phaseRef.current, false);
        texture.needsUpdate = true;
      }
      if (groupRef.current) {
        groupRef.current.position.y = 0.44 + Math.sin(phaseRef.current * 1.15 + 1.1) * 0.025;
      }
    }
  });

  return (
    <group
      ref={groupRef}
      position={[0.2, 0.44, 0.55]}
      rotation={[-0.24, -0.08, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Receiver main chassis */}
      <RoundedBox args={[1.64, 0.9, 0.44]} radius={0.09} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#27303e" roughness={0.32} metalness={0.48} />
      </RoundedBox>

      {/* Recessed OLED bezel */}
      <RoundedBox args={[1.44, 0.72, 0.03]} radius={0.04} smoothness={2} position={[-0.04, 0, 0.215]}>
        <meshStandardMaterial color="#10141c" roughness={0.14} metalness={0.78} />
      </RoundedBox>

      {/* Live OLED Display Plane */}
      <mesh position={[-0.04, 0, 0.233]}>
        <planeGeometry args={[1.34, 0.65]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>

      {/* Right-side tactile rotary encoder dial */}
      <mesh position={[0.86, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.11, 24]} />
        <meshStandardMaterial color="#68768c" roughness={0.26} metalness={0.88} />
      </mesh>

      {/* Side 3.5mm TRS OUT & Headphone ports */}
      <mesh position={[-0.825, 0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 0.04, 16]} />
        <meshStandardMaterial color="#0a0c10" roughness={0.5} metalness={0.8} />
      </mesh>
      <mesh position={[-0.825, -0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 0.04, 16]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.35} metalness={0.7} />
      </mesh>

      {/* Bottom cold-shoe / phone adapter mount rail */}
      <RoundedBox args={[0.72, 0.09, 0.32]} radius={0.02} smoothness={2} position={[0, -0.47, -0.02]}>
        <meshStandardMaterial color="#272e3a" roughness={0.35} metalness={0.78} />
      </RoundedBox>
    </group>
  );
}

function ChargingCase({
  isOpen,
  onClick,
  reducedMotion,
}: {
  isOpen: boolean;
  onClick: () => void;
  reducedMotion: boolean;
}) {
  const lidRef = useRef<THREE.Group>(null);

  useFrame((_, rawDelta) => {
    if (!lidRef.current) return;
    const targetRotX = isOpen ? -1.15 : 0;
    if (reducedMotion) {
      lidRef.current.rotation.x = targetRotX;
    } else {
      const dt = Math.min(rawDelta, 0.05);
      lidRef.current.rotation.x = THREE.MathUtils.lerp(
        lidRef.current.rotation.x,
        targetRotX,
        1 - Math.exp(-6.5 * dt)
      );
    }
  });

  return (
    <group
      position={[1.75, 0.42, -0.55]}
      rotation={[0, -0.46, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Lower anodized case body */}
      <RoundedBox args={[1.82, 0.62, 0.92]} radius={0.11} smoothness={4} position={[0, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#2a3342" roughness={0.34} metalness={0.5} />
      </RoundedBox>

      {/* Subtle brushed-metal seam band so lid/base divide reads crisply */}
      <mesh position={[0, 0.305, 0]}>
        <boxGeometry args={[1.83, 0.025, 0.93]} />
        <meshStandardMaterial color="#5c6a80" roughness={0.28} metalness={0.82} />
      </mesh>

      {/* Internal bay highlight visible when lid opens */}
      <mesh position={[0, 0.318, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.56, 0.68]} />
        <meshStandardMaterial color="#131822" roughness={0.55} metalness={0.35} />
      </mesh>

      {/* Front charge status LED strip (4 tiny green indicators) */}
      {[-0.21, -0.07, 0.07, 0.21].map((x, idx) => (
        <mesh key={idx} position={[x, 0.06, 0.466]}>
          <boxGeometry args={[0.075, 0.028, 0.015]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Hinged top lid pivoting around rear seam */}
      <group ref={lidRef} position={[0, 0.31, -0.44]}>
        <RoundedBox args={[1.82, 0.22, 0.92]} radius={0.09} smoothness={4} position={[0, 0.11, 0.44]} castShadow>
          <meshStandardMaterial color="#333e50" roughness={0.3} metalness={0.56} />
        </RoundedBox>
      </group>
    </group>
  );
}

function StudioScene({
  ledMode,
  focus,
  settings,
  motionPaused,
  reducedMotion,
  onSelectFocus,
}: Mic3StageProps) {
  const turntableRef = useRef<THREE.Group>(null);

  useFrame((_, rawDelta) => {
    if (!turntableRef.current || motionPaused || reducedMotion) return;
    if (focus === 'kit') {
      const dt = Math.min(rawDelta, 0.05);
      turntableRef.current.rotation.y += dt * 0.14;
    } else {
      const dt = Math.min(rawDelta, 0.05);
      turntableRef.current.rotation.y = THREE.MathUtils.lerp(
        turntableRef.current.rotation.y,
        0,
        1 - Math.exp(-4.5 * dt)
      );
    }
  });

  return (
    <>
      <ambientLight intensity={0.48} color="#dce6f7" />
      <directionalLight position={[4, 6.5, 5]} intensity={1.85} color="#fff7ec" castShadow />
      <directionalLight position={[-5.5, 4, -3.5]} intensity={2.1} color="#b9d4ff" />
      <directionalLight position={[0, 2.5, -5.5]} intensity={1.25} color="#ffd9a3" />

      {/* Procedural studio softbox IBL (zero network dependency, strong rim separation) */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3.4} position={[0, 5.5, 2.5]} scale={[9, 2.8, 1]} color="#fff7eb" rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={2.6} position={[-5.5, 2.5, 1.5]} scale={[5, 3.5, 1]} color="#a9cbfa" rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={2.2} position={[5.5, 2.5, -1]} scale={[5, 3.5, 1]} color="#f8c87a" rotation={[0, -Math.PI / 2, 0]} />
        <Lightformer form="ring" intensity={1.8} position={[0, 1.5, -5]} scale={[6, 6, 1]} color="#d0dff5" />
      </Environment>

      <group ref={turntableRef}>
        <TransmitterTX
          ledMode={ledMode}
          isFocused={focus === 'tx'}
          settings={settings}
          onClick={() => onSelectFocus('tx')}
          motionPaused={motionPaused}
          reducedMotion={reducedMotion}
        />
        <ReceiverRX
          settings={settings}
          ledMode={ledMode}
          onClick={() => onSelectFocus('rx')}
          motionPaused={motionPaused}
          reducedMotion={reducedMotion}
        />
        <ChargingCase
          isOpen={focus === 'case'}
          onClick={() => onSelectFocus('case')}
          reducedMotion={reducedMotion}
        />

        {/* Subtle matte hardware plinth disk with faint anodized rim ring */}
        <mesh position={[0.1, -0.04, 0.1]} receiveShadow>
          <cylinderGeometry args={[3.2, 3.35, 0.08, 48]} />
          <meshStandardMaterial color="#1a212e" roughness={0.68} metalness={0.28} />
        </mesh>
        <mesh position={[0.1, 0.002, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.16, 3.21, 64]} />
          <meshBasicMaterial color="#4b5a73" transparent opacity={0.45} />
        </mesh>
      </group>

      <ContactShadows position={[0, 0.005, 0]} opacity={0.62} scale={8} blur={2.4} far={3.2} />
      <CameraRig focus={focus} reducedMotion={reducedMotion} />
    </>
  );
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function Mic3Stage(props: Mic3StageProps) {
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    // Check WebGL availability cleanly & trigger defensive resize for R3F Canvas sizing
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
    const timer = window.setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 80);
    return () => window.clearTimeout(timer);
  }, []);

  const fallback = (
    <div className="stage-fallback" role="img" aria-label="DJI Mic 3 interactive hardware schematic">
      <div className="stage-fallback-unit">
        <span className={`led-pill led-${props.ledMode}`} aria-hidden="true" />
        <p className="stage-fallback-title">DJI Mic 3 Transmitter + Receiver</p>
        <p className="stage-fallback-meta">
          {props.settings.lossless ? '48kHz / 24-bit Lossless' : 'Standard wireless'}
        </p>
        <p className="stage-fallback-meta">
          {props.settings.float32 ? '32-bit Float backup ON' : 'Internal backup OFF'}
        </p>
      </div>
    </div>
  );

  if (!webglOk) return fallback;

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0.35, 2.35, 5.2], fov: 35, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        className="mic3-canvas"
      >
        <StudioScene {...props} />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
