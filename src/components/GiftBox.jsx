import React, { Component, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Gift, Sparkles } from 'lucide-react';

/**
 * Error boundary so Three.js WebGL issues never crash the page.
 */
class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Creates a soft feathered radial shadow texture for the floor beneath the gift box.
 */
function createShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
  grad.addColorStop(0, 'rgba(3, 6, 15, 0.72)');
  grad.addColorStop(0.55, 'rgba(5, 10, 22, 0.35)');
  grad.addColorStop(1, 'rgba(5, 10, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}
/**
 * Creates a soft radial glow texture for golden sparkle particles.
 */
function createSparkleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 252, 230, 1)');
  grad.addColorStop(0.28, 'rgba(243, 229, 171, 0.92)');
  grad.addColorStop(0.6, 'rgba(212, 175, 55, 0.4)');
  grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * Miniature Christmas tree decoration around the gift box.
 */
function MiniPine({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 0.24, 10]} />
        <meshStandardMaterial color="#4a2815" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <coneGeometry args={[0.34, 0.52, 14]} />
        <meshStandardMaterial color="#0B3D2E" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <coneGeometry args={[0.25, 0.44, 14]} />
        <meshStandardMaterial color="#0f4f3c" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.92, 0]}>
        <coneGeometry args={[0.16, 0.32, 14]} />
        <meshStandardMaterial color="#14634c" roughness={0.65} />
      </mesh>
      {/* Tiny golden star tip */}
      <mesh position={[0, 1.11, 0]}>
        <octahedronGeometry args={[0.055, 0]} />
        <meshStandardMaterial
          color="#F3E5AB"
          emissive="#D4AF37"
          emissiveIntensity={1.6}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

/**
 * 3D Christmas Present + Untying Ribbon + Hinged Lid + Golden Sparkle Burst.
 */
