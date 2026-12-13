import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Sparkles, RotateCw, Snowflake } from 'lucide-react';

/**
 * Error boundary to protect against WebGL context errors.
 */
class GlobeErrorBoundary extends Component {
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
 * Soft circular radial texture for realistic miniature snow particles.
 */
function createSnowflakeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.45, 'rgba(240, 248, 255, 0.85)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Snow-covered miniature cottage with warm glowing windows & chimney.
 */
function VillageHouse({ position, rotationY = 0, wallColor = '#7d3f2b', scale = 1 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Main Cottage Walls */}
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[0.38, 0.32, 0.34]} />
        <meshStandardMaterial color={wallColor} roughness={0.8} />
      </mesh>

      {/* Pitched Roof */}
      <mesh position={[0, 0.4, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.31, 0.24, 4]} />
        <meshStandardMaterial color="#5e1914" roughness={0.75} />
      </mesh>

      {/* Snow Cap on Roof */}
      <mesh position={[0, 0.43, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.315, 0.21, 4]} />
        <meshStandardMaterial color="#f5f9ff" roughness={0.55} />
      </mesh>

      {/* Chimney */}
      <mesh position={[0.1, 0.44, -0.06]}>
        <boxGeometry args={[0.06, 0.14, 0.06]} />
        <meshStandardMaterial color="#4e2722" roughness={0.85} />
      </mesh>

      {/* Warm Glowing Front Windows */}
      <mesh position={[-0.09, 0.18, 0.174]}>
        <planeGeometry args={[0.08, 0.09]} />
        <meshStandardMaterial
          color="#ffe39f"
          emissive="#ffb84d"
          emissiveIntensity={2.0}
        />
      </mesh>
      <mesh position={[0.09, 0.18, 0.174]}>
        <planeGeometry args={[0.08, 0.09]} />
        <meshStandardMaterial
          color="#ffe39f"
          emissive="#ffb84d"
          emissiveIntensity={2.0}
        />
      </mesh>

      {/* Side Glowing Window */}
      <mesh position={[0.194, 0.18, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.09, 0.09]} />
        <meshStandardMaterial
          color="#ffe39f"
          emissive="#ffb84d"
          emissiveIntensity={1.8}
        />
      </mesh>

      {/* Warm Door */}
      <mesh position={[0, 0.1, 0.173]}>
        <planeGeometry args={[0.075, 0.16]} />
        <meshStandardMaterial color="#3d1e10" roughness={0.8} />
      </mesh>
    </group>
  );
}

/**
 * Decorated miniature Christmas tree (central or surrounding).
 */
