import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ArrowDown, RotateCcw, Sparkles } from 'lucide-react';
import { createSleighModel } from '../three/sleighModel.js';

class SleighErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    if (this.props.onFallback) {
      this.props.onFallback();
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function createSparkleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 252, 230, 1)');
  grad.addColorStop(0.32, 'rgba(242, 193, 78, 0.92)');
  grad.addColorStop(0.68, 'rgba(212, 175, 55, 0.35)');
  grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function SleighFlightScene({ runKey, onRevealProgress, onDetailsReady, onFlightComplete }) {
  const { camera, size } = useThree();
  const sleigh = useMemo(() => createSleighModel(), []);
  const sparkleTexture = useMemo(() => createSparkleTexture(), []);
  const pointsRef = useRef();
  const stateRef = useRef({
    elapsed: 0,
    detailsShown: false,
    completed: false,
    lastTrailEmit: 0,
    cursor: 0,
  });

  const poolSize = 140;
  const sparkleData = useMemo(() => {
    const positions = new Float32Array(poolSize * 3);
    const velocities = new Float32Array(poolSize * 3);
    const life = new Float32Array(poolSize);
    const maxLife = new Float32Array(poolSize);
    for (let i = 0; i < poolSize; i++) {
      positions[i * 3 + 2] = -999;
      maxLife[i] = 1;
    }
    return { positions, velocities, life, maxLife };
  }, []);

  const trailWorld = useMemo(() => new THREE.Vector3(), []);

  const callbacksRef = useRef({ onRevealProgress, onDetailsReady, onFlightComplete });
  callbacksRef.current = { onRevealProgress, onDetailsReady, onFlightComplete };

  // Reset animation state on replay only
  useEffect(() => {
    stateRef.current = {
      elapsed: 0,
      detailsShown: false,
      completed: false,
      lastTrailEmit: 0,
      cursor: 0,
    };
    sleigh.setOpacity(1);
    callbacksRef.current.onRevealProgress(0);
  }, [runKey, sleigh]);

  // Cleanup GPU resources on unmount
  useEffect(() => {
    return () => {
      sleigh.dispose();
      sparkleTexture.dispose();
    };
  }, [sleigh, sparkleTexture]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const st = stateRef.current;
    st.elapsed += dt;
    const t = st.elapsed;

    // Responsive scale and flight span based on live viewport & camera frustum
    const isPhone = size.width < 640;
    const isTablet = size.width >= 640 && size.width < 1024;
    const sleighScale = isPhone ? 0.56 : isTablet ? 0.78 : 0.94;
    sleigh.group.scale.setScalar(sleighScale);

    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    const startX = -(halfW + 2.6 * sleighScale);
    const endX = halfW * 0.55 + 1.0;

    // Phase 1 (0s - 3.3s): Glide left-to-right across the text stage
    const sweepDur = 3.3;
    const sweepT = THREE.MathUtils.clamp(t / sweepDur, 0, 1);
    // Smooth sine ease-in-out
    const sweepEase = 0.5 - 0.5 * Math.cos(Math.PI * sweepT);
    const x = THREE.MathUtils.lerp(startX, endX, sweepEase);

    // Reveal clip-path progress synced behind the sleigh
    const revealPct = THREE.MathUtils.clamp(sweepEase * 106, 0, 106);
    callbacksRef.current.onRevealProgress(revealPct);

    if (!st.detailsShown && t >= 2.45) {
      st.detailsShown = true;
      callbacksRef.current.onDetailsReady();
    }

    // Phase 2 (3.05s - 4.15s): Gentle ascent and fade away
    const fadeStart = 3.05;
    const fadeDur = 1.1;
    const fadeT = THREE.MathUtils.clamp((t - fadeStart) / fadeDur, 0, 1);
    const fadeEase = fadeT * fadeT;

    const baseY = isPhone ? 0.25 : 0.15;
    const y = baseY + Math.sin(t * 2.5) * 0.13 + fadeEase * 2.7;
    const z = 0.4 - fadeEase * 1.6;
    const rotZ = 0.03 + fadeEase * 0.22;
    const opacity = 1 - fadeEase;

    sleigh.group.position.set(x, y, z);
    sleigh.group.rotation.z = rotZ;
    sleigh.setOpacity(opacity);

    if (sleigh.group.visible) {
      sleigh.updateGallop(t);
    }

    // Emit golden dust trail behind sleigh runners
    if (opacity > 0.2 && t - st.lastTrailEmit > (isPhone ? 0.045 : 0.028)) {
      st.lastTrailEmit = t;
      sleigh.trailEmitter.getWorldPosition(trailWorld);
      for (let n = 0; n < (isPhone ? 1 : 2); n++) {
        const idx = st.cursor;
        st.cursor = (st.cursor + 1) % poolSize;
        sparkleData.positions[idx * 3] = trailWorld.x + (Math.random() - 0.5) * 0.18;
        sparkleData.positions[idx * 3 + 1] = trailWorld.y + (Math.random() - 0.5) * 0.18;
        sparkleData.positions[idx * 3 + 2] = trailWorld.z;
        sparkleData.velocities[idx * 3] = -0.35 - Math.random() * 0.4;
        sparkleData.velocities[idx * 3 + 1] = (Math.random() - 0.5) * 0.28;
        sparkleData.velocities[idx * 3 + 2] = (Math.random() - 0.5) * 0.2;
        sparkleData.maxLife[idx] = 0.65 + Math.random() * 0.5;
        sparkleData.life[idx] = sparkleData.maxLife[idx];
      }
    }

    // Update sparkle trail particles
    if (pointsRef.current) {
      let anyAlive = false;
      const posAttr = pointsRef.current.geometry.attributes.position;
      const arr = posAttr.array;

      for (let i = 0; i < poolSize; i++) {
        if (sparkleData.life[i] > 0) {
          anyAlive = true;
          sparkleData.life[i] -= dt;
          if (sparkleData.life[i] <= 0) {
            arr[i * 3 + 2] = -999;
          } else {
            arr[i * 3] += sparkleData.velocities[i * 3] * dt;
            arr[i * 3 + 1] += sparkleData.velocities[i * 3 + 1] * dt;
            arr[i * 3 + 2] += sparkleData.velocities[i * 3 + 2] * dt;
            sparkleData.velocities[i * 3 + 1] -= 0.3 * dt;
          }
        }
      }
      posAttr.needsUpdate = true;
      pointsRef.current.material.opacity = fadeT < 1 ? 0.9 : anyAlive ? 0.65 : 0;
    }

    if (!st.completed && t >= fadeStart + fadeDur + 0.7) {
      st.completed = true;
      callbacksRef.current.onRevealProgress(106);
      callbacksRef.current.onFlightComplete();
    }
  });

  return (
    <>
      <hemisphereLight args={[0xa8c5ff, 0x161b3e, 1.0]} />
      <directionalLight position={[4.5, 6, 5.5]} intensity={1.9} color="#ffe7b8" />
      <directionalLight position={[-5, 3, -4]} intensity={0.9} color="#7aa7ff" />
      <pointLight position={[0.4, 0.2, 2.5]} intensity={1.4} color="#ffb84d" />

      <primitive object={sleigh.group} />

      <points ref={pointsRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={poolSize}
            array={sparkleData.positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.28}
          map={sparkleTexture}
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}

/**
 * Toggleable Santa Sleigh Flyover & Reveal Hero Section.
 * Placed directly beneath the top UniversityHeader and above the Invitation & Snow Globe.
 */
export default function SantaIntroSection({ onScrollToInvitation }) {
  const revealGroupRef = useRef(null);
  const [runKey, setRunKey] = useState(0);
  const [isFlying, setIsFlying] = useState(true);
  const [showDetails, setShowDetails] = useState(false);

  const setRevealProgress = useCallback((pct) => {
    if (revealGroupRef.current) {
      revealGroupRef.current.style.setProperty('--reveal-progress', `${pct}%`);
    }
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setRevealProgress(106);
      setShowDetails(true);
      setIsFlying(false);
    }
  }, []);

  const handleFallback = () => {
    setRevealProgress(106);
    setShowDetails(true);
    setIsFlying(false);
  };

  const handleReplay = () => {
    setShowDetails(false);
    setIsFlying(true);
    setRunKey((k) => k + 1);
  };

  return (
    <section
      aria-label="Santa Sleigh Christmas Intro"
      className="relative z-10 px-4 sm:px-6 lg:px-8 pt-2 pb-8 sm:pb-12"
    >
      <div className="relative max-w-5xl mx-auto min-h-[340px] sm:min-h-[410px] lg:min-h-[450px] rounded-[2rem] glass-card border border-[#D4AF37]/40 overflow-hidden flex flex-col items-center justify-center px-4 sm:px-8 py-10 sm:py-14 text-center">
        {/* Ambient Night Sky & Golden Horizon Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(212,175,55,0.14)_0%,rgba(11,61,46,0.18)_48%,transparent_78%)]"
        />

        {/* 3D Santa Sleigh Flyover Canvas */}
        {isFlying && (
          <div className="pointer-events-none absolute inset-0 z-20">
            <SleighErrorBoundary onFallback={handleFallback}>
              <Canvas
                dpr={[1, 2]}
                camera={{ position: [0, 0.2, 7.6], fov: 44 }}
                gl={{ antialias: true, alpha: true }}
              >
                <SleighFlightScene
                  runKey={runKey}
                  onRevealProgress={setRevealProgress}
                  onDetailsReady={() => setShowDetails(true)}
                  onFlightComplete={() => setIsFlying(false)}
                />
              </Canvas>
            </SleighErrorBoundary>
          </div>
        )}

        {/* Horizontally Revealed Hero Content Behind Santa */}
        <div className="relative z-10 w-full max-w-3xl mx-auto flex flex-col items-center">
          <div ref={revealGroupRef} className="sleigh-reveal-group w-full">
            <p className="font-script text-3xl sm:text-5xl text-[#F3E5AB] drop-shadow-[0_2px_16px_rgba(212,175,55,0.35)]">
              Merry Christmas
            </p>
            <h1 className="mt-1 font-script text-5xl sm:text-7xl md:text-8xl gold-shimmer-text leading-[1.08] py-1">
              Jingle &amp; Mingle
            </h1>
            <p className="mt-2 font-display italic text-xl sm:text-2xl md:text-3xl text-white/95 tracking-wide">
              A Blended Christmas
            </p>
          </div>

          {/* Date/Time Strip & Scroll Cue revealed as Santa finishes sweep */}
          <div
            className={`mt-6 flex flex-col items-center gap-4 transition-all duration-700 ${
              showDetails ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
            }`}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border-y border-[#D4AF37]/50 bg-[#091022]/65 text-[#F3E5AB] text-xs sm:text-sm font-medium tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] flex-shrink-0" />
              <span>18 December 2026 • 2.00 pm onwards</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onScrollToInvitation}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-gradient-to-r from-[#8B0000] via-[#a30c0c] to-[#8B0000] border border-[#D4AF37]/80 text-[#FFF4CC] text-sm font-medium tracking-wide shadow-gold-glow hover:scale-105 active:scale-95 transition-transform cursor-pointer"
              >
                <span>View Invitation &amp; Snow Globe</span>
                <ArrowDown className="w-4 h-4 text-[#F3E5AB] animate-bounce" />
              </button>

              {!isFlying && (
                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Replay Santa sleigh flight"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full bg-[#091022]/70 border border-[#D4AF37]/45 hover:border-[#D4AF37] text-[#F3E5AB] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Replay Santa</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
