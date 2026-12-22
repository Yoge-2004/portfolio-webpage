/* ==========================================================================
   textures.js — High-DPI 2K PBR, Crisp Readable Display & Framed Wall Plaques
   ========================================================================== */

import * as THREE from '../vendor/three/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/* 1. Rich Dark American Walnut Wood PBR (Albedo + Roughness + Bump) */
export function createWalnutTextures() {
  const size = 1024;
  const colC = makeCanvas(size, size);
  const rghC = makeCanvas(size, size);
  const ctx = colC.getContext('2d');
  const rctx = rghC.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, size, 0);
  bg.addColorStop(0, '#3a2417');
  bg.addColorStop(0.35, '#4b2f1e');
  bg.addColorStop(0.68, '#362115');
  bg.addColorStop(1, '#442a1b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  rctx.fillStyle = '#929292';
  rctx.fillRect(0, 0, size, size);

  let seed = 42;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  for (let i = 0; i < 420; i++) {
    const y = rand() * size;
    const amp = 3 + rand() * 14;
    const freq = 0.004 + rand() * 0.012;
    const phase = rand() * Math.PI * 2;
    const dark = rand() > 0.38;
    ctx.strokeStyle = dark
      ? `rgba(22, 11, 6, ${(0.12 + rand() * 0.24).toFixed(2)})`
      : `rgba(116, 76, 48, ${(0.08 + rand() * 0.16).toFixed(2)})`;
    ctx.lineWidth = 0.8 + rand() * 3.2;
    ctx.beginPath();
    for (let x = 0; x <= size; x += 24) {
      const yy = y + Math.sin(x * freq + phase) * amp;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();

    rctx.strokeStyle = dark ? 'rgba(190,190,190,0.18)' : 'rgba(95,95,95,0.16)';
    rctx.lineWidth = 1.2 + rand() * 2.5;
    rctx.beginPath();
    for (let x = 0; x <= size; x += 32) {
      const yy = y + Math.sin(x * freq + phase) * amp;
      if (x === 0) rctx.moveTo(x, yy); else rctx.lineTo(x, yy);
    }
    rctx.stroke();
  }

  ctx.fillStyle = 'rgba(12, 6, 3, 0.35)';
  ctx.fillRect(0, size * 0.33, size, 2);
  ctx.fillRect(0, size * 0.67, size, 2);

  const map = new THREE.CanvasTexture(colC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.2, 1.1);
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(rghC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2.2, 1.1);

  return { map, roughnessMap, bumpMap: roughnessMap };
}

/* 2. Architectural Matte Venetian Plaster Wall Texture */
export function createPlasterTextures() {
  const size = 512;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#24272d';
  ctx.fillRect(0, 0, size, size);

  let seed = 109;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 14 + rand() * 68;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const v = rand() > 0.5 ? '255,255,255' : '0,0,0';
    g.addColorStop(0, `rgba(${v}, 0.035)`);
    g.addColorStop(1, `rgba(${v}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  return { map, bumpMap: map };
}

/* 3. Woven Dark Charcoal Felt Desk Mat Texture */
export function createDeskMatTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b1d22';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y, size, 1);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 3);
  return map;
}

/* 4. Ultra-Crisp 2048x960 3D Monitor Screen (Large High-Contrast Readable Typography!) */
export function createMonitorScreen() {
  const w = 2048;
  const h = 960;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;

  function draw(timeStr = '20:30 IST') {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#090c14');
    bg.addColorStop(0.6, '#101624');
    bg.addColorStop(1, '#080b11');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.80, h * 0.22, 30, w * 0.80, h * 0.22, 720);
    glow.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Top Menu Bar
    ctx.fillStyle = 'rgba(5, 7, 12, 0.88)';
    ctx.fillRect(0, 0, w, 76);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, 76, w, 2);

    ['#fb7185', '#f59e0b', '#10b981'].forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(48 + idx * 34, 38, 10, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 30px "Geist Mono", monospace';
    ctx.fillText('YogeshOS 26.4  ·  Chennai Studio', 165, 48);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(timeStr, w - 48, 48);
    ctx.textAlign = 'left';

    // Large Bold Readable Headline
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 32px "Geist Mono", monospace';
    ctx.fillText('SOFTWARE ENGINEER @ LTM  ·  APPLIED ML', 84, 182);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 96px "Geist", -apple-system, sans-serif';
    ctx.fillText('Yogeshwaran Muthuraman', 84, 290);

    // 4 Big Ultra-Legible KPI Cards
    const kpis = [
      ['98.45%', 'JobGuard Acc', '#fbbf24'],
      ['1,425+', 'Auto Tests', '#ffffff'],
      ['9.40/10', 'B.E. CGPA', '#ffffff'],
      ['ICISD’26', 'Paper 408', '#34d399'],
    ];
    const cw = 446;
    kpis.forEach(([val, sub, col], i) => {
      const x = 84 + i * (cw + 32);
      const y = 360;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x, y, cw, 200, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.font = '700 72px "Geist", sans-serif';
      ctx.fillText(val, x + 32, y + 104);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 30px "Geist Mono", monospace';
      ctx.fillText(sub, x + 32, y + 162);
    });

    // 4 Bold Interactive App Pills
    const apps = ['JobGuard AI', 'ExpensePRO', 'Diary Vault', 'Library OS', 'zsh CLI'];
    const aw = 356;
    apps.forEach((label, i) => {
      const x = 84 + i * (aw + 25);
      const y = 610;
      ctx.fillStyle = i === 0 ? 'rgba(245, 158, 11, 0.20)' : 'rgba(255,255,255,0.05)';
      ctx.strokeStyle = i === 0 ? '#f59e0b' : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x, y, aw, 112, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = i === 0 ? '#fbbf24' : '#ffffff';
      ctx.font = '600 36px "Geist", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x + aw / 2, y + 68);
      ctx.textAlign = 'left';
    });

    // Large High-Contrast Launch CTA
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 390, h - 165, 780, 96, 48);
    ctx.fill();
    ctx.fillStyle = '#09090b';
    ctx.font = '700 38px "Geist", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Tap / Click Monitor to Launch Live Labs ↗', w / 2, h - 104);
    ctx.textAlign = 'left';

    tex.needsUpdate = true;
  }

  draw();
  return { tex, draw };
}

/* 5. High-Contrast Readable Wall Frame Plaque Texture (For Career / Projects / Skills Frames!) */
export function createPlaqueTexture({ kicker, title, items, footer }) {
  const w = 1410;
  const h = 1000; // Exact 1.41:1 A4 landscape proportion!
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Museum cream archival paper background with crisp dark typography (super readable!)
  ctx.fillStyle = '#f7f4ec';
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural inner border
  ctx.strokeStyle = '#c8a35a';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Kicker
  ctx.fillStyle = '#b45309';
  ctx.font = '700 34px "Geist Mono", monospace';
  ctx.fillText(kicker.toUpperCase(), 84, 128);

  // Big Bold Title
  ctx.fillStyle = '#111318';
  ctx.font = '700 68px "Geist", -apple-system, sans-serif';
  ctx.fillText(title, 84, 212);

  // Divider line
  ctx.fillStyle = '#d6cfc2';
  ctx.fillRect(84, 248, w - 168, 4);

  // Crisp Large Detail Rows
  let y = 330;
  items.forEach(([head, sub]) => {
    ctx.fillStyle = '#111318';
    ctx.font = '700 44px "Geist", -apple-system, sans-serif';
    ctx.fillText(head, 84, y);

    ctx.fillStyle = '#475569';
    ctx.font = '500 32px "Geist Mono", monospace';
    ctx.fillText(sub, 84, y + 48);

    y += 148;
  });

  // Footer bar
  ctx.fillStyle = '#111318';
  ctx.fillRect(84, h - 140, w - 168, 66);
  ctx.fillStyle = '#fbbf24';
  ctx.font = '600 30px "Geist Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(footer, w / 2, h - 97);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

/* 6. Crisp High-Contrast Titanium Smartphone Screen */
export function createPhoneScreen() {
  const w = 512;
  const h = 1024;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  function draw(timeStr = '20:30') {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0b101d');
    bg.addColorStop(1, '#090c14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 132px "Geist", sans-serif';
    ctx.fillText(timeStr, w / 2, 230);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 38px "Geist Mono", monospace';
    ctx.fillText('CHENNAI · IST', w / 2, 305);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 54px "Geist", sans-serif';
    ctx.fillText('Yogeshwaran', w / 2, 480);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 36px "Geist Mono", monospace';
    ctx.fillText('SWE @ LTM', w / 2, 548);

    ctx.fillStyle = '#34d399';
    ctx.font = '600 38px "Geist Mono", monospace';
    ctx.fillText('@Yoge-2004', w / 2, 620);

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(44, h - 180, w - 88, 108, 54);
    ctx.fill();
    ctx.fillStyle = '#09090b';
    ctx.font = '700 48px "Geist", sans-serif';
    ctx.fillText('Contact ↗', w / 2, h - 110);
    ctx.textAlign = 'left';

    tex.needsUpdate = true;
  }

  draw();
  return { tex, draw };
}

/* 7. Volumetric Coffee Steam Sprite Texture */
export function createSteamSpriteTexture() {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 248, 236, 0.34)');
  g.addColorStop(0.45, 'rgba(255, 245, 230, 0.12)');
  g.addColorStop(1, 'rgba(255, 245, 230, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ==========================================================================
   REAL-OBJECT CANVAS TEXTURES FOR WORLDS 2–5
   ========================================================================== */

export function createLtmBadgeTexture() {
  const c = makeCanvas(512, 768);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 768);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 190);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 190, 512, 12);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 68px "Geist", sans-serif';
  ctx.fillText('LTM', 44, 108);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 22px "Geist Mono", monospace';
  ctx.fillText('ENGINEERING DIVISION', 44, 154);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 44px "Geist", sans-serif';
  ctx.fillText('Yogeshwaran', 44, 295);
  ctx.fillText('Muthuraman', 44, 348);

  ctx.fillStyle = '#d97706';
  ctx.font = '700 28px "Geist", sans-serif';
  ctx.fillText('Software Engineer', 44, 412);

  ctx.fillStyle = '#475569';
  ctx.font = '500 22px "Geist Mono", monospace';
  ctx.fillText('OCT 2026 – PRESENT', 44, 466);
  ctx.fillText('CHENNAI · INDIA', 44, 504);

  // Barcode at bottom of ID card
  ctx.fillStyle = '#0f172a';
  for (let x = 44; x < 468; x += 8) {
    const w = ((x * 13) % 5 === 0) ? 5 : 2;
    ctx.fillRect(x, 600, w, 96);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createDegreeFolioTexture() {
  const c = makeCanvas(768, 1024);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f6f1e4';
  ctx.fillRect(0, 0, 768, 1024);
  ctx.strokeStyle = '#b48a3e';
  ctx.lineWidth = 10;
  ctx.strokeRect(32, 32, 704, 960);
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, 672, 928);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7c5c22';
  ctx.font = '700 26px "Geist Mono", monospace';
  ctx.fillText('PANIMALAR ENGINEERING COLLEGE', 384, 145);
  ctx.fillStyle = '#18181b';
  ctx.font = '700 50px "Geist", sans-serif';
  ctx.fillText('B.E. Computer Science', 384, 240);
  ctx.fillText('& Engineering', 384, 300);

  ctx.fillStyle = '#b45309';
  ctx.font = '800 96px "Geist", sans-serif';
  ctx.fillText('9.40 / 10', 384, 450);
  ctx.fillStyle = '#52525b';
  ctx.font = '600 26px "Geist Mono", monospace';
  ctx.fillText('CUMULATIVE GPA · 2022 – 2026', 384, 505);

  ctx.fillStyle = '#d4c3a3';
  ctx.fillRect(140, 560, 488, 3);

  ctx.fillStyle = '#27272a';
  ctx.font = '600 30px "Geist", sans-serif';
  ctx.fillText('Nav Bharath Vidyalaya', 384, 645);
  ctx.font = '500 26px "Geist Mono", monospace';
  ctx.fillText('HSC 91% (2021–2022) · SSLC 90% (2019–2020)', 384, 700);

  // Gold academic seal
  ctx.beginPath();
  ctx.arc(384, 835, 62, 0, Math.PI * 2);
  ctx.fillStyle = '#c8a35a';
  ctx.fill();
  ctx.fillStyle = '#f6f1e4';
  ctx.font = '800 24px "Geist Mono", monospace';
  ctx.fillText('CSE', 384, 844);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createNotebookPageTexture() {
  const c = makeCanvas(512, 680);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f7f4ec';
  ctx.fillRect(0, 0, 512, 680);
  ctx.strokeStyle = '#d4dce8';
  ctx.lineWidth = 2;
  for (let y = 90; y < 650; y += 36) {
    ctx.beginPath(); ctx.moveTo(28, y); ctx.lineTo(484, y); ctx.stroke();
  }
  ctx.strokeStyle = '#fca5a5';
  ctx.beginPath(); ctx.moveTo(72, 0); ctx.lineTo(72, 680); ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 28px "Geist", sans-serif';
  ctx.fillText('Robowaves — Java Intern', 88, 74);
  ctx.fillStyle = '#334155';
  ctx.font = '500 21px "Geist Mono", monospace';
  ctx.fillText('Jun – Aug 2025 · Chennai', 88, 120);
  ctx.fillText('- Core Java Backend APIs', 88, 192);
  ctx.fillText('- Modular SOLID Services', 88, 228);
  ctx.fillText('- Automated JUnit Suites', 88, 264);
  ctx.fillStyle = '#0369a1';
  ctx.fillText('public class Service {', 88, 336);
  ctx.fillText('  // clean architecture', 88, 372);
  ctx.fillText('}', 88, 408);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createServerOledTexture() {
  const c = makeCanvas(1024, 384);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  function draw(risk = 99) {
    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, 1024, 384);
    const col = risk >= 70 ? '#fb7185' : (risk >= 35 ? '#f59e0b' : '#10b981');
    const verdict = risk >= 70 ? 'FRAUD ALERT' : (risk >= 35 ? 'REVIEW' : 'VERIFIED SAFE');

    ctx.strokeStyle = col;
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, 996, 356);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 28px "Geist Mono", monospace';
    ctx.fillText('JOBGUARD v16.0.0 · INT8 QUANTIZED MIL · <200ms', 46, 74);

    ctx.fillStyle = col;
    ctx.font = '800 112px "Geist", sans-serif';
    ctx.fillText(`${risk}% RISK`, 46, 214);

    ctx.fillStyle = col;
    ctx.font = '700 42px "Geist Mono", monospace';
    ctx.fillText(verdict, 560, 206);

    // Progress bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(46, 268, 932, 34);
    ctx.fillStyle = col;
    ctx.fillRect(46, 268, Math.round(932 * (risk / 100)), 34);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 24px "Geist Mono", monospace';
    ctx.fillText('ACC: 98.45%   ROC-AUC: 0.9942   SCAM RECALL: 100%', 46, 342);
    tex.needsUpdate = true;
  }
  draw(99);
  return { tex, draw };
}

export function createReceiptPaperTexture() {
  const c = makeCanvas(512, 768);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const profiles = {
    cloud: { title: 'NEON SERVERLESS POSTGRES', date: '2026-11-28  INV-9042', rows: [['Compute CU-Hours', 'Rs.2,400'], ['CGST @ 9%', 'Rs.216'], ['SGST @ 9%', 'Rs.216']], total: 'Rs.2,832.00' },
    coffee: { title: 'MYLAPORE FILTER ROASTERY', date: '2026-12-01  POS-318', rows: [['Filter Coffee x2', 'Rs.180'], ['CGST @ 2.5%', 'Rs.4.50'], ['SGST @ 2.5%', 'Rs.4.50']], total: 'Rs.189.00' },
    hardware: { title: 'CHENNAI MECHLABS INDIA', date: '2026-12-04  ORD-7719', rows: [['PBT Keycaps + Sw', 'Rs.4,950'], ['CGST @ 9%', 'Rs.445.50'], ['SGST @ 9%', 'Rs.445.50']], total: 'Rs.5,841.00' },
  };

  function draw(key = 'cloud') {
    const p = profiles[key] || profiles.cloud;
    ctx.fillStyle = '#f8f5ec';
    ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#18181b';
    ctx.font = '700 28px "Geist Mono", monospace';
    ctx.fillText(p.title, 34, 86);
    ctx.fillStyle = '#52525b';
    ctx.font = '500 20px "Geist Mono", monospace';
    ctx.fillText(p.date, 34, 128);
    ctx.fillText('--------------------------------', 34, 174);
    ctx.fillStyle = '#18181b';
    ctx.font = '500 24px "Geist Mono", monospace';
    p.rows.forEach(([k, v], i) => {
      const y = 232 + i * 56;
      ctx.fillText(k, 34, y);
      ctx.fillText(v, 326, y);
    });
    ctx.fillStyle = '#52525b';
    ctx.fillText('--------------------------------', 34, 430);
    ctx.fillStyle = '#09090b';
    ctx.font = '800 32px "Geist Mono", monospace';
    ctx.fillText('TOTAL', 34, 494);
    ctx.fillText(p.total, 260, 494);
    // Thermal receipt barcode
    ctx.fillStyle = '#18181b';
    for (let x = 52; x < 460; x += 9) {
      ctx.fillRect(x, 575, (x % 3 === 0 ? 5 : 2), 110);
    }
    tex.needsUpdate = true;
  }
  draw('cloud');
  return { tex, draw };
}

export function createExpensePhoneTexture() {
  const c = makeCanvas(512, 1024);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const data = {
    cloud: { cat: 'Cloud Infrastructure', tot: '₹2,832', tax: 'GST 18% · ₹432', conf: '99.1% OCR' },
    coffee: { cat: 'Food & Dining', tot: '₹189', tax: 'GST 5% · ₹9', conf: '97.4% OCR' },
    hardware: { cat: 'Workstation Gear', tot: '₹5,841', tax: 'GST 18% · ₹891', conf: '98.6% OCR' },
  };

  function draw(key = 'cloud') {
    const d = data[key] || data.cloud;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 512, 1024);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 24px "Geist Mono", monospace';
    ctx.fillText('EXPENSETRACKER PRO', 40, 96);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 72px "Geist", sans-serif';
    ctx.fillText(d.tot, 40, 210);
    ctx.fillStyle = '#10b981';
    ctx.font = '600 26px "Geist Mono", monospace';
    ctx.fillText(d.conf, 40, 266);

    ctx.fillStyle = '#161f32';
    ctx.fillRect(36, 330, 440, 170);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 22px "Geist Mono", monospace';
    ctx.fillText('ML CATEGORY', 60, 384);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 32px "Geist", sans-serif';
    ctx.fillText(d.cat, 60, 434);
    ctx.fillStyle = '#fbbf24';
    ctx.font = '600 24px "Geist Mono", monospace';
    ctx.fillText(d.tax, 60, 476);

    ctx.fillStyle = '#161f32';
    ctx.fillRect(36, 540, 440, 150);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 22px "Geist Mono", monospace';
    ctx.fillText('SPRING BOOT 4.1 + ZGC', 60, 594);
    ctx.fillStyle = '#34d399';
    ctx.font = '700 28px "Geist Mono", monospace';
    ctx.fillText('1,425+ TESTS PASSING', 60, 646);

    tex.needsUpdate = true;
  }
  draw('cloud');
  return { tex, draw };
}

export function createBookSpineTexture(title, accent) {
  const c = makeCanvas(256, 768);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#161b26';
  ctx.fillRect(0, 0, 256, 768);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 56, 256, 24);
  ctx.fillRect(0, 688, 256, 24);
  ctx.save();
  ctx.translate(128, 384);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 44px "Geist", sans-serif';
  ctx.fillText(title, 0, 16);
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