function DecoratedTree({ position, scale = 1, isCentral = false }) {
  const bulbsRef = useRef();

  const ornaments = useMemo(() => {
    const items = [];
    const tiers = isCentral ? 16 : 6;
    for (let i = 0; i < tiers; i++) {
      const h = (i / tiers) * 0.95 + 0.18;
      const r = (1 - h / 1.3) * 0.36;
      const angle = i * 2.1;
      items.push({
        pos: [Math.cos(angle) * r, h, Math.sin(angle) * r],
        color: i % 3 === 0 ? '#FFE28A' : i % 3 === 1 ? '#D4AF37' : '#C41E3A',
      });
    }
    return items;
  }, [isCentral]);

  useFrame((state) => {
    if (!bulbsRef.current) return;
    const t = state.clock.elapsedTime;
    bulbsRef.current.children.forEach((child, idx) => {
      if (child.material && child.material.emissiveIntensity !== undefined) {
        child.material.emissiveIntensity = 1.2 + Math.sin(t * 2.8 + idx * 0.9) * 0.65;
      }
    });
  });

  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.055, 0.075, 0.2, 10]} />
        <meshStandardMaterial color="#462512" roughness={0.9} />
      </mesh>

      {/* Lush Pine Tiers */}
      <mesh position={[0, 0.34, 0]}>
        <coneGeometry args={[0.42, 0.48, 18]} />
        <meshStandardMaterial color="#0B3D2E" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <coneGeometry args={[0.33, 0.44, 18]} />
        <meshStandardMaterial color="#0f4d3a" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.88, 0]}>
        <coneGeometry args={[0.23, 0.38, 18]} />
        <meshStandardMaterial color="#15624b" roughness={0.68} />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <coneGeometry args={[0.13, 0.28, 18]} />
        <meshStandardMaterial color="#1a7459" roughness={0.65} />
      </mesh>

      {/* Ornaments & Lights */}
      <group ref={bulbsRef}>
        {ornaments.map((orn, idx) => (
          <mesh key={idx} position={orn.pos}>
            <sphereGeometry args={[isCentral ? 0.032 : 0.025, 10, 10]} />
            <meshStandardMaterial
              color={orn.color}
              emissive={orn.color === '#C41E3A' ? '#ff3b3b' : '#ffcf70'}
              emissiveIntensity={1.4}
              metalness={0.4}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>

      {/* Glowing Golden Star Top */}
      {isCentral && (
        <>
          <mesh position={[0, 1.29, 0]}>
            <octahedronGeometry args={[0.085, 0]} />
            <meshStandardMaterial
              color="#FFF4CC"
              emissive="#D4AF37"
              emissiveIntensity={2.4}
              metalness={0.8}
              roughness={0.15}
            />
          </mesh>
          <pointLight position={[0, 1.15, 0]} color="#ffcf75" intensity={2.4} distance={3.8} />
        </>
      )}
    </group>
  );
}

/**
 * Miniature warm street lamppost inside the globe.
 */
function StreetLamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.015, 0.02, 0.32, 8]} />
        <meshStandardMaterial color="#1b1f29" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <sphereGeometry args={[0.038, 12, 12]} />
        <meshStandardMaterial
          color="#fff0c2"
          emissive="#ffbe55"
          emissiveIntensity={2.2}
        />
      </mesh>
    </group>
  );
}

/**
 * Complete 3D Snow Globe Mesh + Swirling Snow Particles + Pedestal.
 */
