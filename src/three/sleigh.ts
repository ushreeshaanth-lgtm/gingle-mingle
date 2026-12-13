import * as THREE from 'three';

export interface SleighModel {
  group: THREE.Group;
  trailEmitter: THREE.Object3D;
  updateGallop: (elapsed: number) => void;
  setOpacity: (opacity: number) => void;
  dispose: () => void;
}

export function createSleighModel(): SleighModel {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Materials
  const cranberryMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9e1b32,
      roughness: 0.32,
      metalness: 0.14,
      transparent: true,
      opacity: 1,
    }),
  );

  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf2c14e,
      roughness: 0.22,
      metalness: 0.88,
      emissive: 0x5c3e08,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 1,
    }),
  );

  const snowWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff8ec,
      roughness: 0.72,
      metalness: 0.02,
      transparent: true,
      opacity: 1,
    }),
  );

  const sackMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8a5a32,
      roughness: 0.82,
      metalness: 0.04,
      transparent: true,
      opacity: 1,
    }),
  );

  const reindeerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5d3b24,
      roughness: 0.65,
      metalness: 0.08,
      emissive: 0x1a0e06,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 1,
    }),
  );

  const antlerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdab46a,
      roughness: 0.4,
      metalness: 0.55,
      transparent: true,
      opacity: 1,
    }),
  );

  const noseGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xff3b4e,
      emissive: 0xff2238,
      emissiveIntensity: 1.8,
      roughness: 0.2,
      transparent: true,
      opacity: 1,
    }),
  );

  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4c7a5,
      roughness: 0.6,
      transparent: true,
      opacity: 1,
    }),
  );

  const giftGreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d6b45,
      roughness: 0.45,
      transparent: true,
      opacity: 1,
    }),
  );

  // -------------------------------------------------------------------------
  // 1. Sleigh Hull & Curved Gold Runners (oriented facing +X)
  // -------------------------------------------------------------------------
  const sleighSub = new THREE.Group();
  group.add(sleighSub);

  const runnerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.75, -0.32, 0),
    new THREE.Vector3(0.0, -0.34, 0),
    new THREE.Vector3(0.68, -0.31, 0),
    new THREE.Vector3(0.95, -0.14, 0),
    new THREE.Vector3(0.86, 0.06, 0),
  ]);
  const runnerGeo = trackGeo(new THREE.TubeGeometry(runnerCurve, 22, 0.032, 8, false));

  for (const zOffset of [-0.28, 0.28]) {
    const runner = new THREE.Mesh(runnerGeo, goldMat);
    runner.position.z = zOffset;
    sleighSub.add(runner);

    // Runner struts
    const strutGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 6));
    for (const xPos of [-0.42, 0.35]) {
      const strut = new THREE.Mesh(strutGeo, goldMat);
      strut.position.set(xPos, -0.2, zOffset);
      sleighSub.add(strut);
    }
  }

  // Sleigh Side Profile Extrusion
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-0.66, -0.1);
  hullShape.lineTo(0.55, -0.1);
  hullShape.quadraticCurveTo(0.75, 0.05, 0.62, 0.32);
  hullShape.lineTo(0.32, 0.28);
  hullShape.quadraticCurveTo(0.15, 0.14, -0.12, 0.16);
  hullShape.lineTo(-0.46, 0.44);
  hullShape.quadraticCurveTo(-0.72, 0.42, -0.66, -0.1);

  const hullGeo = trackGeo(
    new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 2,
    }),
  );
  hullGeo.translate(0, 0, -0.28);
  const hullMesh = new THREE.Mesh(hullGeo, cranberryMat);
  sleighSub.add(hullMesh);

  // Gold crest bar along the front lip
  const frontBarGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.64, 8));
  frontBarGeo.rotateX(Math.PI / 2);
  const frontBar = new THREE.Mesh(frontBarGeo, goldMat);
  frontBar.position.set(0.62, 0.32, 0);
  sleighSub.add(frontBar);

  // -------------------------------------------------------------------------
  // 2. Santa & Gift Sack
  // -------------------------------------------------------------------------
  const santaGroup = new THREE.Group();
  santaGroup.position.set(0.08, 0.15, 0);
  sleighSub.add(santaGroup);

  const coatGeo = trackGeo(new THREE.ConeGeometry(0.2, 0.42, 10));
  const coat = new THREE.Mesh(coatGeo, cranberryMat);
  coat.position.y = 0.2;
  santaGroup.add(coat);

  const headGeo = trackGeo(new THREE.SphereGeometry(0.11, 10, 10));
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.set(0.02, 0.46, 0);
  santaGroup.add(head);

  const beardGeo = trackGeo(new THREE.ConeGeometry(0.09, 0.16, 8));
  beardGeo.rotateX(Math.PI);
  const beard = new THREE.Mesh(beardGeo, snowWhiteMat);
  beard.position.set(0.08, 0.38, 0);
  santaGroup.add(beard);

  const hatBrimGeo = trackGeo(new THREE.TorusGeometry(0.105, 0.028, 6, 12));
  hatBrimGeo.rotateX(Math.PI / 2);
  const hatBrim = new THREE.Mesh(hatBrimGeo, snowWhiteMat);
  hatBrim.position.set(0.01, 0.53, 0);
  santaGroup.add(hatBrim);

  const hatConeGeo = trackGeo(new THREE.ConeGeometry(0.1, 0.22, 9));
  const hatCone = new THREE.Mesh(hatConeGeo, cranberryMat);
  hatCone.position.set(-0.02, 0.63, 0);
  hatCone.rotation.z = 0.28;
  santaGroup.add(hatCone);

  const pomGeo = trackGeo(new THREE.SphereGeometry(0.036, 8, 8));
  const pom = new THREE.Mesh(pomGeo, snowWhiteMat);
  pom.position.set(-0.08, 0.73, 0);
  santaGroup.add(pom);

  // Gift Sack + Presents
  const sackGeo = trackGeo(new THREE.DodecahedronGeometry(0.24, 1));
  const sack = new THREE.Mesh(sackGeo, sackMat);
  sack.scale.set(1.05, 1.15, 0.95);
  sack.position.set(-0.34, 0.3, 0.04);
  sleighSub.add(sack);

  const box1Geo = trackGeo(new THREE.BoxGeometry(0.18, 0.18, 0.18));
  const box1 = new THREE.Mesh(box1Geo, goldMat);
  box1.position.set(-0.38, 0.48, -0.1);
  box1.rotation.set(0.2, 0.4, -0.2);
  sleighSub.add(box1);

  const box2Geo = trackGeo(new THREE.BoxGeometry(0.15, 0.15, 0.15));
  const box2 = new THREE.Mesh(box2Geo, giftGreenMat);
  box2.position.set(-0.24, 0.46, 0.14);
  box2.rotation.set(-0.15, 0.3, 0.15);
  sleighSub.add(box2);

  // -------------------------------------------------------------------------
  // 3. Reindeer Silhouettes (2-reindeer tandem team ahead at +X)
  // -------------------------------------------------------------------------
  const legPairs: Array<{ front: THREE.Mesh; back: THREE.Mesh; phase: number }> = [];

  const bodyGeo = trackGeo(new THREE.CapsuleGeometry(0.11, 0.32, 4, 8));
  bodyGeo.rotateZ(Math.PI / 2);
  const neckGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.075, 0.24, 7));
  const deerHeadGeo = trackGeo(new THREE.ConeGeometry(0.068, 0.2, 7));
  deerHeadGeo.rotateZ(-Math.PI / 2);
  const legGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.016, 0.28, 6));
  const antlerStemGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.014, 0.2, 5));
  const noseGeo = trackGeo(new THREE.SphereGeometry(0.03, 8, 8));

  const deerOffsets = [
    { x: 1.55, y: 0.08, z: -0.18, isLead: false, phase: 0 },
    { x: 2.15, y: 0.16, z: 0.16, isLead: true, phase: 1.1 },
  ];

  for (const cfg of deerOffsets) {
    const deer = new THREE.Group();
    deer.position.set(cfg.x, cfg.y, cfg.z);
    group.add(deer);

    const body = new THREE.Mesh(bodyGeo, reindeerMat);
    deer.add(body);

    const neck = new THREE.Mesh(neckGeo, reindeerMat);
    neck.position.set(0.18, 0.14, 0);
    neck.rotation.z = -0.45;
    deer.add(neck);

    const dHead = new THREE.Mesh(deerHeadGeo, reindeerMat);
    dHead.position.set(0.3, 0.25, 0);
    deer.add(dHead);

    // Antlers
    for (const side of [-1, 1]) {
      const antler = new THREE.Mesh(antlerStemGeo, antlerMat);
      antler.position.set(0.22, 0.36, side * 0.045);
      antler.rotation.set(side * 0.35, 0, 0.25);
      deer.add(antler);
    }

    if (cfg.isLead) {
      const nose = new THREE.Mesh(noseGeo, noseGlowMat);
      nose.position.set(0.4, 0.25, 0);
      deer.add(nose);
    }

    const frontLeg = new THREE.Mesh(legGeo, reindeerMat);
    frontLeg.position.set(0.14, -0.18, 0);
    deer.add(frontLeg);

    const backLeg = new THREE.Mesh(legGeo, reindeerMat);
    backLeg.position.set(-0.14, -0.18, 0);
    deer.add(backLeg);

    legPairs.push({ front: frontLeg, back: backLeg, phase: cfg.phase });
  }

  // Subtle gold rein lines from sleigh front bar to reindeer
  const reinPoints1 = [new THREE.Vector3(0.62, 0.32, -0.15), new THREE.Vector3(1.68, 0.22, -0.18)];
  const reinPoints2 = [new THREE.Vector3(0.62, 0.32, 0.15), new THREE.Vector3(2.28, 0.3, 0.16)];
  const reinGeo1 = trackGeo(new THREE.BufferGeometry().setFromPoints(reinPoints1));
  const reinGeo2 = trackGeo(new THREE.BufferGeometry().setFromPoints(reinPoints2));
  const reinMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0xf2c14e,
      transparent: true,
      opacity: 0.75,
    }),
  );
  group.add(new THREE.Line(reinGeo1, reinMat));
  group.add(new THREE.Line(reinGeo2, reinMat));

  // Trail emitter anchor behind the sleigh runners
  const trailEmitter = new THREE.Object3D();
  trailEmitter.position.set(-0.78, -0.22, 0);
  sleighSub.add(trailEmitter);

  function updateGallop(elapsed: number) {
    for (const pair of legPairs) {
      const swing = Math.sin(elapsed * 7.5 + pair.phase) * 0.45;
      pair.front.rotation.z = swing;
      pair.back.rotation.z = -swing * 0.9;
    }
  }

  function setOpacity(opacity: number) {
    const clamped = THREE.MathUtils.clamp(opacity, 0, 1);
    for (const mat of materials) {
      if ('opacity' in mat) {
        (mat as THREE.MeshStandardMaterial).opacity =
          mat === reinMat ? clamped * 0.75 : clamped;
      }
    }
    group.visible = clamped > 0.01;
  }

  function dispose() {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
  }

  return {
    group,
    trailEmitter,
    updateGallop,
    setOpacity,
    dispose,
  };
}
