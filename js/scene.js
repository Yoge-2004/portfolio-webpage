/* ==========================================================================
   scene.js — Pure Three.js 3D Multi-Frame Studio Engine (Decoupled from UI)
   ========================================================================== */

import { createWoodTexture, createPlaqueTexture, createPhoneTexture, createMonitorTexture } from './textures.js';
import { buildSectionStages } from './stages.js';
import { buildExtendedStages } from './stages-extended.js';
import { createBrushedMetalTexture, createHoloGridTexture, buildCoolingFan } from './geometry-kit.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;

export class StudioScene {
  constructor({ canvas, pinEls, sensors, cursor, audio, callbacks }) {
    this.canvas = canvas;
    this.pinEls = pinEls;
    this.sensors = sensors;
    this.cursor = cursor;
    this.audio = audio;
    this.cb = callbacks;

    this.state = {
      isLight: document.documentElement.dataset.theme === 'light',
      lampOn: true,
      autoOrbit: false,
      activeFocus: 'studio',
      activeSystemIdx: 0,
      screenMode: 'ide',
      holoColorHex: 0x38bdf8,
      holoPulse: 0,
      holoSpeed: 1.0,
      steamBurst: 0,
      waveSpike: 0,
      modelPing: 0,
      monCursorX: -1,
      monCursorY: -1,
      typedBuffer: 'whoami',
      termHistory: [
        '> yoge@ltm-studio:~$ status',
        '  ROLE: Software Engineer @ LTM (Oct 2026 - Present)',
        '  PREV: Sutherland (May-Oct 2026) | Robowaves',
        '  CGPA: 9.40 / 10 | ICISD\'26 Paper ICISD26-408',
      ],
    };

    this.keycapRefs = [];
    this._init();
  }

  pressRandomKeycap() {
    if (!this.keycapRefs.length) return;
    const k = this.keycapRefs[Math.floor(Math.random() * this.keycapRefs.length)];
    k.press = 1.0;
    this.audio.tone(220 + Math.random() * 140, 0.035, 'triangle', 0.035);
  }

  pulseHologram(colorHex, speed) {
    if (colorHex) this.state.holoColorHex = colorHex;
    if (speed) this.state.holoSpeed = speed;
    this.state.holoPulse = 1.0;
  }

  refreshPhoneBattery() {
    if (this.phoneTex) this.phoneTex.draw();
  }

  _init() {
    if (!this.canvas || typeof window.THREE === 'undefined') return;
    const THREE = window.THREE;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    } catch (e) { return; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(innerWidth, innerHeight, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;

    const scene = new THREE.Scene();
    const bgDark = new THREE.Color(0x0b0c10);
    const bgLight = new THREE.Color(0xeae6df);
    scene.background = this.state.isLight ? bgLight.clone() : bgDark.clone();
    scene.fog = new THREE.FogExp2(this.state.isLight ? 0xeae6df : 0x0b0c10, 0.014);

    const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 220);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.68);
    scene.add(hemi);
    const keyDir = new THREE.DirectionalLight(0xfff4e0, 0.95);
    keyDir.position.set(6, 10, 7);
    keyDir.castShadow = true;
    keyDir.shadow.mapSize.set(1024, 1024);
    scene.add(keyDir);

    const lampLight = new THREE.PointLight(0xffb454, 2.5, 14);
    lampLight.position.set(-2.55, 1.9, -0.55);
    scene.add(lampLight);
    const holoLight = new THREE.PointLight(0x38bdf8, 1.8, 9);
    holoLight.position.set(-1.75, 1.1, 0.45);
    scene.add(holoLight);
    const serverLight = new THREE.PointLight(0xf59e0b, 1.1, 7);
    serverLight.position.set(2.35, 1.2, -0.2);
    scene.add(serverLight);
    const stageLight = new THREE.PointLight(0xf59e0b, 2.4, 22);
    stageLight.position.set(16, 4.2, -1);
    scene.add(stageLight);

    const studioGroup = new THREE.Group();
    scene.add(studioGroup);