function SnowGlobeScene({ swirlTrigger, dragRotationRef }) {
  const globeGroupRef = useRef();
  const snowPointsRef = useRef();
  const swirlEnergyRef = useRef(0.15);
  const lastTriggerRef = useRef(swirlTrigger);
  const snowTexture = useMemo(() => createSnowflakeTexture(), []);

  // Trigger swirl burst whenever swirlTrigger increments
  useEffect(() => {
    if (swirlTrigger !== lastTriggerRef.current) {
      lastTriggerRef.current = swirlTrigger;
      swirlEnergyRef.current = 1.0;
    }
  }, [swirlTrigger]);

  // Precompute 320 snow particles inside spherical dome
  const snowData = useMemo(() => {
    const count = 320;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Sample uniformly inside sphere radius 1.82
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2 * Math.PI;
      const phi = Math.acos(2 * v - 1);
      const r = Math.cbrt(Math.random()) * 1.78;

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = Math.max(-0.55, r * Math.cos(phi) + 0.15);
      const z = r * Math.sin(phi) * Math.sin(theta);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      speeds[i] = 0.25 + Math.random() * 0.42;
      phases[i] = Math.random() * Math.PI * 2;
    }

    return { count, positions, speeds, phases };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    // Smoothly apply drag rotation + gentle idle sway
    if (globeGroupRef.current) {
      const targetY = dragRotationRef.current.y + Math.sin(t * 0.35) * 0.08;
      const targetX = dragRotationRef.current.x + 0.08;
      globeGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        globeGroupRef.current.rotation.y,
        targetY,
        0.1
      );
      globeGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        globeGroupRef.current.rotation.x,
        targetX,
        0.1
      );
    }

    // Decay swirl energy gently back to calm snowfall
    swirlEnergyRef.current = Math.max(0, swirlEnergyRef.current - dt * 0.28);
    const swirl = swirlEnergyRef.current;

    if (snowPointsRef.current) {
      const posAttr = snowPointsRef.current.geometry.attributes.position;
      const arr = posAttr.array;

      for (let i = 0; i < snowData.count; i++) {
        const idx = i * 3;
        let x = arr[idx];
        let y = arr[idx + 1];
        let z = arr[idx + 2];

        const speed = snowData.speeds[i];
        const phase = snowData.phases[i];

        if (swirl > 0.04) {
          // Dynamic 3D vortex swirl inside the globe
          const angularVel = (2.2 + speed * 2.0) * swirl * dt;
          const cosA = Math.cos(angularVel);
          const sinA = Math.sin(angularVel);
          const nx = x * cosA - z * sinA;
          const nz = x * sinA + z * cosA;
          x = nx;
          z = nz;

          // Lift particles upward and add lively turbulence
          y += (Math.sin(t * 4 + phase) * 0.65 + 0.85 * swirl) * dt;
          x += Math.cos(t * 3 + phase) * 0.28 * swirl * dt;
        } else {
          // Gentle peaceful snowfall
          y -= speed * 0.42 * dt;
          x += Math.sin(t * 1.1 + phase) * 0.09 * dt;
          z += Math.cos(t * 0.9 + phase) * 0.09 * dt;
        }

        // Respawn at upper dome if settled onto snowy ground
        if (y < -0.58) {
          const angle = Math.random() * Math.PI * 2;
          const rad = Math.random() * 1.25;
          x = Math.cos(angle) * rad;
          z = Math.sin(angle) * rad;
          y = 1.15 + Math.random() * 0.55;
        }

        // Keep particles safely inside spherical crystal dome (center y=0.22, radius=1.82)
        const dy = y - 0.22;
        const dist = Math.sqrt(x * x + dy * dy + z * z);
        if (dist > 1.8) {
          const scale = 1.76 / dist;
          x *= scale;
          y = 0.22 + dy * scale;
          z *= scale;
        }

        arr[idx] = x;
        arr[idx + 1] = y;
        arr[idx + 2] = z;
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <>
      <ambientLight intensity={0.75} color="#cbdcf7" />
      <directionalLight position={[4, 6, 5]} intensity={1.65} color="#fff4dc" />
      <pointLight position={[-4, 3, 4]} intensity={0.95} color="#a8c9ff" />
      <pointLight position={[0, -2.5, 2.5]} intensity={0.7} color="#D4AF37" />

      <group ref={globeGroupRef} position={[0, -0.15, 0]}>
        {/* Interior Scene inside Glass Dome (shifted slightly up at y=0.22 center) */}
        <group position={[0, 0.22, 0]}>
          {/* Snowy Ground Mound */}
          <mesh position={[0, -0.78, 0]} scale={[1, 0.34, 1]}>
            <sphereGeometry args={[1.76, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#f4f8ff" roughness={0.62} metalness={0.05} />
          </mesh>
          {/* Base Snow Disc Floor */}
          <mesh position={[0, -0.78, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.76, 40]} />
            <meshStandardMaterial color="#e8f1ff" roughness={0.7} />
          </mesh>

          {/* Central Glowing Christmas Tree */}
          <DecoratedTree position={[0, -0.62, -0.06]} scale={1.15} isCentral />

          {/* Miniature Snow-Covered Village Houses */}
          <VillageHouse
            position={[-0.86, -0.65, 0.35]}
            rotationY={0.55}
            wallColor="#7b3828"
            scale={0.92}
          />
          <VillageHouse
            position={[0.88, -0.65, 0.28]}
            rotationY={-0.6}
            wallColor="#4a586e"
            scale={0.88}
          />
          <VillageHouse
            position={[-0.65, -0.64, -0.72]}
            rotationY={0.9}
            wallColor="#6e4b32"
            scale={0.82}
          />
          <VillageHouse
            position={[0.68, -0.64, -0.68]}
            rotationY={-0.85}
            wallColor="#7c2828"
            scale={0.85}
          />

          {/* Surrounding Decorated Pine Trees */}
          <DecoratedTree position={[-1.12, -0.68, -0.22]} scale={0.58} />
          <DecoratedTree position={[1.12, -0.68, -0.22]} scale={0.55} />
          <DecoratedTree position={[0.02, -0.66, -1.06]} scale={0.65} />
          <DecoratedTree position={[-0.36, -0.69, 0.92]} scale={0.48} />
          <DecoratedTree position={[0.42, -0.69, 0.88]} scale={0.5} />

          {/* Warm Village Lampposts */}
          <StreetLamp position={[-0.45, -0.64, 0.42]} />
          <StreetLamp position={[0.45, -0.64, 0.42]} />

          {/* Dynamic Swirling Snow Particles */}
          <points ref={snowPointsRef}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={snowData.count}
                array={snowData.positions}
                itemSize={3}
              />
            </bufferGeometry>
            <pointsMaterial
              size={0.09}
              map={snowTexture}
              transparent
              opacity={0.94}
              depthWrite={false}
              color="#ffffff"
            />
          </points>

          {/* Realistic Transparent Crystal Glass Sphere */}
          <mesh>
            <sphereGeometry args={[2.0, 48, 48]} />
            <meshPhysicalMaterial
              color="#e6f2ff"
              transparent
              opacity={0.18}
              roughness={0.05}
              metalness={0.08}
              clearcoat={1.0}
              clearcoatRoughness={0.04}
              reflectivity={0.95}
              depthWrite={false}
            />
          </mesh>

          {/* Subtle Specular Glass Highlight Arc */}
          <mesh position={[-0.68, 0.82, 1.56]} rotation={[-0.35, -0.45, 0.35]}>
            <planeGeometry args={[0.35, 0.92]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.18}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Elegant Golden & Walnut Wooden Pedestal Base */}
        <group position={[0, -1.58, 0]}>
          {/* Upper Champagne Gold Collar */}
          <mesh position={[0, 0.36, 0]}>
            <cylinderGeometry args={[1.45, 1.54, 0.14, 48]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.86} roughness={0.2} />
          </mesh>

          {/* Turned Walnut Wooden Body */}
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[1.52, 1.72, 0.44, 48]} />
            <meshStandardMaterial color="#3d1d10" roughness={0.42} metalness={0.12} />
          </mesh>

          {/* Center Golden Trim Ring */}
          <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.63, 0.035, 14, 48]} />
            <meshStandardMaterial color="#F3E5AB" metalness={0.88} roughness={0.18} />
          </mesh>

          {/* Lower Base Foot */}
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[1.76, 1.86, 0.16, 48]} />
            <meshStandardMaterial color="#2a1209" roughness={0.5} metalness={0.12} />
          </mesh>

          {/* Bottom Gold Trim */}
          <mesh position={[0, -0.28, 0]}>
            <cylinderGeometry args={[1.87, 1.9, 0.06, 48]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.86} roughness={0.2} />
          </mesh>

          {/* Front Golden Nameplate Accent */}
          <mesh position={[0, 0.08, 1.63]} rotation={[-0.22, 0, 0]}>
            <boxGeometry args={[0.85, 0.2, 0.06]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.18} />
          </mesh>
        </group>
      </group>
    </>
  );
}

