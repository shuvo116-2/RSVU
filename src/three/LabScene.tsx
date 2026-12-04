import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { HERO_LAB_STATIONS, type LabStationId } from '../lib/config';
import { createLabMaterials } from './materials';
import {
  buildAutonomousRover,
  buildElectronicsWorkbench,
  buildHumanoidPrototype,
  buildIndustrialRoboticArm,
  buildLabEnvironmentArchitecture,
} from './models';

export interface LabSceneProps {
  activeStation: LabStationId;
  onSelectStation: (id: LabStationId) => void;
  onNavigateSection: (sectionId: string) => void;
  onSceneReady?: () => void;
}

interface StationCameraPose {
  position: [number, number, number];
  target: [number, number, number];
  anchor: [number, number, number];
}

const STATION_CAMERAS: Record<LabStationId, StationCameraPose> = {
  entrance: {
    position: [0.45, 3.05, 7.6],
    target: [0, 1.35, -1.2],
    anchor: [0, 2.95, 0],
  },
  electronics: {
    position: [-1.15, 1.95, -2.1],
    target: [-0.85, 1.05, -4.3],
    anchor: [-0.85, 1.85, -4.1],
  },
  assembly: {
    position: [2.25, 2.35, 2.85],
    target: [0, 1.65, 0],
    anchor: [0, 2.95, 0],
  },
  prototype: {
    position: [0.0, 2.25, 4.25],
    target: [0.0, 1.25, -1.4],
    anchor: [2.4, 1.55, -1.2],
  },
  control: {
    position: [0.55, 2.05, -1.55],
    target: [0.35, 1.45, -4.55],
    anchor: [0.65, 2.05, -4.55],
  },
};

function detectSoftwareOrLimitedWebGL(): { supported: boolean; isSoftware: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftware: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return {
      supported: true,
      isSoftware: /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu),
    };
  } catch {
    return { supported: false, isSoftware: true };
  }
}

class SceneErrorBoundary extends Component<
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

interface LabWorldProps {
  activeStation: LabStationId;
  hoveredStation: LabStationId | null;
  setHoveredStation: (id: LabStationId | null) => void;
  onSelectStation: (id: LabStationId) => void;
  markerRef: RefObject<HTMLButtonElement | null>;
  isMobile: boolean;
  isSoftwareGl: boolean;
  onReady?: () => void;
}