    // Base & Walnut Desk (Frame 00 Hero Studio)
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x12141c, roughness: 0.78, metalness: 0.15 });
    const floorBase = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.9, 0.22, 64), floorMat);
    floorBase.position.y = -1.62; floorBase.receiveShadow = true;
    studioGroup.add(floorBase);

    const floorRing = new THREE.Mesh(
      new THREE.TorusGeometry(5.75, 0.02, 10, 96),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.38 })
    );
    floorRing.rotation.x = Math.PI * 0.5; floorRing.position.y = -1.5;
    studioGroup.add(floorRing);

    const deskTopMat = new THREE.MeshStandardMaterial({ map: createWoodTexture(THREE), roughness: 0.44, metalness: 0.14 });
    const brushedTex = createBrushedMetalTexture(THREE, '#1a1f2c', 0.12);
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x9fb0c8, map: brushedTex, roughness: 0.24, metalness: 0.88 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1a1d26, map: brushedTex, roughness: 0.34, metalness: 0.76 });
    const floorDial = new THREE.Mesh(
      new THREE.PlaneGeometry(11.4, 11.4),
      new THREE.MeshBasicMaterial({ map: createHoloGridTexture(THREE, '#f59e0b'), transparent: true, opacity: 0.32, depthWrite: false })
    );
    floorDial.rotation.x = -Math.PI * 0.5; floorDial.position.y = -1.49;
    studioGroup.add(floorDial);

    // Curved architectural studio acoustic slat backdrop behind desk
    const slatMat = new THREE.MeshStandardMaterial({ color: 0x181412, roughness: 0.72, metalness: 0.15 });
    for (let s = -9; s <= 9; s++) {
      const ang = s * 0.085;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.6, 0.08), slatMat);
      slat.position.set(Math.sin(ang) * 4.2, 0.85, -Math.cos(ang) * 2.4 - 0.65);
      slat.rotation.y = -ang;
      studioGroup.add(slat);
    }

    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 2.8), deskTopMat);
    deskTop.castShadow = true; deskTop.receiveShadow = true;
    studioGroup.add(deskTop);

    const underGlow = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.03, 0.06), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    underGlow.position.set(0, -0.09, -1.32);
    studioGroup.add(underGlow);

    [[-2.85, -1.1], [2.85, -1.1], [-2.85, 1.1], [2.85, 1.1]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.045, 1.52, 12), darkMetal);
      leg.position.set(lx, -0.82, lz); leg.castShadow = true;
      studioGroup.add(leg);
    });

    const pad = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.015, 1.05), new THREE.MeshStandardMaterial({ color: 0x141720, roughness: 0.9 }));
    pad.position.set(0, 0.088, 0.45); pad.receiveShadow = true;
    studioGroup.add(pad);

    // Data Fiber Cable (Server -> Monitor)
    const fiberCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.82, 0.12, -0.35),
      new THREE.Vector3(1.35, 0.10, -0.68),
      new THREE.Vector3(0.65, 0.10, -0.62),
      new THREE.Vector3(0.12, 0.14, -0.65),
    ]);
    studioGroup.add(new THREE.Mesh(new THREE.TubeGeometry(fiberCurve, 28, 0.014, 8, false), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })));
    const fiberPacket = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    studioGroup.add(fiberPacket);

    const hitObjects = [];
    const tagHit = (mesh, action) => { mesh.userData.action = action; hitObjects.push(mesh); };

    // 01: Ultrawide Monitor
    const monGroup = new THREE.Group();
    monGroup.position.set(0, 0.08, -0.55);
    studioGroup.add(monGroup);
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.55), metalMat); standBase.position.y = 0.02;
    const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.1), metalMat); standNeck.position.set(0, 0.38, -0.14);
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.82, 1.28, 0.09), darkMetal); bezel.position.set(0, 1.06, -0.04); bezel.castShadow = true;
    tagHit(bezel, 'focus:monitor');

    const monTex = createMonitorTexture(THREE, this.state);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.68, 1.16), new THREE.MeshBasicMaterial({ map: monTex.tex }));
    screen.position.set(0, 1.06, 0.012);
    tagHit(screen, 'focus:monitor');
    const powerLed = new THREE.Mesh(new THREE.CircleGeometry(0.014, 12), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
    powerLed.position.set(1.26, 0.45, 0.012);
    const biasGlow = new THREE.PointLight(0x38bdf8, 0.55, 4.5); biasGlow.position.set(0, 1.05, -0.35);
    monGroup.add(standBase, standNeck, bezel, screen, powerLed, biasGlow);

    // Mechanical Keyboard + Coiled Cable + Mouse
    const kbBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.42), darkMetal);
    kbBase.position.set(-0.12, 0.115, 0.48); kbBase.rotation.x = 0.06;
    tagHit(kbBase, 'focus:contact');
    studioGroup.add(kbBase);

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 11; c++) {
        if (r === 2 && c >= 3 && c <= 7 && c !== 5) continue;
        const isSpace = (r === 2 && c === 5);
        const isAccent = (r === 0 && c === 0) || (r === 2 && c === 10);
        const kMat = new THREE.MeshStandardMaterial({
          color: isAccent ? 0xf59e0b : 0x2a3040, roughness: 0.42,
          emissive: isAccent ? 0xf59e0b : 0x38bdf8, emissiveIntensity: isAccent ? 0.28 : 0.0,
        });
        const cap = new THREE.Mesh(new THREE.BoxGeometry(isSpace ? 0.46 : 0.08, 0.032, 0.08), kMat);
        cap.position.set(-0.62 + c * 0.098, 0.15, 0.36 + r * 0.11);
        tagHit(cap, 'typekey');
        studioGroup.add(cap);
        this.keycapRefs.push({ mesh: cap, mat: kMat, baseY: 0.15, press: 0, isAccent });
      }
    }
    // Brass rotary encoder volume knob on keyboard top-right
    const kbKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.038, 18), new THREE.MeshStandardMaterial({ color: 0xe8c27a, metalness: 0.88, roughness: 0.2 }));
    kbKnob.position.set(0.41, 0.158, 0.34);
    studioGroup.add(kbKnob);
    // True helical coiled aviator cable
    const coilPts = [new THREE.Vector3(-0.12, 0.11, 0.26), new THREE.Vector3(-0.12, 0.105, 0.14)];
    for (let k = 0; k <= 28; k++) {
      const t = k / 28;
      const a = t * Math.PI * 12;
      coilPts.push(new THREE.Vector3(-0.12 - t * 0.38, 0.112 + Math.sin(a) * 0.022, 0.12 + Math.cos(a) * 0.022));
    }
    coilPts.push(new THREE.Vector3(-0.56, 0.105, -0.15), new THREE.Vector3(-0.22, 0.105, -0.46));
    const kbCableCurve = new THREE.CatmullRomCurve3(coilPts);
    studioGroup.add(new THREE.Mesh(new THREE.TubeGeometry(kbCableCurve, 96, 0.01, 8, false), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 })));
    const aviatorPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.11, 14), metalMat);
    aviatorPlug.rotation.z = Math.PI * 0.5; aviatorPlug.position.set(-0.54, 0.112, 0.12);
    studioGroup.add(aviatorPlug);
    const mouseMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.055, 0.28), darkMetal);
    mouseMesh.position.set(0.82, 0.118, 0.5); tagHit(mouseMesh, 'focus:contact');
    studioGroup.add(mouseMesh);

    // 02: Holographic AI Core on Hero Desk
    const holoGroup = new THREE.Group();
    holoGroup.position.set(-1.58, 0.08, 0.68);
    studioGroup.add(holoGroup);
    const projBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.46, 0.14, 24), darkMetal); projBase.position.y = 0.07;
    const projRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const projRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 10, 48), projRingMat); projRing.rotation.x = Math.PI * 0.5; projRing.position.y = 0.14;
    const coneMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.05, 32, 1, true), coneMat); cone.rotation.x = Math.PI; cone.position.y = 0.68;
    const holoCoreMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.65, metalness: 0.7, roughness: 0.2 });
    const holoCore = new THREE.Mesh(new THREE.TorusKnotGeometry(0.17, 0.044, 72, 12, 2, 3), holoCoreMat); holoCore.position.y = 0.88;
    const holoOrbit2 = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.012, 10, 48), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.65 })); holoOrbit2.position.y = 0.88; holoOrbit2.rotation.y = 0.7;
    holoGroup.add(holoOrbit2);
    const holoOrbit = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.015, 10, 64), new THREE.MeshBasicMaterial({ color: 0x818cf8 })); holoOrbit.position.y = 0.88; holoOrbit.rotation.x = 1.1;
    const holoShockMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, side: THREE.DoubleSide });
    const holoShock = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.42, 48), holoShockMat); holoShock.rotation.x = -Math.PI * 0.5; holoShock.position.y = 0.88;
    const holoHit = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 10), new THREE.MeshBasicMaterial({ visible: false })); holoHit.position.y = 0.75;
    tagHit(holoHit, 'focus:hologram');
    holoGroup.add(projBase, projRing, cone, holoCore, holoOrbit, holoShock, holoHit);

    // 03: 4-Blade Glass Server Tower on Hero Desk
    const srvGroup = new THREE.Group();
    srvGroup.position.set(2.25, 0.08, -0.25); srvGroup.rotation.y = -0.28;
    studioGroup.add(srvGroup);
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.56, 0.92), darkMetal); chassis.position.y = 0.78; chassis.castShadow = true;
    tagHit(chassis, 'focus:server');
    const glassDoor = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.42), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, roughness: 0.1, metalness: 0.9 }));
    glassDoor.position.set(0, 0.78, 0.466);
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.56, 0.04), metalMat); railL.position.set(-0.42, 0.78, 0.46);
    const railR = railL.clone(); railR.position.x = 0.42;
    const deskSrvFan = buildCoolingFan(THREE, 0.19, 0x38bdf8, metalMat);
    deskSrvFan.fan.position.set(0, 0.26, 0.452);
    srvGroup.add(chassis, glassDoor, railL, railR, deskSrvFan.fan);

    const bladeBars = [];
    for (let i = 0; i < 4; i++) {
      const bMat = new THREE.MeshBasicMaterial({ color: i === 0 ? 0xf59e0b : 0x38bdf8 });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.08, 0.04), bMat);
      bar.position.set(0, 1.28 - i * 0.34, 0.455);
      srvGroup.add(bar);
      bladeBars.push({ mesh: bar, mat: bMat });
    }

    // Studio Speakers, Succulent Plant, Smartphone, Headphones, Hex Wall LEDs, Plaque, Lamp, Espresso Mug
    const speakerRings = [];
    [[-1.68, -0.78, 0.22], [1.62, -0.82, -0.22]].forEach(([sx, sz, ry]) => {
      const spk = new THREE.Group(); spk.position.set(sx, 0.08, sz); spk.rotation.y = ry;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.36), darkMetal); cab.position.y = 0.31; cab.castShadow = true;
      const wRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 10, 32), new THREE.MeshBasicMaterial({ color: 0xf59e0b })); wRing.position.set(0, 0.24, 0.185);
      const tweeter = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), metalMat); tweeter.position.set(0, 0.46, 0.185);
      tagHit(cab, 'pulse-spk'); spk.add(cab, wRing, tweeter); studioGroup.add(spk); speakerRings.push(wRing);
    });

    const plantGroup = new THREE.Group(); plantGroup.position.set(2.75, 0.08, 0.72);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.14, 0.28, 18), new THREE.MeshStandardMaterial({ color: 0xc86442, roughness: 0.75 })); pot.position.y = 0.14; pot.castShadow = true;
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.185, 18), new THREE.MeshStandardMaterial({ color: 0x231710, roughness: 0.95 })); soil.rotation.x = -Math.PI * 0.5; soil.position.y = 0.275;
    plantGroup.add(pot, soil);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2d8a61, roughness: 0.55 });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 7), leafMat);
      leaf.position.set(Math.cos(a) * 0.07, 0.34, Math.sin(a) * 0.07);
      leaf.rotation.set(Math.sin(a) * 0.48, 0, -Math.cos(a) * 0.48);
      plantGroup.add(leaf);
    }
    studioGroup.add(plantGroup);

    this.phoneTex = createPhoneTexture(THREE, () => this.sensors.batteryLabel);
    const phoneGroup = new THREE.Group(); phoneGroup.position.set(1.18, 0.08, 0.18); phoneGroup.rotation.y = -0.35;
    const pStand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.22), darkMetal); pStand.position.y = 0.02;
    const pBody = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.38, 0.025), darkMetal); pBody.position.set(0, 0.22, -0.02); pBody.rotation.x = -0.25;
    const pScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.34), new THREE.MeshBasicMaterial({ map: this.phoneTex.tex })); pScreen.position.set(0, 0.22, -0.005); pScreen.rotation.x = -0.25;
    tagHit(pBody, 'focus:contact'); tagHit(pScreen, 'focus:contact');
    phoneGroup.add(pStand, pBody, pScreen); studioGroup.add(phoneGroup);

    const hpGroup = new THREE.Group(); hpGroup.position.set(1.52, 0.08, -0.12); hpGroup.rotation.y = -0.5;
    const hpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 20), darkMetal); hpBase.position.y = 0.015;
    const hpRod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.52, 10), metalMat); hpRod.position.y = 0.27;
    const hpBand = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 10, 24, Math.PI), darkMetal); hpBand.position.y = 0.42;
    const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.055, 18), darkMetal); earL.rotation.z = Math.PI * 0.5; earL.position.set(-0.15, 0.36, 0);
    const earR = earL.clone(); earR.position.x = 0.15;
    const earAL = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.008, 8, 20), new THREE.MeshBasicMaterial({ color: 0xf59e0b })); earAL.rotation.y = Math.PI * 0.5; earAL.position.set(-0.178, 0.36, 0);
    const earAR = earAL.clone(); earAR.position.x = 0.178;
    tagHit(earL, 'pulse-spk'); tagHit(earR, 'pulse-spk');
    hpGroup.add(hpBase, hpRod, hpBand, earL, earR, earAL, earAR); studioGroup.add(hpGroup);

    const hexPanels = [];
    [[-1.85, 2.55, -1.65, 0xf59e0b], [-1.05, 2.95, -1.65, 0x38bdf8], [1.45, 2.75, -1.65, 0x818cf8], [2.15, 2.35, -1.65, 0xf59e0b]].forEach(([hx, hy, hz, hcol]) => {
      const hMat = new THREE.MeshBasicMaterial({ color: hcol, transparent: true, opacity: 0.24 });
      const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 6), hMat); hex.rotation.x = Math.PI * 0.5; hex.position.set(hx, hy, hz);
      const hexRim = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.39, 6), new THREE.MeshBasicMaterial({ color: hcol, transparent: true, opacity: 0.65, side: THREE.DoubleSide })); hexRim.position.set(hx, hy, hz + 0.025);
      studioGroup.add(hex, hexRim); hexPanels.push({ mat: hMat });
    });

    const plaqueGroup = new THREE.Group(); plaqueGroup.position.set(-2.46, 0.08, -0.76); plaqueGroup.rotation.y = 0.34;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.96, 0.06), new THREE.MeshStandardMaterial({ color: 0xe8c27a, metalness: 0.85, roughness: 0.25 }));
    frame.position.y = 0.52; frame.rotation.x = -0.14; frame.castShadow = true; tagHit(frame, 'focus:plaque');
    const innerPlaque = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.84), new THREE.MeshBasicMaterial({ map: createPlaqueTexture(THREE) }));
    innerPlaque.position.set(0, 0.52, 0.032); innerPlaque.rotation.x = -0.14;
    plaqueGroup.add(frame, innerPlaque); studioGroup.add(plaqueGroup);

    const lampGroup = new THREE.Group(); lampGroup.position.set(-2.78, 0.08, 0.32);
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 20), darkMetal); lBase.position.y = 0.03;
    const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.55, 10), metalMat); lStem.position.set(0, 0.8, 0);
    const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 10), metalMat); lArm.position.set(0.28, 1.56, -0.14); lArm.rotation.z = -1.25;
    const lShade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 24), darkMetal); lShade.position.set(0.55, 1.52, -0.22); lShade.rotation.z = 0.35; tagHit(lShade, 'toggle-lamp');
    const lBulbMat = new THREE.MeshBasicMaterial({ color: 0xffd18a });
    const lBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), lBulbMat); lBulb.position.set(0.52, 1.38, -0.22); tagHit(lBulb, 'toggle-lamp');
    lampGroup.add(lBase, lStem, lArm, lShade, lBulb); studioGroup.add(lampGroup);

    const mugGroup = new THREE.Group(); mugGroup.position.set(1.38, 0.08, 0.62);
    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.3 });
    const mugOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.105, 0.24, 24, 1, true), ceramicMat); mugOuter.position.y = 0.12; mugOuter.castShadow = true;
    const mugBottom = new THREE.Mesh(new THREE.CircleGeometry(0.105, 24), ceramicMat); mugBottom.rotation.x = Math.PI * 0.5; mugBottom.position.y = 0.002;
    const mugRim = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 10, 28), ceramicMat); mugRim.rotation.x = Math.PI * 0.5; mugRim.position.y = 0.24;
    const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 10, 20, Math.PI), ceramicMat); mugHandle.rotation.z = -Math.PI * 0.5; mugHandle.position.set(0.118, 0.125, 0);
    const coffeeSurface = new THREE.Mesh(new THREE.CircleGeometry(0.112, 24), new THREE.MeshStandardMaterial({ color: 0x3b1f0e, roughness: 0.12, metalness: 0.15 })); coffeeSurface.rotation.x = -Math.PI * 0.5; coffeeSurface.position.y = 0.215;
    const cremaRing = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.068, 24), new THREE.MeshBasicMaterial({ color: 0xd9a066, transparent: true, opacity: 0.78 })); cremaRing.rotation.x = -Math.PI * 0.5; cremaRing.position.y = 0.217;
    const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.17, 0.018, 28), new THREE.MeshStandardMaterial({ color: 0x1b1e28, roughness: 0.85 })); coaster.position.y = 0.009;
    tagHit(mugOuter, 'steam-mug'); tagHit(coffeeSurface, 'steam-mug');
    const spoon = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.008, 0.022), metalMat);
    spoon.position.set(0.06, 0.024, 0.12); spoon.rotation.y = 0.42;
    mugGroup.add(mugOuter, mugBottom, mugRim, mugHandle, coffeeSurface, cremaRing, coaster, spoon); studioGroup.add(mugGroup);

    const steamParticles = [];
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 }));
      sp.position.set(1.38, 0.32 + i * 0.09, 0.62); studioGroup.add(sp);
      steamParticles.push({ mesh: sp, phase: i * 0.78 });
    }

    // Build Dedicated 3D Stages for Section Frames 01–05
    const sectionStages = buildSectionStages(THREE, scene, {
      monTex, phoneTex: this.phoneTex, darkMetal, metalMat, tagHit,
    });
    const extendedStages = buildExtendedStages(THREE, scene, {
      darkMetal, metalMat, tagHit,
    });

    // Ambient floating dust spanning all 6 stages
    const pGeo = new THREE.BufferGeometry();
    const pArr = new Float32Array(360 * 3);
    for (let i = 0; i < 360; i++) {
      pArr[i * 3] = -8 + Math.random() * 182;
      pArr[i * 3 + 1] = -1.0 + Math.random() * 7.2;
      pArr[i * 3 + 2] = -44 + Math.random() * 54;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xf59e0b, size: 0.055, transparent: true, opacity: 0.42 }));
    scene.add(dust);

    // 6 Dedicated Camera Frames (1 per Section)
    // center = stage world origin; desktopShiftX shifts camera+look RIGHT so stage sits cleanly in open LEFT 60%
    const VIEWS = {
      studio:    { pos: new THREE.Vector3(0.25,  2.75,  6.95), look: new THREE.Vector3(0.0,   0.48,  -0.1), sx: 0,    light: [0,   3.2,  2.0,  0xf59e0b] },
      monitor:   { pos: new THREE.Vector3(18.0,  2.65,  5.1),  look: new THREE.Vector3(18.0,  1.55,  -4.0), sx: 2.55, light: [18,  4.2, -0.5,  0xf59e0b] },
      education: { pos: new THREE.Vector3(36.0,  2.55,  1.2),  look: new THREE.Vector3(36.0,  1.65,  -8.0), sx: 2.25, light: [36,  4.4, -4.2,  0xe8c27a] },
      hologram:  { pos: new THREE.Vector3(54.0,  2.35, -3.6),  look: new THREE.Vector3(54.0,  1.35, -12.0), sx: 1.95, light: [54,  4.0, -8.5,  0x38bdf8] },
      xai:       { pos: new THREE.Vector3(72.0,  2.45, -7.2),  look: new THREE.Vector3(72.0,  1.45, -16.0), sx: 2.65, light: [72,  4.2, -12.2, 0xa78bfa] },
      server:    { pos: new THREE.Vector3(90.0,  2.45, -11.4), look: new THREE.Vector3(90.0,  1.25, -20.0), sx: 1.95, light: [90,  4.2, -16.2, 0xf59e0b] },
      backend:   { pos: new THREE.Vector3(108.0, 2.55, -15.2), look: new THREE.Vector3(108.0, 1.50, -24.0), sx: 2.25, light: [108, 4.3, -20.2, 0xf59e0b] },
      security:  { pos: new THREE.Vector3(126.0, 2.45, -19.2), look: new THREE.Vector3(126.0, 1.55, -28.0), sx: 2.25, light: [126, 4.3, -24.2, 0x34d399] },
      plaque:    { pos: new THREE.Vector3(144.0, 2.25, -23.2), look: new THREE.Vector3(144.0, 1.22, -32.0), sx: 1.95, light: [144, 4.2, -28.0, 0xe8c27a] },
      contact:   { pos: new THREE.Vector3(162.0, 2.45, -27.4), look: new THREE.Vector3(162.0, 1.35, -36.0), sx: 1.95, light: [162, 4.2, -32.2, 0x34d399] },
    };

    const PIN_ANCHORS = [
      { el: this.pinEls.monitor,  v: new THREE.Vector3(0.0, 1.96, -0.55) },
      { el: this.pinEls.hologram, v: new THREE.Vector3(-1.65, 0.25, 0.95) },
      { el: this.pinEls.server,   v: new THREE.Vector3(2.35, 1.84, -0.25) },
      { el: this.pinEls.plaque,   v: new THREE.Vector3(-2.46, 1.38, -0.76) },
      { el: this.pinEls.contact,  v: new THREE.Vector3(0.45, 0.32, 0.72) },
    ];

    const camPos = VIEWS.studio.pos.clone();
    const camLook = VIEWS.studio.look.clone();
    const targetPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const targetHoloCol = new THREE.Color(this.state.holoColorHex);

    let yaw = 0, pitch = 0, velYaw = 0, velPitch = 0, zoomScale = 1.0;
    let dragging = false, moved = false, lx = 0, ly = 0, pinchDist = 0, fiberPulse = 0;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2(-9, -9);

    this.canvas.addEventListener('pointerdown', (e) => {
      dragging = true; moved = false; lx = e.clientX; ly = e.clientY;
      if (this.cb.onUserInteract) this.cb.onUserInteract();
    });
    this.canvas.addEventListener('dblclick', () => this.cb.onFocus('studio'));

    addEventListener('pointermove', (e) => {
      ndc.x = (e.clientX / Math.max(1, innerWidth)) * 2 - 1;
      ndc.y = -(e.clientY / Math.max(1, innerHeight)) * 2 + 1;
      if (dragging) {
        const dx = e.clientX - lx, dy = e.clientY - ly;
        if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
        lx = e.clientX; ly = e.clientY;
        yaw = clamp(yaw - dx * 0.005, -0.85, 0.85);
        pitch = clamp(pitch + dy * 0.004, -0.24, 0.42);
        velYaw = -dx * 0.08; velPitch = dy * 0.05;
      } else {
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(hitObjects, false);
        this.canvas.style.cursor = hits.length ? 'pointer' : 'grab';
        if (hits.length) {
          const act = hits[0].object.userData.action || '';
          const mapLbl = { 'focus:monitor': 'CAREER', 'focus:hologram': 'AI LAB', 'focus:server': 'SYSTEMS', 'focus:plaque': 'GALLERY', 'focus:contact': 'CONTACT', 'focus:education': 'ACADEMICS', 'focus:xai': 'XAI PRISM', 'focus:backend': 'JAVA 25', 'focus:security': 'CRYPTO VAULT', 'toggle-lamp': 'LAMP', 'steam-mug': 'COFFEE', 'typekey': 'TYPE', 'pulse-spk': 'AUDIO' };
          const lbl = act.startsWith('sys:') ? `SYS 0${Number(act.slice(4)) + 1}` : (mapLbl[act] || 'OPEN');
          this.cursor.setHover(true, lbl);
        } else if (!this.cursor.uiHovered) {
          this.cursor.setHover(false, '');
        }
        const scrHit = hits.find((h) => h.object === screen && h.uv);
        if (scrHit) {
          this.state.monCursorX = scrHit.uv.x * 1024;
          this.state.monCursorY = (1 - scrHit.uv.y) * 460;
        } else {
          this.state.monCursorX = -1; this.state.monCursorY = -1;
        }
      }
    }, { passive: true });

    addEventListener('pointerup', () => {
      if (dragging && !moved) {
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(hitObjects, false);
        if (hits.length) {
          const hit = hits[0];
          const act = hit.object.userData.action;
          if (hit.object === screen && hit.uv) {
            const ux = hit.uv.x * 1024, uy = (1 - hit.uv.y) * 460;
            if (uy < 46) {
              if (ux >= 635 && ux < 735) this.cb.onScreenMode('ide');
              else if (ux >= 735 && ux < 868) this.cb.onScreenMode('terminal');
              else if (ux >= 868) this.cb.onScreenMode('matrix');
              dragging = false; return;
            }
          }
          if (act.startsWith('focus:')) this.cb.onFocus(act.slice(6));
          else if (act.startsWith('sys:')) {
            const idx = Number(act.slice(4));
            if (this.cb.onSelectSystem) this.cb.onSelectSystem(idx);
          } else if (act === 'toggle-lamp') this.cb.onToggleLamp();
          else if (act === 'steam-mug') { this.state.steamBurst = 1.0; this.audio.tone(300, 0.12, 'sine', 0.04); this.cb.onToast('Fresh Chennai filter coffee'); }
          else if (act === 'typekey') { this.pressRandomKeycap(); this.cb.onFocus('contact'); }
          else if (act === 'pulse-spk') { this.audio.tone(160, 0.16, 'sine', 0.08); this.cb.onToast('Studio monitors active'); }
        }
      }
      dragging = false;
    });

    // Ctrl+Wheel zooms 3D stage; normal wheel scrolls seamlessly between the 6 frames
    this.canvas.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomScale = clamp(zoomScale + e.deltaY * 0.001, 0.72, 1.38);
      }
    }, { passive: false });

    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        dragging = false;
        pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      }
    }, { passive: true });
    this.canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && pinchDist > 0) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        zoomScale = clamp(zoomScale + (pinchDist - d) * 0.004, 0.72, 1.48);
        pinchDist = d;
      }
    }, { passive: true });
    this.canvas.addEventListener('touchend', () => { pinchDist = 0; }, { passive: true });

    let resizeT = 0;
    addEventListener('resize', () => {
      clearTimeout(resizeT);
      resizeT = setTimeout(() => {
        camera.aspect = innerWidth / Math.max(1, innerHeight);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(innerWidth, innerHeight, false);
      }, 100);
    });

    let thVal = this.state.isLight ? 1 : 0;
    let monTimer = 0;
    let lastT = performance.now();
    const startT = lastT;

    const tick = (now) => {
      requestAnimationFrame(tick);
      if (document.hidden) { lastT = now; return; }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;
      const elapsed = (now - startT) * 0.001;
      const st = this.state;

      thVal = lerp(thVal, st.isLight ? 1 : 0, 1 - Math.exp(-dt * 6));
      scene.background.copy(bgDark).lerp(bgLight, thVal);
      scene.fog.color.copy(scene.background);
      floorMat.color.setHex(st.isLight ? 0xdad5cc : 0x12141c);
      hemi.intensity = lerp(0.68, 1.38, thVal) + this.sensors.ambientLuxBoost;
      lampLight.intensity = lerp(lampLight.intensity, st.lampOn ? 2.5 : 0.0, 1 - Math.exp(-dt * 8));
      lBulbMat.color.setHex(st.lampOn ? 0xffd18a : 0x333845);

      st.waveSpike = Math.max(0, st.waveSpike - dt * 1.4);
      st.modelPing = Math.max(0, st.modelPing - dt * 1.5);
      monTimer += dt;
      if (monTimer >= 0.05) { monTimer = 0; monTex.draw(elapsed); }

      targetHoloCol.setHex(st.holoColorHex);
      holoCoreMat.color.lerp(targetHoloCol, 1 - Math.exp(-dt * 6));
      holoCoreMat.emissive.copy(holoCoreMat.color);
      projRingMat.color.copy(holoCoreMat.color);
      coneMat.color.copy(holoCoreMat.color);
      holoLight.color.copy(holoCoreMat.color);
      holoShockMat.color.copy(holoCoreMat.color);

      st.holoPulse = Math.max(0, st.holoPulse - dt * 1.6);
      if (st.holoPulse > 0.01) {
        holoShock.scale.setScalar(1.0 + (1.0 - st.holoPulse) * 3.4);
        holoShockMat.opacity = st.holoPulse * 0.75;
      } else holoShockMat.opacity = 0;

      holoCore.rotation.y += dt * 0.9 * st.holoSpeed;
      holoCore.rotation.x += dt * 0.5 * st.holoSpeed;
      holoCore.position.y = 0.88 + Math.sin(elapsed * 2.4) * 0.06;
      holoOrbit.rotation.z += dt * 1.15 * st.holoSpeed;
      holoOrbit2.rotation.x -= dt * 0.9 * st.holoSpeed;
      holoOrbit2.position.y = holoCore.position.y;
      floorDial.rotation.z = elapsed * 0.05;
      kbKnob.rotation.y = elapsed * 0.75;
      deskSrvFan.rotor.rotation.z -= dt * 4.8;
      holoOrbit.position.y = holoCore.position.y;
      dust.position.y = Math.sin(elapsed * 0.25) * 0.15;

      fiberPulse = (fiberPulse + dt * 0.55) % 1;
      fiberPacket.position.copy(fiberCurve.getPointAt(fiberPulse));

      for (let i = 0; i < this.keycapRefs.length; i++) {
        const kr = this.keycapRefs[i];
        if (kr.press > 0.005) {
          kr.press = Math.max(0, kr.press - dt * 6.5);
          kr.mesh.position.y = kr.baseY - kr.press * 0.024;
          kr.mat.emissiveIntensity = (kr.isAccent ? 0.28 : 0) + kr.press * 1.4;
        }
      }

      st.steamBurst = Math.max(0, st.steamBurst - dt * 0.8);
      steamParticles.forEach((sp) => {
        const cyc = ((elapsed * (0.45 + st.steamBurst * 0.6) + sp.phase) % 1);
        sp.mesh.position.y = 0.31 + cyc * 0.62;
        sp.mesh.position.x = 1.38 + Math.sin(cyc * 5 + sp.phase) * 0.04;
        sp.mesh.scale.setScalar(0.6 + cyc * 1.2);
        sp.mesh.material.opacity = Math.sin(cyc * Math.PI) * (0.24 + st.steamBurst * 0.3);
      });

      bladeBars.forEach((b, i) => {
        const isSel = i === st.activeSystemIdx;
        b.mat.color.setHex(isSel ? 0xf59e0b : 0x38bdf8);
        b.mesh.scale.x = isSel ? 1.0 + Math.sin(elapsed * 5) * 0.05 : 0.85;
      });
      speakerRings.forEach((sr, idx) => sr.scale.setScalar(1.0 + Math.sin(elapsed * 4.5 + idx) * (this.audio.enabled ? 0.12 : 0.03)));
      hexPanels.forEach((hp, idx) => { hp.mat.opacity = (st.lampOn ? 0.22 : 0.08) + Math.sin(elapsed * 1.4 + idx * 1.3) * 0.06; });

      // Update dedicated 3D stages for Frames 01–05
      sectionStages.update(dt, elapsed, st);
      extendedStages.update(dt, elapsed, st);

      if (st.autoOrbit && !dragging) yaw = Math.sin(elapsed * 0.28) * 0.42;
      yaw = clamp(yaw + velYaw * dt, -0.85, 0.85);
      pitch = clamp(pitch + velPitch * dt, -0.24, 0.42);
      velYaw *= Math.exp(-dt * 4); velPitch *= Math.exp(-dt * 4);

      const v = VIEWS[st.activeFocus] || VIEWS.studio;
      const isMobile = innerWidth <= 760;
      const deskShift = isMobile ? 0 : v.sx;
      const lx = v.look.x + deskShift;
      const offset = v.pos.clone().sub(v.look);
      const aspect = innerWidth / Math.max(1, innerHeight);
      const portraitBoost = aspect < 1 ? clamp(1.18 / aspect, 1.08, 1.65) : 1.0;
      const r = offset.length() * portraitBoost * zoomScale;
      const baseA = Math.atan2(offset.x, offset.z) + yaw + this.sensors.gyroYaw;
      const mobileSheetOffset = (isMobile && st.activeFocus !== 'studio') ? -1.65 : 0;

      targetPos.set(lx + Math.sin(baseA) * r, v.pos.y + (pitch + this.sensors.gyroPitch) * 2.2, v.look.z + Math.cos(baseA) * r);
      targetLook.set(lx, v.look.y + mobileSheetOffset, v.look.z);

      // Smoothly glide the single dynamic stageLight to illuminate the active frame
      const [slx, sly, slz, slc] = v.light;
      stageLight.position.x = lerp(stageLight.position.x, slx, 1 - Math.exp(-dt * 6));
      stageLight.position.y = lerp(stageLight.position.y, sly, 1 - Math.exp(-dt * 6));
      stageLight.position.z = lerp(stageLight.position.z, slz, 1 - Math.exp(-dt * 6));
      stageLight.color.lerp(new THREE.Color(slc), 1 - Math.exp(-dt * 5));

      const distToTarget = camPos.distanceTo(targetPos);
      const k = 1 - Math.exp(-dt * (distToTarget > 12 ? 12.0 : 6.8));
      camPos.lerp(targetPos, k); camLook.lerp(targetLook, k);
      camera.position.copy(camPos); camera.lookAt(camLook);

      renderer.render(scene, camera);

      const showPins = st.activeFocus === 'studio';
      PIN_ANCHORS.forEach((p) => {
        if (!p.el) return;
        if (!showPins) { p.el.classList.add('is-hidden'); return; }
        projVec.copy(p.v).project(camera);
        const visible = projVec.z < 1 && Math.abs(projVec.x) <= 1.05 && Math.abs(projVec.y) <= 1.05;
        p.el.classList.toggle('is-hidden', !visible);
        if (visible) {
          p.el.style.transform = `translate3d(${((projVec.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${((-projVec.y * 0.5 + 0.5) * innerHeight).toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      });
    };
    requestAnimationFrame(tick);
  }
}
