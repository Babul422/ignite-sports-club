import React, { Component, useEffect, useRef, useState } from 'react';
import { Canvas, extend, useFrame } from '@react-three/fiber';
import { Float, OrbitControls, shaderMaterial } from '@react-three/drei';
import { Color, DoubleSide } from 'three';
import { FootballModel } from './intro/FootballModel';
import { CricketBallModel } from './intro/CricketBallModel';
import { BasketballModel } from './intro/BasketballModel';
import { ShuttlecockModel } from './intro/ShuttlecockModel';

export type DisciplineId =
  | 'football'
  | 'cricket'
  | 'basketball'
  | 'badminton'
  | 'volleyball'
  | 'chess'
  | 'kabaddi';

const HAS_3D_MODEL: Record<DisciplineId, boolean> = {
  football: true,
  cricket: true,
  basketball: true,
  badminton: true,
  volleyball: false,
  chess: false,
  kabaddi: false,
};

interface Disciplines3DStageProps {
  activeSport: DisciplineId;
  sportLabel: string;
  sportTag: string;
}

const EmberPedestalMaterial = shaderMaterial(
  {
    uTime: 0,
    uColor: new Color('#C5794B'),
    uCoreColor: new Color('#EDE3DA'),
  },
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  `
    uniform float uTime;
    uniform vec3 uColor;
    uniform vec3 uCoreColor;
    varying vec2 vUv;

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered) * 2.0;
      float angle = atan(centered.y, centered.x);

      float ring1 = smoothstep(0.14, 0.0, abs(dist - 0.68 + sin(angle * 3.0 + uTime * 1.1) * 0.015));
      float ring2 = smoothstep(0.08, 0.0, abs(dist - 0.44 + cos(angle * 2.0 - uTime * 0.8) * 0.012));
      float coreGlow = smoothstep(0.65, 0.0, dist) * 0.28;
      float pulse = 0.78 + 0.22 * sin(uTime * 1.6);

      vec3 col = mix(uColor, uCoreColor, ring1 * 0.45) * (ring1 * 0.75 + ring2 * 0.45 + coreGlow) * pulse;
      float alpha = clamp((ring1 * 0.75 + ring2 * 0.42 + coreGlow) * smoothstep(1.0, 0.72, dist), 0.0, 0.85);

      gl_FragColor = vec4(col, alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
);

const EmberPedestal = extend(EmberPedestalMaterial);

const ForgePedestal: React.FC = () => {
  const matRef = useRef<InstanceType<typeof EmberPedestalMaterial>>(null);

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uTime += Math.min(delta, 0.1);
    }
  });

  return (
    <mesh position={[0, -1.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.4, 3.4, 1, 1]} />
      <EmberPedestal
        ref={matRef}
        key={EmberPedestalMaterial.key}
        transparent
        depthWrite={false}
        side={DoubleSide}
      />
    </mesh>
  );
};

interface StageErrorBoundaryState {
  hasError: boolean;
}

class StageErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  StageErrorBoundaryState
> {
  state: StageErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): StageErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export const Disciplines3DStage: React.FC<Disciplines3DStageProps> = ({
  activeSport,
  sportLabel,
  sportTag,
}) => {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const has3DModel = HAS_3D_MODEL[activeSport];

  const fallbackView = (
    <div
      className="discipline-stage-fallback"
      role="img"
      aria-label={`${sportLabel} — ${sportTag} showcase`}
    >
      <div className="stage-fallback-ring" aria-hidden="true" />
      <span className="stage-fallback-kicker">{sportTag}</span>
      <strong className="stage-fallback-title">{sportLabel}</strong>
      <span className="stage-fallback-sub">
        {has3DModel ? 'IGNITE VARSITY EQUIPMENT' : 'IGNITE OFFICIAL DISCIPLINE • 2D SHOWCASE'}
      </span>
    </div>
  );

  if (reducedMotion) {
    return <div className="discipline-3d-viewport">{fallbackView}</div>;
  }

  return (
    <div className="discipline-3d-viewport">
      <StageErrorBoundary fallback={fallbackView}>
        <div
          className="discipline-canvas-layer"
          style={{
            opacity: has3DModel ? 1 : 0,
            pointerEvents: has3DModel ? 'auto' : 'none',
          }}
          aria-hidden={!has3DModel}
        >
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0.25, 4.15], fov: 38 }}
            gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
          >
            <ambientLight intensity={0.45} color="#EDE3DA" />
            <directionalLight position={[4, 5, 4]} intensity={2.2} color="#EDE3DA" />
            <pointLight position={[-3.5, 2, -2.5]} intensity={14} color="#C5794B" distance={14} />
            <pointLight position={[2.5, -2, 2]} intensity={8} color="#5D3827" distance={10} />

            <Float speed={1.4} rotationIntensity={0.22} floatIntensity={0.32}>
              <group visible={activeSport === 'football'}>
                <FootballModel scale={1.08} glowIntensity={0.85} />
              </group>
              <group visible={activeSport === 'cricket'}>
                <CricketBallModel scale={1.15} glowIntensity={0.85} />
              </group>
              <group visible={activeSport === 'basketball'}>
                <BasketballModel scale={1.04} glowIntensity={0.85} />
              </group>
              <group visible={activeSport === 'badminton'}>
                <ShuttlecockModel scale={0.85} glowIntensity={0.85} />
              </group>
            </Float>

            <ForgePedestal />

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              minPolarAngle={Math.PI / 3}
              maxPolarAngle={(2 * Math.PI) / 3}
            />
          </Canvas>
        </div>
      </StageErrorBoundary>

      {!has3DModel && <div className="discipline-stage-2d-overlay">{fallbackView}</div>}

      <div className="discipline-stage-hud">
        <span className="stage-hud-sport">{sportLabel}</span>
        <span className="stage-hud-hint">
          {has3DModel ? 'DRAG TO INSPECT' : '2D FORGE SHOWCASE'}
        </span>
      </div>
    </div>
  );
};

export default Disciplines3DStage;
