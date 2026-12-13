import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createSkyAndSnowSystem } from './skyAndSnow';
import { createSleighModel } from './sleigh';
import { createSnowGlobe } from './snowGlobe';

export interface ExperienceController {
  setSleighPose: (x: number, y: number, z: number, rotZ: number, opacity: number, emitTrail: boolean) => void;
  setGlobeState: (opacity: number, scale: number, rotationY: number) => void;
  shakeGlobe: () => void;
  dispose: () => void;
}

export interface ExperienceCallbacks {
  onReady: () => void;
  onWebGLUnavailable: () => void;
  onGlobeTapped: () => void;
}

const _trailWorld = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function hasWebGLSupport(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

export function initThreeExperience(
  container: HTMLElement,
  reducedMotion: boolean,
  callbacks: ExperienceCallbacks,
): ExperienceController | null {
  if (!hasWebGLSupport()) {
    callbacks.onWebGLUnavailable();
    return null;
  }

  const isSoftwareGl = detectSoftwareWebGL();
  const isMobile = window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;
  const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    callbacks.onWebGLUnavailable();
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.25, 8.6);

  // Procedural Studio Environment Reflection for warm gold & glass richness
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  pmremGenerator.dispose();

  // Warm / Cool 3-point Lighting Rig
  const hemiLight = new THREE.HemisphereLight(0xa8c5ff, 0x161b3e, 0.95);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffe7b8, 1.8);
  keyLight.position.set(4.5, 6.0, 5.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7aa7ff, 0.85);
  rimLight.position.set(-5.0, 3.0, -4.0);
  scene.add(rimLight);

  const innerWarmLight = new THREE.PointLight(0xffb84d, 1.4, 8);
  innerWarmLight.position.set(0.4, 0.2, 2.2);
  scene.add(innerWarmLight);

  // Subsystems
  const skyAndSnow = createSkyAndSnowSystem({ isMobile, reducedMotion, pixelRatio });
  scene.add(skyAndSnow.group);

  const sleigh = createSleighModel();
  sleigh.setOpacity(0);
  scene.add(sleigh.group);

  const globe = createSnowGlobe({ isMobile, reducedMotion, pixelRatio });
  globe.setOpacity(0);
  scene.add(globe.group);

  // Layout helper for responsive mobile vs desktop positioning of the snow globe
  let globeBaseScale = 1;
  let globeVisibilityScale = 1;
  let globeTargetOpacity = 0;

  function updateResponsiveLayout() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    // Slightly widen FOV on very narrow portrait phones so globe & sleigh fit comfortably
    camera.fov = w < 480 ? 52 : w < 768 ? 48 : 44;
    camera.updateProjectionMatrix();

    if (w < 768) {
      globe.group.position.set(0, 1.15, 0);
      globeBaseScale = w < 390 ? 0.72 : 0.78;
      sleigh.group.scale.setScalar(0.68);
    } else {
      globe.group.position.set(-1.65, 0.08, 0);
      globeBaseScale = 1.02;
      sleigh.group.scale.setScalar(0.95);
    }

    globe.group.scale.setScalar(globeBaseScale * globeVisibilityScale);
  }
  updateResponsiveLayout();

  // Pre-compile shaders on hardware WebGL to prevent initial frame hitch
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Pointer parallax & snow interaction state
  let pointerNdcX = 0;
  let pointerNdcY = 0;
  let pointerWorldX = 0;
  let pointerWorldY = 0;
  let pointerActive = false;
  let lastSparkleTime = 0;
  let lastTrailTime = 0;
  let shouldEmitSleighTrail = false;

  // Optional gentle device tilt parallax (no permission prompt requested)
  let tiltX = 0;
  let tiltY = 0;
  const onDeviceOrientation = (e: DeviceOrientationEvent) => {
    if (reducedMotion || e.gamma === null || e.beta === null) return;
    tiltX = THREE.MathUtils.clamp(e.gamma / 45, -1, 1) * 0.28;
    tiltY = THREE.MathUtils.clamp((e.beta - 40) / 45, -1, 1) * 0.18;
  };
  if (typeof DeviceOrientationEvent !== 'undefined' && !('requestPermission' in DeviceOrientationEvent)) {
    window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
  }

  const updatePointerWorld = (clientX: number, clientY: number) => {
    pointerNdcX = (clientX / window.innerWidth) * 2 - 1;
    pointerNdcY = -(clientY / window.innerHeight) * 2 + 1;
    pointerActive = true;

    // Project pointer onto z = 0 plane
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    pointerWorldX = pointerNdcX * halfW;
    pointerWorldY = pointerNdcY * halfH;
  };

  const onPointerMove = (e: PointerEvent) => {
    updatePointerWorld(e.clientX, e.clientY);
    const now = performance.now();
    if (!reducedMotion && now - lastSparkleTime > (isMobile ? 48 : 26)) {
      lastSparkleTime = now;
      skyAndSnow.emitSparkle(
        pointerWorldX + (Math.random() - 0.5) * 0.12,
        pointerWorldY + (Math.random() - 0.5) * 0.12,
        0.8,
      );
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    updatePointerWorld(e.clientX, e.clientY);
    skyAndSnow.emitBurst(pointerWorldX, pointerWorldY, 0.8, isMobile ? 8 : 12);

    // Raycast against snow globe hit proxy if visible (skip if tapping a UI button)
    const tappedButton = e.target instanceof Element && e.target.closest('button, a');
    if (globeTargetOpacity > 0.25 && !tappedButton) {
      _ndc.set(pointerNdcX, pointerNdcY);
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObject(globe.hitSphere, false);
      if (hits.length > 0) {
        globe.triggerShake();
        callbacks.onGlobeTapped();
      }
    }
  };

  const onPointerLeave = () => {
    pointerActive = false;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });

  // Resize & Orientation handling
  let resizeTimer = 0;
  const onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const nextDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      skyAndSnow.setPixelRatio(nextDpr);
      globe.setPixelRatio(nextDpr);
      updateResponsiveLayout();
    }, 80);
  };
  window.addEventListener('resize', onResize);

  // WebGL context loss safety
  const onContextLost = (e: Event) => {
    e.preventDefault();
    paused = true;
  };
  const onContextRestored = () => {
    paused = false;
    clock.getDelta();
    scheduleTick();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  // Visibility pause (battery & performance friendly)
  let paused = document.hidden;
  const onVisibilityChange = () => {
    paused = document.hidden;
    if (!paused) {
      clock.getDelta();
      scheduleTick();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  // Render Loop with software WebGL pacing (`afterDraw`)
  const clock = new THREE.Clock();
  let frameId = 0;
  let disposed = false;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed || paused) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed || paused) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    // Subtle camera parallax (mouse on desktop, tilt on mobile)
    if (!reducedMotion) {
      const targetCamX = (pointerActive ? pointerNdcX * 0.25 : 0) + tiltX;
      const targetCamY = 0.25 + (pointerActive ? pointerNdcY * 0.15 : 0) + tiltY;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.2, dt);
      camera.lookAt(0, 0.1, 0);
    }

    // Sleigh gallop + trail emission
    if (sleigh.group.visible) {
      sleigh.updateGallop(elapsed);
      if (shouldEmitSleighTrail && !reducedMotion) {
        const now = performance.now();
        if (now - lastTrailTime > (isMobile ? 42 : 24)) {
          lastTrailTime = now;
          sleigh.trailEmitter.getWorldPosition(_trailWorld);
          skyAndSnow.emitSparkle(
            _trailWorld.x + (Math.random() - 0.5) * 0.18,
            _trailWorld.y + (Math.random() - 0.5) * 0.18,
            _trailWorld.z,
            -0.35 - Math.random() * 0.35,
            (Math.random() - 0.5) * 0.25,
            8.5 + Math.random() * 6,
          );
        }
      }
    }

    // Update sky, snow, and globe
    skyAndSnow.update(dt, elapsed, pointerWorldX, pointerWorldY, pointerActive);
    globe.update(dt, elapsed);

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  function scheduleTick() {
    cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
    if (!disposed && !paused) {
      frameId = requestAnimationFrame(tick);
    }
  }

  // Kick off first render and notify caller
  scheduleTick();
  window.requestAnimationFrame(() => {
    callbacks.onReady();
  });

  function setSleighPose(
    x: number,
    y: number,
    z: number,
    rotZ: number,
    opacity: number,
    emitTrail: boolean,
  ) {
    sleigh.group.position.set(x, y, z);
    sleigh.group.rotation.z = rotZ;
    sleigh.setOpacity(opacity);
    shouldEmitSleighTrail = emitTrail && opacity > 0.05;
  }

  function setGlobeState(opacity: number, scale: number, rotationY: number) {
    globeTargetOpacity = opacity;
    globeVisibilityScale = scale;
    globe.setOpacity(opacity);
    globe.group.scale.setScalar(globeBaseScale * scale);
    globe.setTargetRotationY(rotationY);
  }

  function shakeGlobe() {
    globe.triggerShake();
  }

  function dispose() {
    disposed = true;
    cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
    window.clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('deviceorientation', onDeviceOrientation);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
    renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

    skyAndSnow.dispose();
    sleigh.dispose();
    globe.dispose();
    envTexture.dispose();
    renderer.dispose();
    if (renderer.domElement.parentElement === container) {
      container.removeChild(renderer.domElement);
    }
  }

  return {
    setSleighPose,
    setGlobeState,
    shakeGlobe,
    dispose,
  };
}