function GiftBoxScene({ isOpening, isHovered, onBoxClick }) {
  const rootRef = useRef();
  const lidPivotRef = useRef();
  const bowGroupRef = useRef();
  const sideRibbonsRef = useRef();
  const innerLightRef = useRef();
  const burstPointsRef = useRef();
  const fairyLightsRef = useRef();
  const openStartRef = useRef(null);

  const sparkleTexture = useMemo(() => createSparkleTexture(), []);
  const shadowTexture = useMemo(() => createShadowTexture(), []);

  // Precompute golden sparkle burst particle attributes
  const particleData = useMemo(() => {
    const count = 160;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const goldPalette = [
      new THREE.Color('#FFF4CC'),
      new THREE.Color('#D4AF37'),
      new THREE.Color('#FFD27D'),
    ];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 0.65;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = 0.2 + Math.random() * 0.35;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      const outward = 0.7 + Math.random() * 1.9;
      velocities[i * 3] = Math.cos(angle) * outward;
      velocities[i * 3 + 1] = 1.8 + Math.random() * 2.8;
      velocities[i * 3 + 2] = Math.sin(angle) * outward;

      const c = goldPalette[i % goldPalette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { count, positions, velocities, colors };
  }, []);

  // Glowing fairy bulbs circling the gift base
  const fairyBulbs = useMemo(() => {
    const bulbs = [];
    const total = 14;
    for (let i = 0; i < total; i++) {
      const angle = (i / total) * Math.PI * 2;
      const r = 2.15 + (i % 2) * 0.22;
      bulbs.push({
        x: Math.cos(angle) * r,
        y: -0.74,
        z: Math.sin(angle) * r,
        color: i % 3 === 0 ? '#FF5A5A' : i % 3 === 1 ? '#FFE599' : '#58D68D',
        phase: i * 0.6,
      });
    }
    return bulbs;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    // Gentle idle floating & pointer-aware tilt before opening
    if (rootRef.current) {
      if (!isOpening) {
        const targetRotY = state.pointer.x * 0.28 + Math.sin(t * 0.7) * 0.08;
        const targetRotX = -state.pointer.y * 0.1 + 0.12;
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          targetRotY,
          0.06
        );
        rootRef.current.rotation.x = THREE.MathUtils.lerp(
          rootRef.current.rotation.x,
          targetRotX,
          0.06
        );
        rootRef.current.position.y = Math.sin(t * 1.6) * 0.06 + (isHovered ? 0.06 : 0);
      } else {
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          0.22,
          0.05
        );
        rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, -0.05, 0.05);
      }
    }

    // Twinkle surrounding fairy lights
    if (fairyLightsRef.current) {
      fairyLightsRef.current.children.forEach((child, idx) => {
        if (child.material) {
          child.material.emissiveIntensity = 1.1 + Math.sin(t * 3 + idx * 0.7) * 0.7;
        }
      });
    }

    // Opening sequence choreography
    if (isOpening) {
      if (openStartRef.current === null) {
        openStartRef.current = t;
      }
      const elapsed = t - openStartRef.current;

      // Phase 1 (0s - 0.85s): Golden bow & side ribbons untie and release
      const untieProgress = THREE.MathUtils.clamp(elapsed / 0.85, 0, 1);
      const untieEase = 1 - Math.pow(1 - untieProgress, 3);

      if (bowGroupRef.current) {
        bowGroupRef.current.rotation.y = untieEase * Math.PI * 1.1;
        bowGroupRef.current.position.y = 0.22 + untieEase * 0.45;
        const bowScale = Math.max(0.001, 1 - untieEase * 0.92);
        bowGroupRef.current.scale.setScalar(bowScale);
        bowGroupRef.current.visible = untieProgress < 0.98;
      }

      if (sideRibbonsRef.current) {
        const sideScaleY = Math.max(0.001, 1 - untieEase);
        sideRibbonsRef.current.scale.set(1 + untieEase * 0.08, sideScaleY, 1 + untieEase * 0.08);
        sideRibbonsRef.current.position.y = -untieEase * 0.7;
        sideRibbonsRef.current.visible = untieProgress < 0.96;
      }

      // Phase 2 (0.65s - 1.85s): Hinged lid opens backward smoothly
      const lidProgress = THREE.MathUtils.clamp((elapsed - 0.65) / 1.15, 0, 1);
      const lidEase = 1 - Math.pow(1 - lidProgress, 3);
      if (lidPivotRef.current) {
        lidPivotRef.current.rotation.x = -lidEase * 2.05;
      }

      // Phase 3 (0.85s+): Warm golden glow + rising sparkles erupt from inside the box
      const burstProgress = THREE.MathUtils.clamp((elapsed - 0.8) / 1.4, 0, 1);
      if (innerLightRef.current) {
        innerLightRef.current.intensity = burstProgress * 16;
      }

      if (burstPointsRef.current && elapsed > 0.78) {
        burstPointsRef.current.visible = true;
        const posAttr = burstPointsRef.current.geometry.attributes.position;
        const arr = posAttr.array;
        for (let i = 0; i < particleData.count; i++) {
          arr[i * 3] += particleData.velocities[i * 3] * delta * 0.72;
          arr[i * 3 + 1] += particleData.velocities[i * 3 + 1] * delta * 0.85;
          arr[i * 3 + 2] += particleData.velocities[i * 3 + 2] * delta * 0.72;
        }
        posAttr.needsUpdate = true;
        burstPointsRef.current.material.opacity = Math.max(0, 1 - Math.max(0, elapsed - 1.7) * 0.9);
      }
    }
  });

  const boxColor = '#8B0000';
  const goldColor = '#D4AF37';

  return (
    <>
      <ambientLight intensity={0.7} color="#dce6ff" />
      <directionalLight position={[4, 6, 5]} intensity={1.85} color="#fff3d6" />
      <pointLight position={[-4, 3, 3]} intensity={1.1} color="#ffcf77" />
      <pointLight position={[0, -1.2, 3]} intensity={0.65} color="#1d7a5f" />

      <group ref={rootRef} rotation={[0.12, 0.25, 0]} onClick={onBoxClick}>
        {/* Soft Feathered Floor Shadow */}
        <mesh position={[0, -0.82, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.0, 5.0]} />
          <meshBasicMaterial
            map={shadowTexture}
            transparent
            depthWrite={false}
          />
        </mesh>

        {/* Hollow Gift Box Body (4 walls + bottom + glowing golden inner lining) */}
        <group position={[0, 0, 0]}>
          {/* Bottom */}
          <mesh position={[0, -0.72, 0]}>
            <boxGeometry args={[2.0, 0.1, 2.0]} />
            <meshStandardMaterial color={boxColor} roughness={0.35} metalness={0.15} />
          </mesh>
          {/* Inner Warm Golden Floor */}
          <mesh position={[0, -0.66, 0]}>
            <boxGeometry args={[1.86, 0.04, 1.86]} />
            <meshStandardMaterial
              color="#F3E5AB"
              emissive="#D4AF37"
              emissiveIntensity={0.45}
              roughness={0.3}
              metalness={0.5}
            />
          </mesh>
          {/* Front Wall */}
          <mesh position={[0, 0, 0.96]}>
            <boxGeometry args={[2.0, 1.48, 0.08]} />
            <meshStandardMaterial color={boxColor} roughness={0.32} metalness={0.18} />
          </mesh>
          {/* Back Wall */}
          <mesh position={[0, 0, -0.96]}>
            <boxGeometry args={[2.0, 1.48, 0.08]} />
            <meshStandardMaterial color={boxColor} roughness={0.32} metalness={0.18} />
          </mesh>
          {/* Left Wall */}
          <mesh position={[-0.96, 0, 0]}>
            <boxGeometry args={[0.08, 1.48, 1.92]} />
            <meshStandardMaterial color={boxColor} roughness={0.32} metalness={0.18} />
          </mesh>
          {/* Right Wall */}
          <mesh position={[0.96, 0, 0]}>
            <boxGeometry args={[0.08, 1.48, 1.92]} />
            <meshStandardMaterial color={boxColor} roughness={0.32} metalness={0.18} />
          </mesh>
        </group>

        {/* Golden Side Ribbons that untie & drop away */}
        <group ref={sideRibbonsRef}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.32, 1.5, 2.06]} />
            <meshStandardMaterial color={goldColor} metalness={0.78} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[2.06, 1.5, 0.32]} />
            <meshStandardMaterial color={goldColor} metalness={0.78} roughness={0.22} />
          </mesh>
        </group>

        {/* Hinged Gift Lid + Golden Top Ribbon + 3D Bow */}
        <group ref={lidPivotRef} position={[0, 0.74, -1.04]}>
          <group position={[0, 0.14, 1.04]}>
            {/* Lid Box */}
            <mesh>
              <boxGeometry args={[2.16, 0.3, 2.16]} />
              <meshStandardMaterial color="#9e0808" roughness={0.3} metalness={0.2} />
            </mesh>
            {/* Lid Rim Gold Accent */}
            <mesh position={[0, -0.14, 0]}>
              <boxGeometry args={[2.19, 0.04, 2.19]} />
              <meshStandardMaterial color={goldColor} metalness={0.82} roughness={0.2} />
            </mesh>
            {/* Ribbon bands on lid */}
            <mesh position={[0, 0.01, 0]}>
              <boxGeometry args={[0.34, 0.32, 2.19]} />
              <meshStandardMaterial color={goldColor} metalness={0.8} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.01, 0]}>
              <boxGeometry args={[2.19, 0.32, 0.34]} />
              <meshStandardMaterial color={goldColor} metalness={0.8} roughness={0.22} />
            </mesh>

            {/* Sculpted 3D Golden Bow */}
            <group ref={bowGroupRef} position={[0, 0.22, 0]}>
              {/* Center Knot */}
              <mesh>
                <sphereGeometry args={[0.16, 20, 20]} />
                <meshStandardMaterial color="#F3E5AB" metalness={0.82} roughness={0.18} />
              </mesh>
              {/* 4 Sculpted Ribbon Loops */}
              {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, i) => (
                <group key={i} rotation={[0, angle + Math.PI / 4, 0]}>
                  <mesh position={[0.26, 0.08, 0]} rotation={[0.45, 0, -0.35]}>
                    <torusGeometry args={[0.22, 0.065, 16, 32]} />
                    <meshStandardMaterial color={goldColor} metalness={0.84} roughness={0.18} />
                  </mesh>
                </group>
              ))}
              {/* Bow Ribbon Tails */}
              <mesh position={[0.24, -0.05, 0.24]} rotation={[0.4, 0.4, -0.4]}>
                <boxGeometry args={[0.12, 0.025, 0.55]} />
                <meshStandardMaterial color={goldColor} metalness={0.8} roughness={0.2} />
              </mesh>
              <mesh position={[-0.24, -0.05, 0.24]} rotation={[0.4, -0.4, 0.4]}>
                <boxGeometry args={[0.12, 0.025, 0.55]} />
                <meshStandardMaterial color={goldColor} metalness={0.8} roughness={0.2} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Inner Magical Golden Light */}
        <pointLight ref={innerLightRef} position={[0, 0.2, 0]} intensity={0} color="#ffe396" distance={8} />

        {/* Emerging Golden Sparkle Particles */}
        <points ref={burstPointsRef} visible={false}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={particleData.count}
              array={particleData.positions}
              itemSize={3}
            />
            <bufferAttribute
              attach="attributes-color"
              count={particleData.count}
              array={particleData.colors}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.24}
            map={sparkleTexture}
            vertexColors
            transparent
            opacity={1}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        {/* Small Christmas Decorations Around the Box */}
        <MiniPine position={[-1.75, -0.78, -0.8]} scale={0.95} />
        <MiniPine position={[1.82, -0.78, -0.55]} scale={0.82} />

        {/* Glossy Christmas Ornaments on Stage */}
        <mesh position={[-1.55, -0.62, 0.95]}>
          <sphereGeometry args={[0.18, 24, 24]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.15} />
        </mesh>
        <mesh position={[1.55, -0.64, 0.88]}>
          <sphereGeometry args={[0.16, 24, 24]} />
          <meshStandardMaterial color="#8B0000" metalness={0.6} roughness={0.22} />
        </mesh>
        <mesh position={[1.22, -0.67, 1.25]}>
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshStandardMaterial color="#0B3D2E" metalness={0.55} roughness={0.25} />
        </mesh>

        {/* Glowing Christmas Fairy Lights */}
        <group ref={fairyLightsRef}>
          {fairyBulbs.map((bulb, i) => (
            <mesh key={i} position={[bulb.x, bulb.y, bulb.z]}>
              <sphereGeometry args={[0.052, 12, 12]} />
              <meshStandardMaterial
                color={bulb.color}
                emissive={bulb.color}
                emissiveIntensity={1.5}
              />
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
}

/**
 * Fallback 2D Luxury Gift Box if WebGL is unavailable on a device.
 */
function GiftBoxFallback({ onOpen, isOpening }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      animate={isOpening ? { scale: 1.15, opacity: 0 } : { y: [0, -8, 0] }}
      transition={isOpening ? { duration: 1.2 } : { duration: 3, repeat: Infinity }}
      className="relative mx-auto w-52 h-52 rounded-2xl bg-gradient-to-br from-[#9e0808] to-[#5e0000] border-2 border-[#D4AF37] shadow-gold-glow flex items-center justify-center cursor-pointer"
    >
      <div className="absolute inset-y-0 w-7 bg-gradient-to-b from-[#F3E5AB] via-[#D4AF37] to-[#9A7818]" />
      <div className="absolute inset-x-0 h-7 bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#9A7818]" />
      <Gift className="relative z-10 w-16 h-16 text-[#FFF4CC] drop-shadow" />
    </motion.button>
  );
}

export default function GiftBox({ onOpenComplete, onStartOpen }) {
  const [isOpening, setIsOpening] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleOpenGift = () => {
    if (isOpening) return;
    setIsOpening(true);
    if (onStartOpen) onStartOpen();

    // Wait for ribbon untie + lid open + golden sparkle burst before transitioning
    setTimeout(() => {
      onOpenComplete();
    }, 2400);
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06, filter: 'blur(8px)' }}
      transition={{ duration: 0.9, ease: 'easeInOut' }}
      className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-4 py-10 overflow-hidden"
    >
      {/* Ambient Radial Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(212,175,55,0.16)_0%,rgba(11,61,46,0.18)_35%,transparent_72%)]"
      />

      {/* Golden Transition Flash on Opening */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={isOpening ? { opacity: [0, 0, 0.85] } : { opacity: 0 }}
        transition={{ duration: 2.35, times: [0, 0.65, 1] }}
        className="pointer-events-none fixed inset-0 z-40 bg-[radial-gradient(circle_at_50%_50%,#FFF4CC_0%,#D4AF37_40%,transparent_80%)]"
      />

      {/* Header Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.15 }}
        className="relative z-20 text-center max-w-xl mx-auto mb-2"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#D4AF37]/40 bg-[#101B35]/70 text-[#F3E5AB] text-xs uppercase tracking-[0.24em] mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>Christmas Celebration 2026</span>
        </div>

        <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl font-semibold gold-shimmer-text leading-tight">
          A Little Christmas Surprise Awaits You!
        </h1>
      </motion.div>

      {/* 3D Interactive Gift Box Canvas */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative z-20 w-full max-w-lg h-[320px] sm:h-[390px] md:h-[430px] flex items-center justify-center cursor-pointer select-none"
      >
        <SceneErrorBoundary
          fallback={<GiftBoxFallback onOpen={handleOpenGift} isOpening={isOpening} />}
        >
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 1.85, 5.2], fov: 40 }}
            gl={{ antialias: true, alpha: true }}
          >
            <GiftBoxScene
              isOpening={isOpening}
              isHovered={isHovered}
              onBoxClick={handleOpenGift}
            />
          </Canvas>
        </SceneErrorBoundary>
      </div>

      {/* Tap to Open CTA */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.35 }}
        className="relative z-20 mt-2 text-center"
      >
        <button
          type="button"
          onClick={handleOpenGift}
          disabled={isOpening}
          className="group relative inline-flex items-center gap-3 px-8 py-4 min-h-[52px] rounded-full bg-gradient-to-r from-[#8B0000] via-[#a30c0c] to-[#8B0000] border border-[#D4AF37] text-[#FFF4CC] font-serif text-base sm:text-lg tracking-wider shadow-gold-glow hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer disabled:opacity-75 disabled:cursor-default"
        >
          <Gift className="w-5 h-5 text-[#F3E5AB] group-hover:rotate-12 transition-transform" />
          <span>{isOpening ? 'Unwrapping Your Surprise...' : 'Tap to Open Your Gift'}</span>
          <Sparkles className="w-4 h-4 text-[#D4AF37] animate-pulse" />
        </button>
      </motion.div>
    </motion.main>
  );
}
