/* ==========================================================================
   stages.js — High-Detail Sculptural 3D Setpieces for Section Frames 01–05
   ========================================================================== */

import {
  buildSculpturalPedestal,
  buildCoolingFan,
  buildFiberConduit,
} from './geometry-kit.js';

function makeGalleryArtTexture(THREE, { badge, title, subtitle, metric, accent }) {
  const c = document.createElement('canvas');
  c.width = 448;
  c.height = 560;
  const g = c.getContext('2d');

  const grad = g.createLinearGradient(0, 0, 448, 560);
  grad.addColorStop(0, '#0d111a');
  grad.addColorStop(1, '#192030');
  g.fillStyle = grad;
  g.fillRect(0, 0, 448, 560);

  // Subtle corner brackets
  g.strokeStyle = accent;
  g.lineWidth = 3.5;
  g.strokeRect(18, 18, 412, 524);
  g.strokeStyle = 'rgba(255,255,255,0.14)';
  g.lineWidth = 1.2;
  g.strokeRect(30, 30, 388, 500);

  // Emblem seal with inner ring
  g.beginPath();
  g.arc(224, 132, 48, 0, Math.PI * 2);
  g.strokeStyle = accent;
  g.lineWidth = 2.8;
  g.stroke();
  g.fillStyle = 'rgba(245,158,11,0.12)';
  g.fill();

  g.beginPath();
  g.arc(224, 132, 38, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(255,255,255,0.25)';
  g.lineWidth = 1;
  g.stroke();

  g.fillStyle = accent;
  g.font = '700 19px ui-monospace, monospace';
  g.textAlign = 'center';
  g.fillText(badge, 224, 139);

  g.fillStyle = '#f5f3ef';
  g.font = '700 28px Georgia, serif';
  title.split('\n').forEach((line, i) => g.fillText(line, 224, 248 + i * 36));

  g.fillStyle = '#9ca3af';
  g.font = '500 15.5px ui-sans-serif, system-ui, sans-serif';
  subtitle.split('\n').forEach((line, i) => g.fillText(line, 224, 348 + i * 24));

  g.fillStyle = accent;
  g.font = '700 22px ui-monospace, monospace';
  g.fillText(metric, 224, 464);

  g.fillStyle = 'rgba(255,255,255,0.45)';
  g.font = '500 11.5px ui-monospace, monospace';
  g.fillText('YOGESHWARAN MUTHURAMAN · CHENNAI', 224, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

export function buildSectionStages(THREE, scene, { monTex, phoneTex, darkMetal, metalMat, tagHit }) {
  const updaters = [];
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe8c27a, metalness: 0.88, roughness: 0.22 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16, roughness: 0.08, metalness: 0.9 });

  /* ========================================================================
     FRAME 01 (x=16, z=-4): Career & Education Architectural Monolith Stage
     ======================================================================== */
  const ped1 = buildSculpturalPedestal(THREE, scene, {
    x: 18, z: -4, radius: 3.3, accentHex: 0xf59e0b, accentCss: '#f59e0b', darkMetal, brassMat,
  });
  const careerGrp = ped1.grp;

  const careerPillars = [
    { x: -1.75, h: 1.15, col: 0x94a3b8, z: 0.35 }, // Robowaves 2025
    { x: -0.72, h: 1.65, col: 0x38bdf8, z: -0.05 }, // Sutherland 2026
    { x: 0.32,  h: 2.25, col: 0xf59e0b, z: -0.45 }, // LTM Present
  ].map((p, idx) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(p.x, 0, p.z);

    // Fluted obsidian column core
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.56, p.h, 0.56), darkMetal);
    core.position.y = p.h * 0.5;
    core.castShadow = true;
    tagHit(core, 'focus:monitor');
    pGrp.add(core);

    // 4 machined brass corner ribs
    [[-0.29, -0.29], [0.29, -0.29], [-0.29, 0.29], [0.29, 0.29]].forEach(([rx, rz]) => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.045, p.h + 0.06, 0.045), brassMat);
      rib.position.set(rx, p.h * 0.5, rz);
      pGrp.add(rib);
    });

    // Vertical recessed neon light spine on front face
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.05, p.h - 0.18, 0.04), new THREE.MeshBasicMaterial({ color: p.col }));
    spine.position.set(0, p.h * 0.5, 0.275);
    pGrp.add(spine);

    // Levitating crystal crown hovering above each career milestone
    const crown = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({ color: p.col, emissive: p.col, emissiveIntensity: 0.65, metalness: 0.6, roughness: 0.2 })
    );
    crown.position.y = p.h + 0.32;
    const crownRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.012, 8, 32),
      new THREE.MeshBasicMaterial({ color: p.col, transparent: true, opacity: 0.65 })
    );
    crownRing.rotation.x = Math.PI * 0.5;
    crownRing.position.y = p.h + 0.32;
    pGrp.add(crown, crownRing);

    careerGrp.add(pGrp);
    return { crown, crownRing, baseH: p.h, idx };
  });

  // Helical Career Ascent Ribbon curving from Robowaves -> Sutherland -> LTM
  const careerRibbonPts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const a = t * Math.PI * 2.4;
    careerRibbonPts.push(new THREE.Vector3(
      -1.75 + t * 2.15 + Math.cos(a) * 0.38,
      0.35 + t * 2.15,
      0.35 - t * 0.85 + Math.sin(a) * 0.38
    ));
  }
  const careerConduit = buildFiberConduit(THREE, careerGrp, careerRibbonPts, {
    tubeColor: 0xf59e0b, packetColor: 0x38bdf8, radius: 0.018, packetCount: 3, speed: 0.34,
  });

  // Curved 3-Panel Floating Telemetry Triptych
  const triptych = new THREE.Group();
  triptych.position.set(-0.95, 2.85, -0.95);
  const centerFrame = new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.12, 0.07), darkMetal);
  const centerScr = new THREE.Mesh(new THREE.PlaneGeometry(2.28, 1.0), new THREE.MeshBasicMaterial({ map: monTex.tex }));
  centerScr.position.z = 0.04;
  tagHit(centerScr, 'focus:monitor');

  // Angled left & right holographic glass telemetry wings
  const wingGeo = new THREE.BoxGeometry(0.74, 0.92, 0.04);
  const wingL = new THREE.Mesh(wingGeo, glassMat);
  wingL.position.set(-1.58, 0, 0.24); wingL.rotation.y = 0.38;
  const wingR = new THREE.Mesh(wingGeo, glassMat);
  wingR.position.set(1.58, 0, 0.24); wingR.rotation.y = -0.38;
  triptych.add(centerFrame, centerScr, wingL, wingR);
  careerGrp.add(triptych);

  // Dual counter-rotating CGPA gyroscope rings
  const eduRingA = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.018, 10, 84), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38 }));
  eduRingA.position.set(-0.55, 1.55, -0.35); eduRingA.rotation.x = 1.18;
  const eduRingB = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.014, 10, 72), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.32 }));
  eduRingB.position.copy(eduRingA.position); eduRingB.rotation.y = 0.9;
  careerGrp.add(eduRingA, eduRingB);

  updaters.push((dt, elapsed) => {
    ped1.update(dt, elapsed);
    careerConduit.update(elapsed, 1.0);
    eduRingA.rotation.z += dt * 0.38;
    eduRingB.rotation.x -= dt * 0.28;
    triptych.position.y = 2.85 + Math.sin(elapsed * 1.4) * 0.06;
    careerPillars.forEach((p) => {
      p.crown.rotation.y += dt * 1.1;
      p.crown.position.y = p.baseH + 0.32 + Math.sin(elapsed * 2.2 + p.idx) * 0.05;
      p.crownRing.position.y = p.crown.position.y;
      p.crownRing.rotation.z -= dt * 0.9;
    });
  });

  /* ========================================================================
     FRAME 02 (x=32, z=-8): ICISD'26 Applied ML Neural Chamber
     ======================================================================== */
  const ped2 = buildSculpturalPedestal(THREE, scene, {
    x: 54, z: -12, radius: 3.4, accentHex: 0x38bdf8, accentCss: '#38bdf8', darkMetal, brassMat,
  });
  const aiGrp = ped2.grp;

  // Central Quantum TorusKnot Attention Core inside 3-Axis Gimbal Cage
  const knotMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.72, roughness: 0.18, metalness: 0.78,
  });
  const attentionKnot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.46, 0.11, 96, 14, 2, 3), knotMat);
  attentionKnot.position.set(0, 1.48, 0);
  tagHit(attentionKnot, 'focus:hologram');
  aiGrp.add(attentionKnot);

  const gimbalMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
  const gim1 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.018, 10, 64), gimbalMat);
  const gim2 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.015, 10, 64), new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.55 }));
  const gim3 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.012, 10, 72), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.45 }));
  [gim1, gim2, gim3].forEach((g) => { g.position.set(0, 1.48, 0); aiGrp.add(g); });

  // 4-Layer Deep Neural Lattice surrounding the core + Live Traveling Synaptic Pulses
  const aiNodes = [];
  const layerX = [-2.15, -1.05, 1.05, 2.15];
  const layerCounts = [4, 5, 5, 3];
  const layers = layerX.map((lx, li) => {
    const cnt = layerCounts[li];
    const pts = [];
    for (let i = 0; i < cnt; i++) {
      const ly = 1.48 + (i - (cnt - 1) * 0.5) * 0.46;
      const lz = Math.cos(i * 1.4 + li * 1.2) * 0.58;
      const node = new THREE.Mesh(new THREE.IcosahedronGeometry(li === 3 ? 0.11 : 0.085, 0), knotMat);
      node.position.set(lx, ly, lz);
      tagHit(node, 'focus:hologram');
      aiGrp.add(node);
      aiNodes.push({ mesh: node, baseY: ly, phase: li * 0.8 + i * 0.65 });
      pts.push(node.position);
    }
    return pts;
  });

  const lineVerts = [];
  const synapsePairs = [];
  for (let l = 0; l < layers.length - 1; l++) {
    layers[l].forEach((a, ai) => {
      layers[l + 1].forEach((b, bi) => {
        if ((ai + bi) % 2 === 0 || l === 2) {
          lineVerts.push(a.x, a.y, a.z, b.x, b.y, b.z);
          synapsePairs.push([a, b]);
        }
      });
    });
  }
  const synGeo = new THREE.BufferGeometry();
  synGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3));
  const synMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.3 });
  aiGrp.add(new THREE.LineSegments(synGeo, synMat));

  // 14 animated glowing signal pulses racing across synaptic pairs
  const pulseGeo = new THREE.SphereGeometry(0.036, 8, 8);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const synPulses = Array.from({ length: Math.min(14, synapsePairs.length) }, (_, i) => {
    const m = new THREE.Mesh(pulseGeo, pulseMat);
    aiGrp.add(m);
    const pair = synapsePairs[(i * 3) % synapsePairs.length];
    return { mesh: m, a: pair[0], b: pair[1], phase: i / 14, spd: 0.55 + (i % 4) * 0.14 };
  });

  // Vertical laser scanner ring sweeping through the neural chamber
  const scanRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
  const scanRing = new THREE.Mesh(new THREE.RingGeometry(2.05, 2.18, 64), scanRingMat);
  scanRing.rotation.x = -Math.PI * 0.5;
  aiGrp.add(scanRing);

  const aiShockMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const aiShock = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.82, 48), aiShockMat);
  aiShock.position.set(0, 1.48, 0); aiShock.rotation.x = -Math.PI * 0.5;
  aiGrp.add(aiShock);

  const aiTargetCol = new THREE.Color(0x38bdf8);
  updaters.push((dt, elapsed, st) => {
    ped2.update(dt, elapsed);
    aiTargetCol.setHex(st.holoColorHex);
    knotMat.color.lerp(aiTargetCol, 1 - Math.exp(-dt * 6));
    knotMat.emissive.copy(knotMat.color);
    synMat.color.copy(knotMat.color);
    gimbalMat.color.copy(knotMat.color);
    scanRingMat.color.copy(knotMat.color);
    aiShockMat.color.copy(knotMat.color);

    attentionKnot.rotation.x += dt * 0.55 * st.holoSpeed;
    attentionKnot.rotation.y += dt * 0.85 * st.holoSpeed;
    gim1.rotation.x += dt * 0.7 * st.holoSpeed; gim1.rotation.y += dt * 0.4 * st.holoSpeed;
    gim2.rotation.y -= dt * 0.55 * st.holoSpeed; gim2.rotation.z += dt * 0.35 * st.holoSpeed;
    gim3.rotation.z -= dt * 0.4 * st.holoSpeed; gim3.rotation.x += dt * 0.25 * st.holoSpeed;

    scanRing.position.y = 1.48 + Math.sin(elapsed * 1.15 * st.holoSpeed) * 1.05;

    aiNodes.forEach((n) => {
      n.mesh.rotation.y += dt * 1.2 * st.holoSpeed;
      n.mesh.position.y = n.baseY + Math.sin(elapsed * 2.1 + n.phase) * 0.05;
    });
    synPulses.forEach((p) => {
      const t = (elapsed * p.spd * st.holoSpeed + p.phase) % 1;
      p.mesh.position.lerpVectors(p.a, p.b, t);
    });

    if (st.holoPulse > 0.01) {
      aiShock.scale.setScalar(1 + (1 - st.holoPulse) * 4.2);
      aiShockMat.opacity = st.holoPulse * 0.78;
    } else {
      aiShockMat.opacity = 0;
    }
  });

  /* ========================================================================
     FRAME 03 (x=48, z=-12): Four Core Systems Architectural Data-Center Bay
     ======================================================================== */
  const ped3 = buildSculpturalPedestal(THREE, scene, {
    x: 90, z: -20, radius: 3.5, accentHex: 0xf59e0b, accentCss: '#f59e0b', darkMetal, brassMat,
  });
  const sysGrp = ped3.grp;

  const sysTowers = [];
  const towerTops = [];
  const holoCrownGeos = [
    new THREE.OctahedronGeometry(0.19, 0),            // 01 Scam AI Core
    new THREE.TorusGeometry(0.16, 0.05, 10, 24),      // 02 Digital Diary Shield
    new THREE.DodecahedronGeometry(0.18, 0),          // 03 Budget Engine
    new THREE.IcosahedronGeometry(0.18, 0),           // 04 Library OS
  ];

  for (let i = 0; i < 4; i++) {
    const ang = -0.62 + i * 0.41;
    const tx = Math.sin(ang) * 2.55 - 0.35;
    const tz = -Math.cos(ang) * 1.35 + 0.65;
    const tGrp = new THREE.Group();
    tGrp.position.set(tx, 0, tz);
    tGrp.rotation.y = -ang * 0.78;

    // Main obsidian chassis + side armor chamfer ribs
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.08, 0.58), darkMetal);
    body.position.y = 1.04; body.castShadow = true;
    tagHit(body, `sys:${i}`);

    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.16, 0.62), metalMat); sideL.position.set(-0.39, 1.06, 0);
    const sideR = sideL.clone(); sideR.position.x = 0.39;

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 1.88), glassMat);
    glass.position.set(0, 1.04, 0.295);

    const ledMat = new THREE.MeshBasicMaterial({ color: i === 0 ? 0xf59e0b : 0x38bdf8 });
    // 3 hot-swap compute blade LEDs
    const bladeLeds = [1.74, 1.46, 1.18].map((by) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.065, 0.04), ledMat);
      bar.position.set(0, by, 0.285);
      tGrp.add(bar);
      return bar;
    });

    // Live spinning mechanical cooling turbine fan in lower bay
    const { fan, rotor } = buildCoolingFan(THREE, 0.21, i === 0 ? 0xf59e0b : 0x38bdf8, metalMat);
    fan.position.set(0, 0.56, 0.292);
    tGrp.add(fan);

    // Floating holographic wireframe system crown above top cap
    const crownMat = new THREE.MeshBasicMaterial({ color: i === 0 ? 0xf59e0b : 0x38bdf8, wireframe: true });
    const crown = new THREE.Mesh(holoCrownGeos[i], crownMat);
    crown.position.set(0, 2.46, 0);
    tagHit(crown, `sys:${i}`);

    const baseHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.50, 28),
      new THREE.MeshBasicMaterial({ color: i === 0 ? 0xf59e0b : 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    baseHalo.rotation.x = -Math.PI * 0.5;
    baseHalo.position.y = 0.04;

    tGrp.add(body, sideL, sideR, glass, crown, baseHalo);
    sysGrp.add(tGrp);
    towerTops.push(new THREE.Vector3(tx, 2.08, tz));
    sysTowers.push({ grp: tGrp, ledMat, crownMat, crown, rotor, baseHalo, bladeLeds });
  }

  // Arched fiber-optic data bus linking all 4 server monoliths
  const sysBusConduits = [];
  for (let i = 0; i < 3; i++) {
    const a = towerTops[i], b = towerTops[i + 1];
    const mid = a.clone().lerp(b, 0.5);
    mid.y += 0.55;
    sysBusConduits.push(buildFiberConduit(THREE, sysGrp, [a, mid, b], {
      tubeColor: 0x38bdf8, packetColor: 0xf59e0b, radius: 0.016, packetCount: 2, speed: 0.55,
    }));
  }

  updaters.push((dt, elapsed, st) => {
    ped3.update(dt, elapsed);
    sysBusConduits.forEach((c) => c.update(elapsed, 1.0));
    sysTowers.forEach((tw, i) => {
      const sel = i === st.activeSystemIdx;
      const col = sel ? 0xf59e0b : 0x38bdf8;
      tw.ledMat.color.setHex(col);
      tw.crownMat.color.setHex(col);
      tw.baseHalo.material.color.setHex(col);
      tw.rotor.rotation.z -= dt * (sel ? 7.5 : 2.2);
      tw.crown.rotation.y += dt * (sel ? 1.8 : 0.7);
      tw.crown.rotation.x += dt * 0.45;
      tw.crown.position.y = 2.48 + Math.sin(elapsed * 2.5 + i) * 0.08;
      const targetY = sel ? 0.24 + Math.sin(elapsed * 3) * 0.035 : 0;
      tw.grp.position.y += (targetY - tw.grp.position.y) * (1 - Math.exp(-dt * 6));
      tw.baseHalo.scale.setScalar(sel ? 1.18 + Math.sin(elapsed * 4) * 0.06 : 0.95);
    });
  });

  /* ========================================================================
     FRAME 04 (x=64, z=-16): Credentials & Museum Trophy Gallery Wall
     ======================================================================== */
  const ped4 = buildSculpturalPedestal(THREE, scene, {
    x: 144, z: -32, radius: 3.6, accentHex: 0xe8c27a, accentCss: '#e8c27a', darkMetal, brassMat,
  });
  const galGrp = ped4.grp;

  const gallerySpecs = [
    { badge: 'ICISD’26', title: 'Published Paper\nICISD26-408', subtitle: 'SRM Vadapalani · Apr 2026\nDistilBERT + Isolation Forest', metric: '99.99% ROC-AUC', accent: '#f59e0b' },
    { badge: 'IITM RP', title: 'Hackathon\nRecognition', subtitle: 'IIT Madras Research Park\nApplied Engineering Track', metric: 'VERIFIED AWARD', accent: '#38bdf8' },
    { badge: 'IEEE SJCE', title: 'Web-A-Thon\nCredential', subtitle: 'St. Joseph’s Engineering\nFull-Stack Architecture', metric: 'HONOREE', accent: '#34d399' },
    { badge: 'HACK4P', title: 'Hack4Purpose\nShowcase', subtitle: 'Social Impact AI Solution\n7+ Verified Certs Included', metric: '9.40 CGPA', accent: '#a78bfa' },
  ];

  const galFrames = gallerySpecs.map((spec, i) => {
    const ang = -0.68 + i * 0.45;
    const fx = Math.sin(ang) * 2.65 - 0.35;
    const fz = -Math.cos(ang) * 1.45 + 0.55;
    const fGrp = new THREE.Group();
    fGrp.position.set(fx, 0, fz);
    fGrp.rotation.y = -ang * 0.72;

    // Turned architectural plinth pedestal (LatheGeometry)
    const lathePts = [
      new THREE.Vector2(0.01, 0), new THREE.Vector2(0.24, 0), new THREE.Vector2(0.22, 0.08),
      new THREE.Vector2(0.14, 0.14), new THREE.Vector2(0.12, 0.62), new THREE.Vector2(0.22, 0.68),
      new THREE.Vector2(0.01, 0.68),
    ];
    const plinth = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 20), darkMetal);
    const outer = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.22, 0.08), brassMat);
    outer.position.y = 1.32; outer.castShadow = true;
    tagHit(outer, 'focus:plaque');

    const innerRim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.12, 0.09), darkMetal);
    innerRim.position.y = 1.32;

    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(0.82, 1.04),
      new THREE.MeshBasicMaterial({ map: makeGalleryArtTexture(THREE, spec) })
    );
    art.position.set(0, 1.32, 0.048);
    tagHit(art, 'focus:plaque');

    // Overhead architectural gallery spotlight hood + soft volumetric light cone
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.14), brassMat);
    hood.position.set(0, 2.02, 0.22);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 1.25, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffd18a, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false })
    );
    cone.position.set(0, 1.38, 0.18);

    fGrp.add(plinth, outer, innerRim, art, hood, cone);
    galGrp.add(fGrp);
    return { fGrp, phase: i * 1.1 };
  });

  // Central Levitating ICISD'26 Golden Laurel Trophy Sculpture inside glass dome
  const trophyGrp = new THREE.Group();
  trophyGrp.position.set(-0.35, 0, 0.82);
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.34, 24), darkMetal);
  tBase.position.y = 0.17;
  const trophySculpt = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.24, 0.055, 72, 12, 3, 4),
    brassMat
  );
  trophySculpt.position.y = 0.85;
  const trophyDome = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.95, 24, 1, true),
    glassMat
  );
  trophyDome.position.y = 0.82;
  trophyGrp.add(tBase, trophySculpt, trophyDome);
  galGrp.add(trophyGrp);

  updaters.push((dt, elapsed) => {
    ped4.update(dt, elapsed);
    trophySculpt.rotation.y += dt * 0.85;
    trophySculpt.rotation.x += dt * 0.35;
    trophySculpt.position.y = 0.85 + Math.sin(elapsed * 1.9) * 0.05;
    galFrames.forEach((f) => {
      f.fGrp.position.y = Math.sin(elapsed * 1.4 + f.phase) * 0.035;
    });
  });

  /* ========================================================================
     FRAME 05 (x=80, z=-20): Contact & Chennai Orbital Signal Beacon
     ======================================================================== */
  const ped5 = buildSculpturalPedestal(THREE, scene, {
    x: 162, z: -36, radius: 3.4, accentHex: 0x34d399, accentCss: '#34d399', darkMetal, brassMat,
  });
  const conGrp = ped5.grp;

  const globeGrp = new THREE.Group();
  globeGrp.position.set(-0.55, 1.55, -0.25);
  conGrp.add(globeGrp);

  const coreSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.94, 28, 28),
    new THREE.MeshStandardMaterial({ color: 0x0d1524, roughness: 0.45, metalness: 0.55 })
  );
  const wireGlobe = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.06, 2),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.36 })
  );
  const outerCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.24, 1),
    new THREE.MeshBasicMaterial({ color: 0x34d399, wireframe: true, transparent: true, opacity: 0.16 })
  );
  tagHit(wireGlobe, 'focus:contact');

  // Chennai Beacon Spire + Pulsing Head on Globe Surface
  const beaconSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.04, 0.42, 10), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
  beaconSpire.position.set(0.68, 0.36, 0.86);
  beaconSpire.rotation.set(0.75, 0, -0.65);
  const beaconTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
  beaconTip.position.set(0.80, 0.45, 0.99);
  wireGlobe.add(beaconSpire, beaconTip);
  globeGrp.add(coreSphere, wireGlobe, outerCage);

  // 3 Tilted Orbital Satellite Tracks with Miniature 3D Satellites
  const satellites = [
    { r: 1.55, tiltX: 0.65, tiltZ: 0.25, spd: 0.85, col: 0xf59e0b },
    { r: 1.82, tiltX: -0.55, tiltZ: 0.48, spd: -0.62, col: 0x38bdf8 },
    { r: 2.08, tiltX: 0.22, tiltZ: -0.72, spd: 0.48, col: 0x34d399 },
  ].map((s) => {
    const orbitGrp = new THREE.Group();
    orbitGrp.rotation.set(s.tiltX, 0, s.tiltZ);
    const track = new THREE.Mesh(
      new THREE.TorusGeometry(s.r, 0.01, 8, 72),
      new THREE.MeshBasicMaterial({ color: s.col, transparent: true, opacity: 0.32 })
    );
    track.rotation.x = Math.PI * 0.5;
    orbitGrp.add(track);

    const sat = new THREE.Group();
    const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.11), metalMat);
    const panelL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.09), new THREE.MeshBasicMaterial({ color: s.col }));
    panelL.position.x = -0.18;
    const panelR = panelL.clone(); panelR.position.x = 0.18;
    sat.add(sBody, panelL, panelR);
    orbitGrp.add(sat);
    globeGrp.add(orbitGrp);
    return { sat, r: s.r, spd: s.spd };
  });

  // Expanding Radar Shockwaves rising from pedestal
  const signalRings = [0, 0.33, 0.66].map((off) => {
    const rMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
    const rMesh = new THREE.Mesh(new THREE.RingGeometry(0.88, 0.96, 48), rMat);
    rMesh.rotation.x = -Math.PI * 0.5;
    rMesh.position.set(-0.55, 0.15, -0.25);
    conGrp.add(rMesh);
    return { mesh: rMesh, mat: rMat, off };
  });

  // Floating Curved Comms Console + Twin Animated Equalizer Towers
  const commPhone = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.28, 0.06), darkMetal);
  commPhone.position.set(1.38, 1.44, 0.42);
  commPhone.rotation.y = -0.48;
  const commScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 1.16), new THREE.MeshBasicMaterial({ map: phoneTex.tex }));
  commScreen.position.z = 0.034;
  commPhone.add(commScreen);
  tagHit(commPhone, 'focus:contact');
  conGrp.add(commPhone);

  const eqBars = [];
  for (let i = 0; i < 6; i++) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.45, 0.06),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0x34d399 : 0xf59e0b })
    );
    bar.position.set(1.12 + i * 0.11, 0.32, 0.56 - i * 0.05);
    conGrp.add(bar);
    eqBars.push({ mesh: bar, phase: i * 0.9 });
  }

  updaters.push((dt, elapsed) => {
    ped5.update(dt, elapsed);
    wireGlobe.rotation.y += dt * 0.34;
    outerCage.rotation.y -= dt * 0.18;
    outerCage.rotation.x += dt * 0.12;
    beaconTip.rotation.y += dt * 2.5;
    commPhone.position.y = 1.44 + Math.sin(elapsed * 1.8) * 0.07;

    satellites.forEach((s) => {
      const a = elapsed * s.spd;
      s.sat.position.set(Math.cos(a) * s.r, 0, Math.sin(a) * s.r);
      s.sat.rotation.y = -a;
    });
    eqBars.forEach((b) => {
      const sc = 0.45 + Math.abs(Math.sin(elapsed * 3.8 + b.phase)) * 1.35;
      b.mesh.scale.y = sc;
      b.mesh.position.y = 0.05 + sc * 0.22;
    });
    signalRings.forEach((sr) => {
      const p = (elapsed * 0.34 + sr.off) % 1;
      sr.mesh.scale.setScalar(1 + p * 2.4);
      sr.mesh.position.y = 0.12 + p * 2.5;
      sr.mat.opacity = (1 - p) * 0.48;
    });
  });

  return {
    update(dt, elapsed, st) {
      for (let i = 0; i < updaters.length; i++) updaters[i](dt, elapsed, st);
    },
  };
}