function LabWorld({
  activeStation,
  hoveredStation,
  setHoveredStation,
  onSelectStation,
  markerRef,
  isMobile,
  isSoftwareGl,
  onReady,
}: LabWorldProps) {
  const { gl, camera, pointer, size } = useThree();

  const assemblies = useMemo(() => {
    const mats = createLabMaterials(gl, isSoftwareGl);
    const arm = buildIndustrialRoboticArm(mats);
    const humanoid = buildHumanoidPrototype(mats);
    const rover = buildAutonomousRover(mats);
    const workbench = buildElectronicsWorkbench(mats);
    const arch = buildLabEnvironmentArchitecture(mats, isMobile || isSoftwareGl ? 80 : 220);
    return { mats, arm, humanoid, rover, workbench, arch };
  }, [gl, isMobile, isSoftwareGl]);

  useEffect(() => {
    onReady?.();
    return () => {
      assemblies.mats.dispose();
      [
        assemblies.arm.root,
        assemblies.humanoid.root,
        assemblies.rover.root,
        assemblies.workbench,
        assemblies.arch.archGroup,
      ].forEach((grp) => {
        grp.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
            (obj as THREE.Mesh).geometry?.dispose();
          }
        });
      });
    };
  }, [assemblies, onReady]);

  const lookTargetRef = useRef(new THREE.Vector3(...STATION_CAMERAS.entrance.target));
  const desiredPosRef = useRef(new THREE.Vector3(...STATION_CAMERAS.entrance.position));
  const desiredLookRef = useRef(new THREE.Vector3(...STATION_CAMERAS.entrance.target));
  const projectedVecRef = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();

    // Articulated 6-DOF Robotic Arm joint hierarchy
    const { arm, humanoid, rover, arch } = assemblies;
    arm.armTurret.rotation.y = Math.sin(t * 0.42) * 0.68;
    arm.armShoulder.rotation.z = -0.24 + Math.sin(t * 0.65) * 0.18;
    arm.armElbow.rotation.z = 0.72 + Math.cos(t * 0.75) * 0.22;
    arm.armWrist.rotation.y = t * 0.82;
    const gripOffset = 0.11 + Math.sin(t * 1.4) * 0.03;
    arm.gripperLeft.position.x = -gripOffset;
    arm.gripperRight.position.x = gripOffset;
    arm.hologramRing.rotation.z = t * 0.28;

    // Humanoid subtle scan
    humanoid.humanoidHead.rotation.y = Math.sin(t * 0.55) * 0.28;
    humanoid.humanoidArmL.rotation.x = Math.sin(t * 0.7) * 0.08;
    humanoid.humanoidArmR.rotation.x = -Math.sin(t * 0.7) * 0.08;

    // Rover LiDAR sweep
    rover.roverLidar.rotation.y = t * 2.4;
    rover.roverGroup.rotation.y = Math.sin(t * 0.28) * 0.22;

    // Dust drift
    arch.dustPoints.rotation.y = t * 0.025;

    // Smooth camera interpolation between the 5 stations + subtle mouse parallax
    const pose = STATION_CAMERAS[activeStation];
    const parallaxScale = activeStation === 'entrance' ? 0.42 : 0.18;
    desiredPosRef.current.set(
      pose.position[0] + pointer.x * parallaxScale,
      pose.position[1] + pointer.y * (parallaxScale * 0.55),
      pose.position[2],
    );
    desiredLookRef.current.set(...pose.target);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPosRef.current.x, 3.6, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPosRef.current.y, 3.6, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPosRef.current.z, 3.6, dt);

    lookTargetRef.current.x = THREE.MathUtils.damp(
      lookTargetRef.current.x,
      desiredLookRef.current.x,
      4.0,
      dt,
    );
    lookTargetRef.current.y = THREE.MathUtils.damp(
      lookTargetRef.current.y,
      desiredLookRef.current.y,
      4.0,
      dt,
    );
    lookTargetRef.current.z = THREE.MathUtils.damp(
      lookTargetRef.current.z,
      desiredLookRef.current.z,
      4.0,
      dt,
    );
    camera.lookAt(lookTargetRef.current);

    // Project active station 3D anchor onto screen-space DOM overlay (avoids drei Html nested createRoot)
    const markerEl = markerRef.current;
    if (markerEl && size.width > 0 && size.height > 0) {
      const markerStation = hoveredStation || activeStation;
      const anchor = STATION_CAMERAS[markerStation].anchor;
      projectedVecRef.current.set(anchor[0], anchor[1], anchor[2]).project(camera);
      const inFront = projectedVecRef.current.z > -1 && projectedVecRef.current.z < 1;
      const rawX = (projectedVecRef.current.x * 0.5 + 0.5) * size.width;
      const rawY = (-projectedVecRef.current.y * 0.5 + 0.5) * size.height;
      const clampedX = Math.min(Math.max(rawX, 130), size.width - 130);
      const clampedY = Math.min(Math.max(rawY, 96), size.height - 135);
      markerEl.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      markerEl.style.opacity = inFront ? '1' : '0';
    }
  });

  const bindHover = (station: LabStationId) => ({
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      setHoveredStation(station);
    },
    onPointerOut: () => {
      document.body.style.cursor = 'auto';
      setHoveredStation(null);
    },
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onSelectStation(station);
    },
  });

  return (
    <>
      <color attach="background" args={['#05080D']} />
      <fogExp2 attach="fog" args={['#05080D', 0.045]} />

      <hemisphereLight args={['#8ED6FF', '#0B121C', 0.7]} />
      <directionalLight
        position={[5, 8.5, 6]}
        intensity={2.1}
        color="#FFF4E6"
        castShadow={!isSoftwareGl}
        shadow-mapSize={[isMobile ? 1024 : 2048, isMobile ? 1024 : 2048]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-6, 4.5, -5.5]} intensity={1.35} color="#00D9FF" />
      <pointLight position={[0, 2.8, -3.2]} intensity={1.8} distance={12} color="#00D9FF" />

      {/* Local procedural IBL reflection rig (no external HDR network calls) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#FFFFFF"
          position={[0, 6, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#00D9FF"
          position={[-6, 3, -4]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[8, 2.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#A1AFBD"
          position={[6, 2.5, 3]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[6, 2, 1]}
        />
      </Environment>

      <primitive object={assemblies.arch.archGroup} />

      <group {...bindHover('assembly')}>
        <primitive object={assemblies.arm.root} />
      </group>

      {!isMobile && (
        <group {...bindHover('prototype')}>
          <primitive object={assemblies.humanoid.root} />
        </group>
      )}

      <group {...bindHover('prototype')}>
        <primitive object={assemblies.rover.root} />
      </group>

      <group {...bindHover('electronics')}>
        <primitive object={assemblies.workbench} />
      </group>

      {/* Interactive Control Desk hit volume over the dual telemetry monitors */}
      <mesh position={[0.25, 1.52, -4.65]} {...bindHover('control')} visible={false}>
        <boxGeometry args={[2.5, 0.95, 0.45]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {!isMobile && !isSoftwareGl && (
        <ContactShadows position={[0, 0.01, -1]} opacity={0.45} scale={16} blur={2.2} far={6} />
      )}

      <Sparkles
        count={isMobile ? 25 : 65}
        scale={[12, 4, 10]}
        size={1.4}
        speed={0.25}
        opacity={0.35}
        color="#00D9FF"
      />

      {!isMobile && !isSoftwareGl && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.28} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur />
        </EffectComposer>
      )}
    </>
  );
}

