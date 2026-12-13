import * as THREE from 'three';
import { createRadialGlowTexture } from './textures';

export interface SnowGlobeOptions {
  isMobile: boolean;
  reducedMotion: boolean;
  pixelRatio: number;
}

export interface SnowGlobeModel {
  group: THREE.Group;
  innerWorld: THREE.Group;
  hitSphere: THREE.Mesh;
  triggerShake: () => void;
  setTargetRotationY: (radians: number) => void;
  setOpacity: (opacity: number) => void;
  setPixelRatio: (dpr: number) => void;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

export function createSnowGlobe(options: SnowGlobeOptions): SnowGlobeModel {
  const { isMobile, reducedMotion } = options;
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // -------------------------------------------------------------------------
  // 1. Soft Pulsing Golden Aura Sprite Behind the Globe
  // -------------------------------------------------------------------------
  const auraTex = createRadialGlowTexture(256, [
    [0, 'rgba(242, 193, 78, 0.55)'],
    [0.38, 'rgba(242, 193, 78, 0.2)'],
    [0.72, 'rgba(158, 27, 50, 0.06)'],
    [1, 'rgba(11, 20, 55, 0)'],
  ]);
  textures.push(auraTex);

  const auraMat = trackMat(
    new THREE.SpriteMaterial({
      map: auraTex,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const auraSprite = new THREE.Sprite(auraMat);
  auraSprite.scale.set(5.4, 5.4, 1);
  auraSprite.position.set(0, 0.1, -1.2);
  auraSprite.renderOrder = 1;
  group.add(auraSprite);

  // Pivot group for gentle shake wobble
  const shakePivot = new THREE.Group();
  group.add(shakePivot);

  // -------------------------------------------------------------------------
  // 2. Cranberry Red & Gold Pedestal Base (LatheGeometry)
  // -------------------------------------------------------------------------
  const baseProfile = [
    new THREE.Vector2(0.0, -1.92),
    new THREE.Vector2(1.24, -1.92),
    new THREE.Vector2(1.26, -1.8),
    new THREE.Vector2(1.16, -1.72),
    new THREE.Vector2(1.06, -1.35),
    new THREE.Vector2(1.14, -1.2),
    new THREE.Vector2(0.95, -1.12),
    new THREE.Vector2(0.0, -1.12),
  ];
  const baseGeo = trackGeo(new THREE.LatheGeometry(baseProfile, 36));
  const cranberryBaseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9e1b32,
      roughness: 0.32,
      metalness: 0.16,
      transparent: true,
      opacity: 1,
    }),
  );
  const baseMesh = new THREE.Mesh(baseGeo, cranberryBaseMat);
  shakePivot.add(baseMesh);

  // Brushed gold trim rings on top & bottom of pedestal
  const goldTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf2c14e,
      roughness: 0.22,
      metalness: 0.9,
      emissive: 0x3a2604,
      emissiveIntensity: 0.2,
      transparent: true,
      opacity: 1,
    }),
  );

  const upperRingGeo = trackGeo(new THREE.TorusGeometry(1.12, 0.052, 12, 40));
  upperRingGeo.rotateX(Math.PI / 2);
  const upperRing = new THREE.Mesh(upperRingGeo, goldTrimMat);
  upperRing.position.y = -1.2;
  shakePivot.add(upperRing);

  const lowerRingGeo = trackGeo(new THREE.TorusGeometry(1.25, 0.045, 12, 40));
  lowerRingGeo.rotateX(Math.PI / 2);
  const lowerRing = new THREE.Mesh(lowerRingGeo, goldTrimMat);
  lowerRing.position.y = -1.82;
  shakePivot.add(lowerRing);

  // -------------------------------------------------------------------------
  // 3. Inner Rotating Winter Diorama (`innerWorld`)
  // -------------------------------------------------------------------------
  const innerWorld = new THREE.Group();
  innerWorld.position.y = 0.05;
  shakePivot.add(innerWorld);

  // Snowy base mound inside sphere
  const snowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfaf4e8,
      roughness: 0.85,
      metalness: 0.02,
      transparent: true,
      opacity: 1,
    }),
  );

  const moundGeo = trackGeo(new THREE.CylinderGeometry(1.24, 1.05, 0.36, 32));
  const mound = new THREE.Mesh(moundGeo, snowMat);
  mound.position.y = -0.96;
  innerWorld.add(mound);

  const driftCapGeo = trackGeo(new THREE.SphereGeometry(1.26, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.28));
  const driftCap = new THREE.Mesh(driftCapGeo, snowMat);
  driftCap.scale.set(1, 0.34, 1);
  driftCap.position.y = -1.03;
  innerWorld.add(driftCap);

  // Decorated Christmas Tree
  const treeGroup = new THREE.Group();
  treeGroup.position.set(-0.32, -0.78, -0.1);
  innerWorld.add(treeGroup);

  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85, transparent: true, opacity: 1 }),
  );
  const pineMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x185c37, roughness: 0.7, metalness: 0.05, transparent: true, opacity: 1 }),
  );

  const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 0.28, 8)), trunkMat);
  trunk.position.y = 0.12;
  treeGroup.add(trunk);

  const tiers = [
    { r: 0.46, h: 0.5, y: 0.44 },
    { r: 0.36, h: 0.44, y: 0.74 },
    { r: 0.26, h: 0.38, y: 1.02 },
    { r: 0.16, h: 0.28, y: 1.24 },
  ];
  for (const t of tiers) {
    const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(t.r, t.h, 10)), pineMat);
    cone.position.y = t.y;
    treeGroup.add(cone);
  }

  // Golden star topper
  const topperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf2c14e,
      emissive: 0xf2c14e,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 1,
    }),
  );
  const topper = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.11, 0)), topperMat);
  topper.position.y = 1.44;
  treeGroup.add(topper);

  // Blinking tree ornament lights
  interface TreeBulb {
    mesh: THREE.Mesh;
    mat: THREE.MeshStandardMaterial;
    phase: number;
    speed: number;
  }
  const treeBulbs: TreeBulb[] = [];
  const bulbGeo = trackGeo(new THREE.SphereGeometry(0.036, 8, 8));
  const bulbColors = [0xf2c14e, 0xff4057, 0xfff8ec, 0x4fd1c5];

  for (let i = 0; i < 14; i++) {
    const level = i / 14;
    const angle = i * 2.35;
    const radius = THREE.MathUtils.lerp(0.41, 0.13, level);
    const y = THREE.MathUtils.lerp(0.32, 1.18, level);
    const col = bulbColors[i % bulbColors.length];
    const bMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.1,
        roughness: 0.25,
        transparent: true,
        opacity: 1,
      }),
    );
    const bulb = new THREE.Mesh(bulbGeo, bMat);
    bulb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    treeGroup.add(bulb);
    treeBulbs.push({
      mesh: bulb,
      mat: bMat,
      phase: i * 0.9,
      speed: 1.8 + (i % 4) * 0.55,
    });
  }

  // Cosy Cottage with Lit Amber Window
  const cottage = new THREE.Group();
  cottage.position.set(0.44, -0.76, 0.16);
  cottage.rotation.y = -0.45;
  innerWorld.add(cottage);

  const wallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xebd9be, roughness: 0.78, transparent: true, opacity: 1 }),
  );
  const roofMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8d1b30, roughness: 0.65, transparent: true, opacity: 1 }),
  );
  const windowGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd27d,
      emissive: 0xffa733,
      emissiveIntensity: 1.75,
      roughness: 0.25,
      transparent: true,
      opacity: 1,
    }),
  );

  const cabinBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.34, 0.4)), wallMat);
  cabinBody.position.y = 0.17;
  cottage.add(cabinBody);

  const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.38, 0.28, 4)), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.46;
  cottage.add(roof);

  // Snow blanket cap on roof
  const snowRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.35, 0.14, 4)), snowMat);
  snowRoof.rotation.y = Math.PI / 4;
  snowRoof.position.y = 0.53;
  cottage.add(snowRoof);

  // Chimney
  const chimney = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.18, 0.08)), cranberryBaseMat);
  chimney.position.set(-0.1, 0.52, -0.06);
  cottage.add(chimney);

  // Glowing windows on front & sides
  const frontWin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.12, 0.03)), windowGlowMat);
  frontWin.position.set(0, 0.2, 0.2);
  cottage.add(frontWin);

  const sideWin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.11, 0.11)), windowGlowMat);
  sideWin.position.set(0.23, 0.2, 0);
  cottage.add(sideWin);

  // -------------------------------------------------------------------------
  // 4. 5 Perimeter Vignette Landmarks (spaced every 72 deg around diorama)
  // -------------------------------------------------------------------------
  const placeOnRing = (obj: THREE.Object3D, sideIdx: number, radius = 0.82) => {
    const angle = (sideIdx * Math.PI * 2) / 5 + 0.35;
    obj.position.set(Math.cos(angle) * radius, -0.78, Math.sin(angle) * radius);
    innerWorld.add(obj);
  };

  // Side 1 accent: Glowing Lantern Post
  const lanternGroup = new THREE.Group();
  const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.024, 0.36, 6)), goldTrimMat);
  post.position.y = 0.18;
  lanternGroup.add(post);
  const lamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 8, 8)), windowGlowMat);
  lamp.position.y = 0.38;
  lanternGroup.add(lamp);
  placeOnRing(lanternGroup, 0);

  // Side 2 accent: Snowman
  const snowman = new THREE.Group();
  const smBot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 10)), snowMat);
  smBot.position.y = 0.1;
  const smMid = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 10, 10)), snowMat);
  smMid.position.y = 0.24;
  const smHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 10, 10)), snowMat);
  smHead.position.y = 0.35;
  const smScarf = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.058, 0.016, 6, 12)), cranberryBaseMat);
  smScarf.rotation.x = Math.PI / 2;
  smScarf.position.y = 0.3;
  snowman.add(smBot, smMid, smHead, smScarf);
  placeOnRing(snowman, 1);

  // Side 3 accent: Mini Pine Sapling
  const sapling = new THREE.Group();
  const sapCone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.16, 0.38, 8)), pineMat);
  sapCone.position.y = 0.2;
  sapling.add(sapCone);
  placeOnRing(sapling, 2);

  // Side 4 accent: Wrapped Gift Cluster (Secret Santa!)
  const gifts = new THREE.Group();
  const g1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.14, 0.16)), cranberryBaseMat);
  g1.position.set(-0.04, 0.07, 0);
  const g2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.12, 0.13)), goldTrimMat);
  g2.position.set(0.08, 0.06, 0.05);
  g2.rotation.y = 0.4;
  gifts.add(g1, g2);
  placeOnRing(gifts, 3);

  // Side 5 accent: Golden Bell Arch
  const bellGroup = new THREE.Group();
  const bell = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.09, 0.16, 10)), goldTrimMat);
  bell.position.y = 0.18;
  const bellStand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.14, 0.018, 6, 16, Math.PI)), cranberryBaseMat);
  bellStand.position.y = 0.12;
  bellGroup.add(bell, bellStand);
  placeOnRing(bellGroup, 4);

  // -------------------------------------------------------------------------
  // 5. Internal Falling & Shake-Burst Snow (constrained inside sphere r < 1.38)
  // -------------------------------------------------------------------------
  const innerSnowTex = createRadialGlowTexture(32, [
    [0, 'rgba(255, 255, 255, 1)'],
    [0.5, 'rgba(255, 248, 236, 0.8)'],
    [1, 'rgba(255, 248, 236, 0)'],
  ]);
  textures.push(innerSnowTex);

  const innerSnowCount = reducedMotion ? 60 : isMobile ? 120 : 200;
  const iPositions = new Float32Array(innerSnowCount * 3);
  const iVelocities = new Float32Array(innerSnowCount * 3);
  const iSizes = new Float32Array(innerSnowCount);
  const maxInnerR = 1.36;

  for (let i = 0; i < innerSnowCount; i++) {
    // Random point inside sphere above snowy ground (y > -0.68)
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const rad = Math.cbrt(Math.random()) * maxInnerR;
    iPositions[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
    iPositions[i * 3 + 1] = Math.max(-0.62, rad * Math.cos(phi));
    iPositions[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);

    iVelocities[i * 3] = 0;
    iVelocities[i * 3 + 1] = -(0.14 + Math.random() * 0.18);
    iVelocities[i * 3 + 2] = 0;
    iSizes[i] = 2.6 + Math.random() * 2.6;
  }

  const innerSnowGeo = trackGeo(new THREE.BufferGeometry());
  const iPosAttr = new THREE.BufferAttribute(iPositions, 3);
  iPosAttr.setUsage(THREE.DynamicDrawUsage);
  innerSnowGeo.setAttribute('position', iPosAttr);
  innerSnowGeo.setAttribute('aSize', new THREE.BufferAttribute(iSizes, 1));

  const innerSnowMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: innerSnowTex },
        uPixelRatio: { value: options.pixelRatio },
        uOpacity: { value: 1 },
      },
      vertexShader: `
        attribute float aSize;
        uniform float uPixelRatio;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (11.0 / max(1.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uOpacity;
        void main() {
          vec4 tex = texture2D(uMap, gl_PointCoord);
          if (tex.a < 0.04) discard;
          gl_FragColor = vec4(tex.rgb, tex.a * 0.9 * uOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
    }),
  );

  const innerSnowPoints = new THREE.Points(innerSnowGeo, innerSnowMat);
  innerSnowPoints.renderOrder = 3;
  shakePivot.add(innerSnowPoints);

  // -------------------------------------------------------------------------
  // 6. Lightweight Fresnel Glass Sphere (ShaderMaterial, crisp shine & rim)
  // -------------------------------------------------------------------------
  const glassGeo = trackGeo(new THREE.SphereGeometry(1.52, isMobile ? 32 : 44, isMobile ? 24 : 32));
  const glassMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: {
        uOpacity: { value: 1.0 },
        uRimColor: { value: new THREE.Color('#FFF4D4') },
        uGlassTint: { value: new THREE.Color('#9EC5FF') },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPosition.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform vec3 uRimColor;
        uniform vec3 uGlassTint;
        varying vec3 vNormalView;
        varying vec3 vViewPos;

        void main() {
          vec3 N = normalize(vNormalView);
          vec3 V = normalize(vViewPos);
          float ndotv = clamp(dot(N, V), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.75);

          // Crisp soft studio highlight near upper-left curve of glass
          vec3 lightDir = normalize(vec3(-0.55, 0.72, 0.45));
          vec3 H = normalize(lightDir + V);
          float spec = pow(max(dot(N, H), 0.0), 48.0);

          vec3 col = mix(uGlassTint, uRimColor, fresnel * 0.7) + vec3(1.0, 0.98, 0.92) * spec * 0.85;
          float alpha = clamp(0.06 + fresnel * 0.56 + spec * 0.45, 0.0, 0.82) * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
    }),
  );
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.position.y = 0.05;
  glassMesh.renderOrder = 6;
  shakePivot.add(glassMesh);

  // Invisible hit proxy sphere for reliable tap/click raycasting
  const hitGeo = trackGeo(new THREE.SphereGeometry(1.65, 16, 12));
  const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
  const hitSphere = new THREE.Mesh(hitGeo, hitMat);
  hitSphere.position.y = 0.05;
  shakePivot.add(hitSphere);

  // -------------------------------------------------------------------------
  // Interaction & Animation State
  // -------------------------------------------------------------------------
  let targetRotY = 0;
  let currentRotY = 0;
  let shakeEnergy = 0;
  let shakePhase = 0;
  let currentOpacity = 1;

  function triggerShake() {
    shakeEnergy = reducedMotion ? 0.35 : 1.0;
    shakePhase = 0;

    // Burst internal snowflakes upward in a festive swirl
    for (let i = 0; i < innerSnowCount; i++) {
      const x = iPositions[i * 3];
      const z = iPositions[i * 3 + 2];
      iVelocities[i * 3] = -z * 1.1 + (Math.random() - 0.5) * 0.6;
      iVelocities[i * 3 + 1] = 0.85 + Math.random() * 1.25;
      iVelocities[i * 3 + 2] = x * 1.1 + (Math.random() - 0.5) * 0.6;
    }
  }

  function setTargetRotationY(radians: number) {
    targetRotY = radians;
  }

  function setOpacity(opacity: number) {
    currentOpacity = THREE.MathUtils.clamp(opacity, 0, 1);
    group.visible = currentOpacity > 0.01;
    glassMat.uniforms.uOpacity.value = currentOpacity;
    innerSnowMat.uniforms.uOpacity.value = currentOpacity;
    auraMat.opacity = currentOpacity * 0.75;

    for (const mat of materials) {
      if (mat !== glassMat && mat !== innerSnowMat && mat !== auraMat && mat !== hitMat && 'opacity' in mat) {
        (mat as THREE.MeshStandardMaterial).opacity = currentOpacity;
      }
    }
  }

  function setPixelRatio(dpr: number) {
    innerSnowMat.uniforms.uPixelRatio.value = dpr;
  }

  function update(dt: number, elapsed: number) {
    if (!group.visible) return;

    // Weighted, eased globe rotation toward target scroll side
    currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, 6.5, dt);
    innerWorld.rotation.y = currentRotY;

    // Soft pulsing aura around globe
    const auraPulse = reducedMotion ? 1.0 : 0.92 + 0.1 * Math.sin(elapsed * 0.85);
    auraSprite.scale.set(5.4 * auraPulse, 5.4 * auraPulse, 1);
    auraMat.opacity = currentOpacity * (0.62 + 0.16 * Math.sin(elapsed * 0.85));

    // Softly blink tree fairy lights
    for (const bulb of treeBulbs) {
      const blink = reducedMotion ? 1.0 : 0.65 + 0.55 * Math.sin(elapsed * bulb.speed + bulb.phase);
      bulb.mat.emissiveIntensity = blink;
    }

    // Damped shake wobble on tap
    if (shakeEnergy > 0.005) {
      shakePhase += dt * 24;
      shakePivot.rotation.z = Math.sin(shakePhase) * 0.12 * shakeEnergy;
      shakePivot.rotation.x = Math.cos(shakePhase * 0.8) * 0.06 * shakeEnergy;
      shakeEnergy *= Math.exp(-3.4 * dt);
    } else {
      shakePivot.rotation.z = THREE.MathUtils.damp(shakePivot.rotation.z, 0, 8, dt);
      shakePivot.rotation.x = THREE.MathUtils.damp(shakePivot.rotation.x, 0, 8, dt);
    }

    // Update internal snow physics inside the sphere
    const settleGravity = 0.42;
    const baseFallSpeed = -0.18;
    for (let i = 0; i < innerSnowCount; i++) {
      const ix = i * 3;
      const iy = ix + 1;
      const iz = ix + 2;

      // Ease velocities gently back toward slow downward drift
      iVelocities[ix] *= Math.exp(-1.5 * dt);
      iVelocities[iz] *= Math.exp(-1.5 * dt);
      iVelocities[iy] = THREE.MathUtils.lerp(iVelocities[iy], baseFallSpeed, 1 - Math.exp(-settleGravity * dt));

      let x = iPositions[ix] + (iVelocities[ix] + Math.sin(elapsed + i) * 0.04) * dt;
      let y = iPositions[iy] + iVelocities[iy] * dt;
      let z = iPositions[iz] + (iVelocities[iz] + Math.cos(elapsed + i) * 0.04) * dt;

      // Respawn at top inside dome if settled onto snowy ground
      if (y < -0.68) {
        const theta = Math.random() * Math.PI * 2;
        const r = Math.random() * 0.95;
        x = Math.cos(theta) * r;
        z = Math.sin(theta) * r;
        y = 0.95 + Math.random() * 0.35;
      }

      // Clamp inside spherical glass wall
      const distSq = x * x + y * y + z * z;
      if (distSq > maxInnerR * maxInnerR) {
        const inv = maxInnerR / Math.sqrt(distSq);
        x *= inv;
        y *= inv;
        z *= inv;
        iVelocities[ix] *= -0.4;
        iVelocities[iz] *= -0.4;
      }

      iPositions[ix] = x;
      iPositions[iy] = y;
      iPositions[iz] = z;
    }
    iPosAttr.needsUpdate = true;
  }

  function dispose() {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  }

  return {
    group,
    innerWorld,
    hitSphere,
    triggerShake,
    setTargetRotationY,
    setOpacity,
    setPixelRatio,
    update,
    dispose,
  };
}
