import * as THREE from 'three';
import { createRadialGlowTexture, createSparkleTexture } from './textures';

export interface SkyAndSnowOptions {
  isMobile: boolean;
  reducedMotion: boolean;
  pixelRatio: number;
}

export interface SkyAndSnowSystem {
  group: THREE.Group;
  emitSparkle: (worldX: number, worldY: number, worldZ: number, vx?: number, vy?: number, size?: number) => void;
  emitBurst: (worldX: number, worldY: number, worldZ: number, count?: number) => void;
  update: (
    dt: number,
    elapsed: number,
    pointerWorldX: number,
    pointerWorldY: number,
    pointerActive: boolean,
  ) => void;
  setPixelRatio: (dpr: number) => void;
  dispose: () => void;
}

export function createSkyAndSnowSystem(options: SkyAndSnowOptions): SkyAndSnowSystem {
  const { isMobile, reducedMotion } = options;
  const group = new THREE.Group();

  // -------------------------------------------------------------------------
  // 1. Twinkling Starfield (single Points draw call via custom ShaderMaterial)
  // -------------------------------------------------------------------------
  const starCount = reducedMotion ? 160 : isMobile ? 260 : 480;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const starPhases = new Float32Array(starCount);
  const starSpeeds = new Float32Array(starCount);
  const starSizes = new Float32Array(starCount);

  const palette = [
    new THREE.Color('#FFF8EC'),
    new THREE.Color('#FFFFFF'),
    new THREE.Color('#F2C14E'),
    new THREE.Color('#C7D7FF'),
  ];

  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 26;
    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 16;
    starPositions[i * 3 + 2] = -6 - Math.random() * 8;

    const c = palette[Math.floor(Math.random() * palette.length)];
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;

    starPhases[i] = Math.random() * Math.PI * 2;
    starSpeeds[i] = 0.8 + Math.random() * 2.2;
    starSizes[i] = (1.6 + Math.random() * 2.8) * (isMobile ? 0.9 : 1.0);
  }

  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeometry.setAttribute('aColor', new THREE.BufferAttribute(starColors, 3));
  starGeometry.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));
  starGeometry.setAttribute('aSpeed', new THREE.BufferAttribute(starSpeeds, 1));
  starGeometry.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));

  const starMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: options.pixelRatio },
      uMotionScale: { value: reducedMotion ? 0.15 : 1.0 },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aPhase;
      attribute float aSpeed;
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uMotionScale;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = aColor;
        float twinkle = 0.55 + 0.45 * sin(uTime * aSpeed * uMotionScale + aPhase);
        vAlpha = twinkle;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (18.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float d = distance(gl_PointCoord, vec2(0.5));
        if (d > 0.5) discard;
        float strength = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(vColor, strength * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const stars = new THREE.Points(starGeometry, starMaterial);
  group.add(stars);

  // -------------------------------------------------------------------------
  // 2. Faint Aurora Horizon Haze (subtle blue-purple ribbon near horizon)
  // -------------------------------------------------------------------------
  const auroraGeometry = new THREE.PlaneGeometry(26, 7);
  const auroraMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMotionScale: { value: reducedMotion ? 0.0 : 1.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uMotionScale;

      void main() {
        float wave1 = sin(vUv.x * 5.0 + uTime * 0.18 * uMotionScale) * 0.5 + 0.5;
        float wave2 = cos(vUv.x * 3.2 - uTime * 0.12 * uMotionScale) * 0.5 + 0.5;
        float vertical = smoothstep(0.0, 0.42, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
        float edgeFade = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);

        vec3 blueHaze = vec3(0.18, 0.34, 0.72);
        vec3 purpleHaze = vec3(0.42, 0.22, 0.65);
        vec3 col = mix(blueHaze, purpleHaze, wave2);

        float alpha = vertical * edgeFade * (0.08 + 0.08 * wave1);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const auroraMesh = new THREE.Mesh(auroraGeometry, auroraMaterial);
  auroraMesh.position.set(0, -3.1, -9);
  group.add(auroraMesh);

  // -------------------------------------------------------------------------
  // 3. Falling Snowflakes (3 size tiers, gentle wind & pointer deflection)
  // -------------------------------------------------------------------------
  const snowTexture = createRadialGlowTexture(64, [
    [0, 'rgba(255, 252, 244, 1)'],
    [0.45, 'rgba(255, 248, 236, 0.78)'],
    [1, 'rgba(255, 248, 236, 0)'],
  ]);

  const snowCount = reducedMotion ? 120 : isMobile ? 320 : 900;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSizes = new Float32Array(snowCount);
  const snowFallSpeed = new Float32Array(snowCount);
  const snowPhase = new Float32Array(snowCount);
  const snowPushX = new Float32Array(snowCount);
  const snowPushY = new Float32Array(snowCount);

  const boundsX = 10.5;
  const boundsY = 7.2;

  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * boundsX * 2;
    snowPositions[i * 3 + 1] = (Math.random() - 0.5) * boundsY * 2;
    snowPositions[i * 3 + 2] = -2.5 + Math.random() * 5.0;

    // 3 size tiers: small distant, medium mid-ground, soft larger foreground flakes
    const tier = i % 3;
    snowSizes[i] = tier === 0 ? 2.6 : tier === 1 ? 4.3 : 6.4;
    snowFallSpeed[i] = (tier === 0 ? 0.35 : tier === 1 ? 0.55 : 0.78) * (0.85 + Math.random() * 0.3);
    snowPhase[i] = Math.random() * Math.PI * 2;
  }

  const snowGeometry = new THREE.BufferGeometry();
  const snowPosAttr = new THREE.BufferAttribute(snowPositions, 3);
  snowPosAttr.setUsage(THREE.DynamicDrawUsage);
  snowGeometry.setAttribute('position', snowPosAttr);
  snowGeometry.setAttribute('aSize', new THREE.BufferAttribute(snowSizes, 1));

  const snowMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: snowTexture },
      uPixelRatio: { value: options.pixelRatio },
    },
    vertexShader: `
      attribute float aSize;
      uniform float uPixelRatio;
      varying float vAlpha;

      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vAlpha = smoothstep(-10.0, 2.0, position.z) * 0.78;
        gl_PointSize = aSize * uPixelRatio * (10.0 / max(1.5, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      varying float vAlpha;

      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        if (tex.a < 0.02) discard;
        gl_FragColor = vec4(tex.rgb, tex.a * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  });

  const snowPoints = new THREE.Points(snowGeometry, snowMaterial);
  group.add(snowPoints);

  // -------------------------------------------------------------------------
  // 4. Golden Sparkle Trail & Tap Starbursts (ring-buffer pool, zero GC)
  // -------------------------------------------------------------------------
  const sparkleTexture = createSparkleTexture(64);
  const sparklePoolSize = reducedMotion ? 40 : isMobile ? 90 : 180;
  const sparklePositions = new Float32Array(sparklePoolSize * 3);
  const sparkleSizes = new Float32Array(sparklePoolSize);
  const sparkleAlphas = new Float32Array(sparklePoolSize);
  const sparkleVel = new Float32Array(sparklePoolSize * 3);
  const sparkleLife = new Float32Array(sparklePoolSize);
  const sparkleMaxLife = new Float32Array(sparklePoolSize);
  let sparkleCursor = 0;

  for (let i = 0; i < sparklePoolSize; i++) {
    sparklePositions[i * 3 + 2] = -999;
    sparkleAlphas[i] = 0;
    sparkleLife[i] = 0;
    sparkleMaxLife[i] = 1;
  }

  const sparkleGeometry = new THREE.BufferGeometry();
  const sparklePosAttr = new THREE.BufferAttribute(sparklePositions, 3);
  const sparkleSizeAttr = new THREE.BufferAttribute(sparkleSizes, 1);
  const sparkleAlphaAttr = new THREE.BufferAttribute(sparkleAlphas, 1);
  sparklePosAttr.setUsage(THREE.DynamicDrawUsage);
  sparkleSizeAttr.setUsage(THREE.DynamicDrawUsage);
  sparkleAlphaAttr.setUsage(THREE.DynamicDrawUsage);

  sparkleGeometry.setAttribute('position', sparklePosAttr);
  sparkleGeometry.setAttribute('aSize', sparkleSizeAttr);
  sparkleGeometry.setAttribute('aAlpha', sparkleAlphaAttr);

  const sparkleMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: sparkleTexture },
      uPixelRatio: { value: options.pixelRatio },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aAlpha;
      uniform float uPixelRatio;
      varying float vAlpha;

      void main() {
        vAlpha = aAlpha;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (12.0 / max(1.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      varying float vAlpha;

      void main() {
        if (vAlpha <= 0.01) discard;
        vec4 tex = texture2D(uMap, gl_PointCoord);
        gl_FragColor = vec4(tex.rgb, tex.a * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const sparklePoints = new THREE.Points(sparkleGeometry, sparkleMaterial);
  sparklePoints.frustumCulled = false;
  group.add(sparklePoints);

  function emitSparkle(
    worldX: number,
    worldY: number,
    worldZ: number,
    vx = (Math.random() - 0.5) * 0.45,
    vy = 0.15 + Math.random() * 0.4,
    size = 7.5 + Math.random() * 6.0,
  ) {
    const idx = sparkleCursor;
    sparkleCursor = (sparkleCursor + 1) % sparklePoolSize;

    sparklePositions[idx * 3] = worldX;
    sparklePositions[idx * 3 + 1] = worldY;
    sparklePositions[idx * 3 + 2] = worldZ;

    sparkleVel[idx * 3] = vx;
    sparkleVel[idx * 3 + 1] = vy;
    sparkleVel[idx * 3 + 2] = (Math.random() - 0.5) * 0.25;

    sparkleSizes[idx] = size;
    sparkleMaxLife[idx] = 0.65 + Math.random() * 0.55;
    sparkleLife[idx] = sparkleMaxLife[idx];
    sparkleAlphas[idx] = 1;
  }

  function emitBurst(worldX: number, worldY: number, worldZ: number, count = 12) {
    const n = reducedMotion ? Math.min(4, count) : count;
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2 + Math.random() * 0.35;
      const speed = 0.8 + Math.random() * 1.1;
      emitSparkle(
        worldX,
        worldY,
        worldZ,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        6.5 + Math.random() * 5.0,
      );
    }
  }

  function update(
    dt: number,
    elapsed: number,
    pointerWorldX: number,
    pointerWorldY: number,
    pointerActive: boolean,
  ) {
    starMaterial.uniforms.uTime.value = elapsed;
    auroraMaterial.uniforms.uTime.value = elapsed;

    // Gentle wind drift + pointer avoidance on snowflakes
    const windBase = reducedMotion ? 0.04 : 0.18 + Math.sin(elapsed * 0.28) * 0.09;
    const speedMult = reducedMotion ? 0.35 : 1.0;

    for (let i = 0; i < snowCount; i++) {
      const ix = i * 3;
      const iy = ix + 1;

      let x = snowPositions[ix];
      let y = snowPositions[iy];

      // Downward drift + gentle sinusoidal sway
      y -= snowFallSpeed[i] * speedMult * dt;
      x += (windBase + Math.sin(elapsed * 0.9 + snowPhase[i]) * 0.12) * dt;

      // Subtle pointer repulsion
      if (pointerActive && !reducedMotion) {
        const dx = x - pointerWorldX;
        const dy = y - pointerWorldY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 1.9 && distSq > 0.001) {
          const force = (1.9 - distSq) * 1.35 * dt;
          const invDist = 1 / Math.sqrt(distSq);
          snowPushX[i] += dx * invDist * force;
          snowPushY[i] += dy * invDist * force;
        }
      }

      // Damp push offset smoothly
      x += snowPushX[i] * dt * 2.2;
      y += snowPushY[i] * dt * 2.2;
      snowPushX[i] *= Math.exp(-3.2 * dt);
      snowPushY[i] *= Math.exp(-3.2 * dt);

      // Wrap around boundaries
      if (y < -boundsY) {
        y = boundsY;
        x = (Math.random() - 0.5) * boundsX * 2;
      }
      if (x > boundsX) x = -boundsX;
      if (x < -boundsX) x = boundsX;

      snowPositions[ix] = x;
      snowPositions[iy] = y;
    }
    snowPosAttr.needsUpdate = true;

    // Update golden sparkle pool
    let sparkleDirty = false;
    for (let i = 0; i < sparklePoolSize; i++) {
      if (sparkleLife[i] > 0) {
        sparkleDirty = true;
        sparkleLife[i] -= dt;
        const t = Math.max(0, sparkleLife[i] / sparkleMaxLife[i]);
        sparkleAlphas[i] = t * t;
        sparklePositions[i * 3] += sparkleVel[i * 3] * dt;
        sparklePositions[i * 3 + 1] += sparkleVel[i * 3 + 1] * dt;
        sparklePositions[i * 3 + 2] += sparkleVel[i * 3 + 2] * dt;
        sparkleVel[i * 3 + 1] -= 0.35 * dt;
      } else if (sparkleAlphas[i] !== 0) {
        sparkleAlphas[i] = 0;
        sparkleDirty = true;
      }
    }

    if (sparkleDirty) {
      sparklePosAttr.needsUpdate = true;
      sparkleAlphaAttr.needsUpdate = true;
      sparkleSizeAttr.needsUpdate = true;
    }
  }

  function setPixelRatio(dpr: number) {
    starMaterial.uniforms.uPixelRatio.value = dpr;
    snowMaterial.uniforms.uPixelRatio.value = dpr;
    sparkleMaterial.uniforms.uPixelRatio.value = dpr;
  }

  function dispose() {
    starGeometry.dispose();
    starMaterial.dispose();
    auroraGeometry.dispose();
    auroraMaterial.dispose();
    snowGeometry.dispose();
    snowMaterial.dispose();
    snowTexture.dispose();
    sparkleGeometry.dispose();
    sparkleMaterial.dispose();
    sparkleTexture.dispose();
  }

  return {
    group,
    emitSparkle,
    emitBurst,
    update,
    setPixelRatio,
    dispose,
  };
}