export function LabScene({
  activeStation,
  onSelectStation,
  onNavigateSection,
  onSceneReady,
}: LabSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const markerRef = useRef<HTMLButtonElement | null>(null);
  const [hoveredStation, setHoveredStation] = useState<LabStationId | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
  );

  const webglCheck = useMemo(() => detectSoftwareOrLimitedWebGL(), []);
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Pause rendering when off-screen or tab is hidden
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 },
    );
    io.observe(el);

    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    if (!webglCheck.supported || prefersReducedMotion) {
      onSceneReady?.();
    }
  }, [webglCheck.supported, prefersReducedMotion, onSceneReady]);

  const activeMeta = HERO_LAB_STATIONS.find((s) => s.id === (hoveredStation || activeStation));
  const useStaticFallback = !webglCheck.supported || prefersReducedMotion;

  const staticFallback = (
    <div className="relative h-full w-full bg-[#05080D]">
      <img
        src="/src/assets/images/hero_robotics_lab_overview_1796388789576.jpg"
        alt="Robotics Society of Varendra University Engineering Laboratory"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#05080D]/90 via-[#05080D]/55 to-transparent"
      />
    </div>
  );

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-[#05080D]">
      {useStaticFallback ? (
        staticFallback
      ) : (
        <SceneErrorBoundary fallback={staticFallback}>
          <Canvas
            shadows={!webglCheck.isSoftware}
            dpr={isMobile ? [1, 1.5] : [1, 2]}
            frameloop={isVisible && tabVisible ? 'always' : 'never'}
            camera={{ fov: 46, near: 0.1, far: 60, position: [0.45, 3.05, 7.6] }}
            gl={{
              antialias: !webglCheck.isSoftware && !isMobile,
              powerPreference: 'high-performance',
            }}
          >
            <Suspense fallback={null}>
              <LabWorld
                activeStation={activeStation}
                hoveredStation={hoveredStation}
                setHoveredStation={setHoveredStation}
                onSelectStation={onSelectStation}
                markerRef={markerRef}
                isMobile={isMobile}
                isSoftwareGl={webglCheck.isSoftware}
                onReady={onSceneReady}
              />
            </Suspense>
          </Canvas>
        </SceneErrorBoundary>
      )}

      {/* Contrast Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#05080D]/90 via-[#05080D]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#05080D] via-[#05080D]/60 to-transparent"
      />

      {/* Screen-Projected 3D Station Hotspot (rendered in main React tree, zero nested roots) */}
      {!useStaticFallback && !isMobile && activeMeta && (
        <button
          ref={markerRef}
          type="button"
          onClick={() => onNavigateSection(activeMeta.targetSection)}
          style={{ opacity: 0, left: 0, top: 0 }}
          className="absolute z-10 hidden whitespace-nowrap rounded border border-[#00D9FF]/60 bg-[#05080D]/90 px-3 py-1.5 text-left shadow-lg transition-opacity duration-150 hover:bg-[#090F18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] lg:block"
        >
          <span className="block font-mono-tech text-[10px] text-[#00D9FF]">
            {activeMeta.index} · {activeMeta.name}
          </span>
          <span className="block text-[11px] font-medium text-[#F5F8FC]">
            {activeMeta.targetLabel} →
          </span>
        </button>
      )}
    </div>
  );
}
