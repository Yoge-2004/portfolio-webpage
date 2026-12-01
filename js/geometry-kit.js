/* ==========================================================================
   geometry-kit.js — Procedural CNC Textures, Complex Sculptural Pedestals,
   Toothed Mechanical Gears, Double Helices & Animated Fiber Conduits (SOLID)
   ========================================================================== */

export function createBrushedMetalTexture(THREE, baseHex = '#1e2433', streakAlpha = 0.08) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = baseHex;
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const a = (Math.random() * streakAlpha).toFixed(3);
    g.fillStyle = `rgba(255,255,255,${a})`;
    g.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = 'rgba(0,0,0,0.08)';
    g.fillRect(0, Math.random() * 256, 256, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createHoloGridTexture(THREE, accentHex = '#f59e0b') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 512);
  const cx = 256, cy = 256;

  [70, 125, 180, 232, 246].forEach((r, i) => {
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.strokeStyle = accentHex;
    g.globalAlpha = i === 4 ? 0.55 : 0.22;
    g.lineWidth = i === 4 ? 3 : 1.4;
    g.stroke();
  });

  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const r0 = major ? 210 : 228;
    const r1 = 244;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    g.strokeStyle = accentHex;
    g.globalAlpha = major ? 0.55 : 0.2;
    g.lineWidth = major ? 2 : 1;
    g.stroke();
  }

  g.globalAlpha = 0.16;
  g.beginPath();
  g.moveTo(20, cy); g.lineTo(492, cy);
  g.moveTo(cx, 20); g.lineTo(cx, 492);
  g.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

export function buildSculpturalPedestal(THREE, scene, { x, z, radius = 3.3, accentHex = 0xf59e0b, accentCss = '#f59e0b', darkMetal, brassMat }) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  scene.add(grp);

  const lowerBase = new THREE.Mesh(new THREE.CylinderGeometry(radius + 0.15, radius + 0.42, 0.18, 8), darkMetal);
  lowerBase.position.y = -0.22; lowerBase.receiveShadow = true;
  grp.add(lowerBase);

  const upperBase = new THREE.Mesh(
    new THREE.CylinderGeometry(radius - 0.12, radius + 0.05, 0.16, 48),
    new THREE.MeshStandardMaterial({ color: 0x10131c, roughness: 0.55, metalness: 0.45 })
  );
  upperBase.position.y = -0.06; upperBase.receiveShadow = true;
  grp.add(upperBase);

  const neonRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius - 0.06, 0.025, 10, 72),
    new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.72 })
  );
  neonRing.rotation.x = Math.PI * 0.5; neonRing.position.y = 0.025;
  grp.add(neonRing);

  const gridPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 1.92, radius * 1.92),
    new THREE.MeshBasicMaterial({ map: createHoloGridTexture(THREE, accentCss), transparent: true, opacity: 0.62, depthWrite: false })
  );
  gridPlane.rotation.x = -Math.PI * 0.5; gridPlane.position.y = 0.032;
  grp.add(gridPlane);

  const finGeo = new THREE.BoxGeometry(0.08, 0.09, 0.28);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const fin = new THREE.Mesh(finGeo, brassMat);
    fin.position.set(Math.cos(a) * (radius + 0.02), 0.01, Math.sin(a) * (radius + 0.02));
    fin.rotation.y = -a + Math.PI * 0.5;
    grp.add(fin);
  }

  const outerOrbit = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.36, 0.014, 8, 84),
    new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.28 })
  );
  outerOrbit.rotation.x = Math.PI * 0.5; outerOrbit.position.y = 0.14;
  grp.add(outerOrbit);

  return {
    grp,
    update(dt, elapsed) {
      gridPlane.rotation.z = elapsed * 0.08;
      outerOrbit.position.y = 0.14 + Math.sin(elapsed * 1.2) * 0.04;
    },
  };
}

export function buildCoolingFan(THREE, radius, accentHex, metalMat) {
  const fan = new THREE.Group();
  const shroud = new THREE.Mesh(
    new THREE.TorusGeometry(radius, radius * 0.1, 8, 24),
    new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.72 })
  );
  const rotor = new THREE.Group();
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, 0.04, 14), metalMat);
  hub.rotation.x = Math.PI * 0.5;
  rotor.add(hub);

  const bladeGeo = new THREE.BoxGeometry(radius * 0.26, radius * 0.78, 0.014);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x262d3d, roughness: 0.35, metalness: 0.75 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const b = new THREE.Mesh(bladeGeo, bladeMat);
    b.position.set(Math.cos(a) * radius * 0.48, Math.sin(a) * radius * 0.48, 0);
    b.rotation.z = a + Math.PI * 0.5;
    b.rotation.y = 0.38;
    rotor.add(b);
  }
  fan.add(shroud, rotor);
  return { fan, rotor };
}

/**
 * Builds a precision-machined 3D mechanical toothed gear (ring + radial spokes + teeth + hub).
 */
export function buildMechanicalGear(THREE, { radius = 1.0, teeth = 16, thickness = 0.12, mat, accentHex = 0xf59e0b }) {
  const grp = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, thickness * 0.55, 10, 48), mat);
  rim.rotation.x = Math.PI * 0.5;
  grp.add(rim);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.72, 0.018, 8, 40),
    new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.7 })
  );
  innerRing.rotation.x = Math.PI * 0.5;
  grp.add(innerRing);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.22, radius * 0.24, thickness * 1.4, 18), mat);
  grp.add(hub);

  const toothGeo = new THREE.BoxGeometry(radius * 0.18, thickness * 0.95, radius * 0.16);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const t = new THREE.Mesh(toothGeo, mat);
    t.position.set(Math.cos(a) * (radius + radius * 0.08), 0, Math.sin(a) * (radius + radius * 0.08));
    t.rotation.y = -a;
    grp.add(t);
  }

  const spokeGeo = new THREE.BoxGeometry(radius * 1.85, thickness * 0.45, radius * 0.08);
  for (let s = 0; s < 3; s++) {
    const sp = new THREE.Mesh(spokeGeo, mat);
    sp.rotation.y = (s / 3) * Math.PI;
    grp.add(sp);
  }
  return grp;
}

export function buildFiberConduit(THREE, parent, points, { tubeColor = 0x38bdf8, packetColor = 0xf59e0b, radius = 0.015, packetCount = 2, speed = 0.45 }) {
  const curve = new THREE.CatmullRomCurve3(points);
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 36, radius, 8, false),
    new THREE.MeshBasicMaterial({ color: tubeColor, transparent: true, opacity: 0.42 })
  );
  parent.add(tube);

  const packets = [];
  const pGeo = new THREE.SphereGeometry(radius * 2.5, 10, 10);
  const pMat = new THREE.MeshBasicMaterial({ color: packetColor });
  for (let i = 0; i < packetCount; i++) {
    const m = new THREE.Mesh(pGeo, pMat);
    parent.add(m);
    packets.push({ mesh: m, offset: i / packetCount });
  }

  return {
    update(elapsed, speedMul = 1.0) {
      for (let i = 0; i < packets.length; i++) {
        const t = (elapsed * speed * speedMul + packets[i].offset) % 1;
        packets[i].mesh.position.copy(curve.getPointAt(t));
      }
    },
  };
}