/**
 * Fallback CSS Snow Globe if WebGL is unsupported.
 */
function SnowGlobeFallback({ onSwirl }) {
  return (
    <button
      type="button"
      onClick={onSwirl}
      className="relative mx-auto w-64 h-64 sm:w-72 sm:h-72 rounded-full border-2 border-[#D4AF37]/60 bg-gradient-to-b from-[#101B35]/80 to-[#0B3D2E]/85 shadow-gold-glow flex flex-col items-center justify-center p-6 cursor-pointer"
    >
      <Snowflake className="w-14 h-14 text-[#F3E5AB] animate-spin" style={{ animationDuration: '12s' }} />
      <span className="mt-3 text-sm text-[#F3E5AB]">Tap to Swirl Snow</span>
    </button>
  );
}

export default function SnowGlobe() {
  const [swirlTrigger, setSwirlTrigger] = useState(0);
  const [shakeHint, setShakeHint] = useState('Click or drag the globe • Tap to swirl snow');
  const dragRotationRef = useRef({ x: 0, y: 0 });
  const pointerStateRef = useRef({
    isDragging: false,
    startX: 0,
    startY: 0,
    moved: false,
    lastX: 0,
    lastY: 0,
  });

  const triggerSwirl = useCallback(() => {
    setSwirlTrigger((prev) => prev + 1);
  }, []);

  // Shake detection on supported mobile devices
  useEffect(() => {
    let lastShakeTime = 0;

    const handleDeviceMotion = (event) => {
      const acc = event.accelerationIncludingGravity || event.acceleration;
      if (!acc) return;
      const magnitude = Math.sqrt(
        (acc.x || 0) * (acc.x || 0) +
          (acc.y || 0) * (acc.y || 0) +
          (acc.z || 0) * (acc.z || 0)
      );

      const now = Date.now();
      if (magnitude > 21 && now - lastShakeTime > 1200) {
        lastShakeTime = now;
        triggerSwirl();
      }
    };

    if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
      // Standard Android / desktop motion listeners work without explicit prompt
      if (typeof DeviceMotionEvent.requestPermission !== 'function') {
        window.addEventListener('devicemotion', handleDeviceMotion);
      }
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('devicemotion', handleDeviceMotion);
      }
    };
  }, [triggerSwirl]);

  // Accessible shake button handler (also requests iOS motion permission if supported)
  const handleShakeButtonClick = async () => {
    triggerSwirl();
    if (
      typeof DeviceMotionEvent !== 'undefined' &&
      typeof DeviceMotionEvent.requestPermission === 'function'
    ) {
      try {
        const res = await DeviceMotionEvent.requestPermission();
        if (res === 'granted') {
          setShakeHint('Shake your phone or click the globe to swirl!');
          window.addEventListener('devicemotion', (event) => {
            const acc = event.accelerationIncludingGravity || event.acceleration;
            if (!acc) return;
            const mag = Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0);
            if (mag > 21) triggerSwirl();
          });
        }
      } catch {
        // Permission declined or unavailable; button still triggers swirl
      }
    }
  };

  // Pointer drag-to-rotate & click-to-swirl
  const handlePointerDown = (e) => {
    pointerStateRef.current = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      lastX: e.clientX,
      lastY: e.clientY,
    };
  };

  const handlePointerMove = (e) => {
    const ps = pointerStateRef.current;
    if (!ps.isDragging) return;

    const dx = e.clientX - ps.lastX;
    const dy = e.clientY - ps.lastY;
    const totalMove = Math.hypot(e.clientX - ps.startX, e.clientY - ps.startY);

    if (totalMove > 6) {
      ps.moved = true;
    }

    dragRotationRef.current.y += dx * 0.011;
    dragRotationRef.current.x = THREE.MathUtils.clamp(
      dragRotationRef.current.x + dy * 0.005,
      -0.25,
      0.3
    );

    ps.lastX = e.clientX;
    ps.lastY = e.clientY;
  };

  const handlePointerUp = () => {
    const ps = pointerStateRef.current;
    if (ps.isDragging && !ps.moved) {
      triggerSwirl();
    }
    ps.isDragging = false;
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Warm Radiant Halo Behind Snow Globe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.22)_0%,rgba(11,61,46,0.2)_45%,transparent_72%)] blur-2xl"
      />

      {/* Interactive 3D Snow Globe Canvas */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        style={{ touchAction: 'pan-y' }}
        role="img"
        aria-label="Interactive 3D Christmas Snow Globe with miniature village and glowing Christmas tree"
        className="relative z-10 w-full max-w-[440px] h-[300px] sm:h-[400px] lg:h-[460px] cursor-grab active:cursor-grabbing select-none"
      >
        <GlobeErrorBoundary fallback={<SnowGlobeFallback onSwirl={triggerSwirl} />}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0.55, 6.2], fov: 40 }}
            gl={{ antialias: true, alpha: true }}
          >
            <SnowGlobeScene
              swirlTrigger={swirlTrigger}
              dragRotationRef={dragRotationRef}
            />
          </Canvas>
        </GlobeErrorBoundary>
      </div>

      {/* Accessible Controls Beneath Globe */}
      <div className="relative z-10 mt-2 flex flex-col items-center gap-2.5 text-center">
        <motion.button
          type="button"
          onClick={handleShakeButtonClick}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          className="inline-flex items-center gap-2.5 px-6 py-3 min-h-[44px] rounded-full bg-gradient-to-r from-[#0B3D2E] via-[#135541] to-[#0B3D2E] border border-[#D4AF37]/70 text-[#F3E5AB] text-sm font-medium tracking-wide shadow-gold-glow hover:border-[#D4AF37] transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#D4AF37]" />
          <span>Shake Snow Globe</span>
          <RotateCw className="w-3.5 h-3.5 text-[#D4AF37]/90" />
        </motion.button>

        <p className="text-xs text-white/65 tracking-wide">{shakeHint}</p>
      </div>
    </div>
  );
}
