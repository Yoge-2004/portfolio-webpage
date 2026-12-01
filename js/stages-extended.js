/* ==========================================================================
   stages-extended.js — 4 New Sculptural 3D Exhibition Frames (SOLID SRP):
     • Frame 02 (x=36,  z=-8)  : Academic Double-Helix & Brass Astrolabe
     • Frame 04 (x=72,  z=-16) : SHAP/LIME Explainable AI Crystal Prism Matrix
     • Frame 06 (x=108, z=-24) : Java 25 / Spring Boot 3 Meshed Gear Reactor
     • Frame 07 (x=126, z=-28) : Zero-XSS FastAPI Sliding-Bolt Crypto Vault
   ========================================================================== */

import {
  buildSculpturalPedestal,
  buildMechanicalGear,
  buildFiberConduit,
} from './geometry-kit.js';

export function buildExtendedStages(THREE, scene, { darkMetal, metalMat, tagHit }) {
  const updaters = [];
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe8c27a, metalness: 0.88, roughness: 0.2 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.18, roughness: 0.08, metalness: 0.9 });

  /* ========================================================================
     FRAME 02 (x=36, z=-8): Academic Double-Helix & Orbital Brass Astrolabe
     ======================================================================== */
  const pedEdu = buildSculpturalPedestal(THREE, scene, {
    x: 36, z: -8, radius: 3.4, accentHex: 0xe8c27a, accentCss: '#e8c27a', darkMetal, brassMat,
  });
  const eduGrp = pedEdu.grp;

  // Twin counter-twisted helical strands with glowing cross-rungs
  const helixGrp = new THREE.Group();
  helixGrp.position.set(-0.2, 0.2, 0);
  eduGrp.add(helixGrp);

  const strandA = [], strandB = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const ang = t * Math.PI * 3.2;
    const y = t * 2.85;
    const r = 0.62;
    strandA.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
    strandB.push(new THREE.Vector3(Math.cos(ang + Math.PI) * r, y, Math.sin(ang + Math.PI) * r));
    if (i > 1 && i < 31 && i % 3 === 0) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, r * 2, 8), brassMat);
      rung.position.set(0, y, 0);
      rung.rotation.z = Math.PI * 0.5;
      rung.rotation.y = -ang;
      helixGrp.add(rung);
    }
  }
  const cA = buildFiberConduit(THREE, helixGrp, strandA, { tubeColor: 0xf59e0b, packetColor: 0x38bdf8, radius: 0.028, packetCount: 3, speed: 0.36 });
  const cB = buildFiberConduit(THREE, helixGrp, strandB, { tubeColor: 0x38bdf8, packetColor: 0xf59e0b, radius: 0.028, packetCount: 3, speed: 0.36 });

  // 3 Nested Calibrated Brass Astrolabe Rings orbiting the helix
  const astro1 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.026, 10, 72), brassMat);
  const astro2 = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.02, 10, 72), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 }));
  const astro3 = new THREE.Mesh(new THREE.TorusGeometry(2.18, 0.016, 10, 84), brassMat);
  [astro1, astro2, astro3].forEach((r) => { r.position.set(-0.2, 1.58, 0); eduGrp.add(r); });

  // Levitating Academic Crystal Crown (9.40 CGPA Apex)
  const apexGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.26, 0),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.6, metalness: 0.8, roughness: 0.15 })
  );
  apexGem.position.set(-0.2, 3.25, 0);
  tagHit(apexGem, 'focus:education');
  eduGrp.add(apexGem);

  updaters.push((dt, elapsed) => {
    pedEdu.update(dt, elapsed);
    helixGrp.rotation.y += dt * 0.42;
    cA.update(elapsed, 1.0); cB.update(elapsed, 1.0);
    astro1.rotation.x += dt * 0.48; astro1.rotation.y += dt * 0.22;
    astro2.rotation.y -= dt * 0.36; astro2.rotation.z += dt * 0.28;
    astro3.rotation.x -= dt * 0.2;  astro3.rotation.z -= dt * 0.32;
    apexGem.rotation.y -= dt * 1.3;
    apexGem.position.y = 3.25 + Math.sin(elapsed * 2.1) * 0.07;
  });

  /* ========================================================================
     FRAME 04 (x=72, z=-16): SHAP & LIME Explainable AI Crystal Prism Matrix
     ======================================================================== */
  const pedXai = buildSculpturalPedestal(THREE, scene, {
    x: 72, z: -16, radius: 3.5, accentHex: 0xa78bfa, accentCss: '#a78bfa', darkMetal, brassMat,
  });
  const xaiGrp = pedXai.grp;

  // Central Levitating Octagonal Attribution Prism inside rotating hexagonal frame
  const prismMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa, emissive: 0x818cf8, emissiveIntensity: 0.65, roughness: 0.12, metalness: 0.72, flatShading: true,
  });
  const prism = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.25, 6), prismMat);
  prism.position.set(-0.2, 1.68, 0);
  tagHit(prism, 'focus:xai');

  const prismCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.95, 1),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true, transparent: true, opacity: 0.36 })
  );
  prismCage.position.copy(prism.position);
  xaiGrp.add(prism, prismCage);

  // 12 Kinetic SHAP Feature-Attribution 3D Bar Towers arranged in an illuminated amphitheater arc
  const barColors = [0xfb7185, 0xfb7185, 0xf59e0b, 0xf59e0b, 0xa78bfa, 0x38bdf8, 0x38bdf8, 0x34d399, 0x34d399, 0x38bdf8, 0xa78bfa, 0xf59e0b];
  const xaiBars = [];
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI * 0.85 + (i / 11) * Math.PI * 1.15;
    const bx = -0.2 + Math.cos(a) * 2.25;
    const bz = Math.sin(a) * 1.85;
    const baseH = 0.65 + (i % 4) * 0.35;

    const barMat = new THREE.MeshStandardMaterial({
      color: barColors[i], emissive: barColors[i], emissiveIntensity: 0.45, roughness: 0.25, metalness: 0.6,
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.22, baseH, 0.22), barMat);
    bar.position.set(bx, baseH * 0.5 + 0.05, bz);
    tagHit(bar, 'focus:xai');
    xaiGrp.add(bar);

    // Spectral beam connecting central prism to each SHAP tower
    const beamPts = [new THREE.Vector3(-0.2, 1.68, 0), new THREE.Vector3(bx, baseH + 0.2, bz)];
    const bGeo = new THREE.BufferGeometry().setFromPoints(beamPts);
    xaiGrp.add(new THREE.Line(bGeo, new THREE.LineBasicMaterial({ color: barColors[i], transparent: true, opacity: 0.42 })));

    xaiBars.push({ mesh: bar, baseH, phase: i * 0.62 });
  }

  updaters.push((dt, elapsed) => {
    pedXai.update(dt, elapsed);
    prism.rotation.y += dt * 0.9;
    prism.rotation.z = Math.sin(elapsed * 0.8) * 0.22;
    prism.position.y = 1.68 + Math.sin(elapsed * 1.7) * 0.08;
    prismCage.rotation.y -= dt * 0.45;
    prismCage.rotation.x += dt * 0.3;
    xaiBars.forEach((b) => {
      const sc = 0.72 + Math.sin(elapsed * 2.4 + b.phase) * 0.42;
      b.mesh.scale.y = sc;
      b.mesh.position.y = 0.06 + (b.baseH * sc) * 0.5;
    });
  });

  /* ========================================================================
     FRAME 06 (x=108, z=-24): Java 25 & Spring Boot 3 Meshed Gear ACID Reactor
     ======================================================================== */
  const pedBack = buildSculpturalPedestal(THREE, scene, {
    x: 108, z: -24, radius: 3.5, accentHex: 0xf59e0b, accentCss: '#f59e0b', darkMetal, brassMat,
  });
  const backGrp = pedBack.grp;

  // Central Glowing ACID Relational Database Cylinder Spine
  const dbCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 2.75, 24),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.5, roughness: 0.2, metalness: 0.75 })
  );
  dbCore.position.set(-0.2, 1.45, 0);
  tagHit(dbCore, 'focus:backend');
  backGrp.add(dbCore);

  // 3 Stacked Precision-Machined Interlocking Mechanical Gears (Controller -> Service -> Repository)
  const g1 = buildMechanicalGear(THREE, { radius: 1.55, teeth: 20, thickness: 0.14, mat: darkMetal, accentHex: 0xf59e0b });
  g1.position.set(-0.2, 0.65, 0);
  const g2 = buildMechanicalGear(THREE, { radius: 1.25, teeth: 16, thickness: 0.14, mat: brassMat, accentHex: 0x38bdf8 });
  g2.position.set(-0.2, 1.55, 0);
  const g3 = buildMechanicalGear(THREE, { radius: 0.98, teeth: 14, thickness: 0.13, mat: metalMat, accentHex: 0x34d399 });
  g3.position.set(-0.2, 2.42, 0);

  // 2 Vertical Meshing Pinion Gears on the flanks
  const sideGearL = buildMechanicalGear(THREE, { radius: 0.68, teeth: 12, thickness: 0.1, mat: brassMat, accentHex: 0xf59e0b });
  sideGearL.position.set(-2.15, 1.55, 0.25); sideGearL.rotation.z = Math.PI * 0.5;
  const sideGearR = buildMechanicalGear(THREE, { radius: 0.68, teeth: 12, thickness: 0.1, mat: metalMat, accentHex: 0x38bdf8 });
  sideGearR.position.set(1.75, 1.55, -0.25); sideGearR.rotation.z = Math.PI * 0.5;

  backGrp.add(g1, g2, g3, sideGearL, sideGearR);

  // 3 Vertical ACID Transaction Conduits racing around the reactor
  const acidConduits = [0, 1, 2].map((idx) => {
    const a = (idx / 3) * Math.PI * 2;
    const pts = [
      new THREE.Vector3(-0.2 + Math.cos(a) * 1.9, 0.12, Math.sin(a) * 1.9),
      new THREE.Vector3(-0.2 + Math.cos(a + 0.4) * 1.4, 1.5, Math.sin(a + 0.4) * 1.4),
      new THREE.Vector3(-0.2 + Math.cos(a + 0.8) * 0.7, 2.85, Math.sin(a + 0.8) * 0.7),
    ];
    return buildFiberConduit(THREE, backGrp, pts, { tubeColor: 0xf59e0b, packetColor: 0x34d399, radius: 0.018, packetCount: 2, speed: 0.52 });
  });

  updaters.push((dt, elapsed) => {
    pedBack.update(dt, elapsed);
    g1.rotation.y += dt * 0.55;
    g2.rotation.y -= dt * 0.85;
    g3.rotation.y += dt * 1.15;
    sideGearL.rotation.x += dt * 1.3;
    sideGearR.rotation.x -= dt * 1.3;
    acidConduits.forEach((c) => c.update(elapsed, 1.0));
  });

  /* ========================================================================
     FRAME 07 (x=126, z=-28): Zero-XSS FastAPI Sliding-Bolt Cryptographic Vault
     ======================================================================== */
  const pedSec = buildSculpturalPedestal(THREE, scene, {
    x: 126, z: -28, radius: 3.5, accentHex: 0x34d399, accentCss: '#34d399', darkMetal, brassMat,
  });
  const secGrp = pedSec.grp;

  const vaultCenter = new THREE.Group();
  vaultCenter.position.set(-0.2, 1.65, 0);
  secGrp.add(vaultCenter);

  // Glowing Emerald Encrypted JWT Crystal Core
  const jwtCore = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.46, 0),
    new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x34d399, emissiveIntensity: 0.72, roughness: 0.15, metalness: 0.78 })
  );
  tagHit(jwtCore, 'focus:security');
  vaultCenter.add(jwtCore);

  // 3 Concentric Counter-Rotating Vault Tumbler Rings
  const tum1 = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.06, 10, 48), darkMetal);
  const tum2 = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.055, 10, 56), brassMat);
  const tum3 = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.045, 10, 64), metalMat);
  vaultCenter.add(tum1, tum2, tum3);

  // 8 Radial Titanium Locking Bolts that physically slide in & out rhythmically
  const bolts = [];
  const boltGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.52, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bGrp = new THREE.Group();
    bGrp.rotation.z = a;
    const bolt = new THREE.Mesh(boltGeo, i % 2 ? brassMat : metalMat);
    bolt.position.y = 1.25;
    bGrp.add(bolt);
    vaultCenter.add(bGrp);
    bolts.push({ mesh: bolt, phase: i * 0.78 });
  }

  // Outer Icosahedral Firewall Shield
  const shield = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.05, 1),
    new THREE.MeshBasicMaterial({ color: 0x34d399, wireframe: true, transparent: true, opacity: 0.22 })
  );
  vaultCenter.add(shield);

  // Translucent Glass Containment Cylinders flanking the vault
  [-1.95, 1.95].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.3, 16), glassMat);
    pillar.position.set(-0.2 + px, 1.15, -0.45);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16), brassMat);
    cap.position.set(-0.2 + px, 2.34, -0.45);
    secGrp.add(pillar, cap);
  });

  updaters.push((dt, elapsed) => {
    pedSec.update(dt, elapsed);
    jwtCore.rotation.y += dt * 1.05;
    jwtCore.rotation.x += dt * 0.55;
    tum1.rotation.z += dt * 0.75; tum1.rotation.x += dt * 0.3;
    tum2.rotation.z -= dt * 0.55; tum2.rotation.y += dt * 0.45;
    tum3.rotation.x -= dt * 0.35; tum3.rotation.z += dt * 0.25;
    shield.rotation.y -= dt * 0.22;
    bolts.forEach((b) => {
      b.mesh.position.y = 1.18 + Math.sin(elapsed * 2.2 + b.phase) * 0.24;
    });
  });

  return {
    update(dt, elapsed, st) {
      for (let i = 0; i < updaters.length; i++) updaters[i](dt, elapsed, st);
    },
  };
}
