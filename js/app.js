/* ==========================================================================
   app.js — 6 Photorealistic 3D Worlds + 21 Direct Interactive Objects +
   Cinema Focus Zoom + Auto-Tour + Generative Studio Ambience + Discovery HUD
   ========================================================================== */

import { OCR_SAMPLES, PROFILE, CERTIFICATES, DEGREE_CERT_SRC, WORLD_MEDIA, NARRATION_TRACKS, NARRATION_GUIDES } from './data.js';
import { StudioAudio } from './audio.js';
import { MultiWorld3D } from './worlds3d.js';
import { initWorkbench } from './workbench.js';
import { initMotion } from './motion.js';

const $ = (s) => document.querySelector(s);
const audio = new StudioAudio();
const WORLD_ORDER = ['hero', 'ltm', 'sutherland', 'robowaves', 'education', 'jobguard', 'expense', 'vault', 'museum'];
let autoGuide = true;
let guideAdvanceTimer = null;
const firedCues = new Set();

function syncNarratorBar(key, ratio = 0) {
  const bar = $('#narrator-bar');
  const titleEl = $('#narrator-title');
  const capEl = $('#narrator-caption');
  const fillEl = $('#narrator-prog-fill');
  const guide = NARRATION_GUIDES[key] || NARRATION_GUIDES.hero;
  if (bar) bar.classList.toggle('show', audio.narrationOn);
  if (titleEl && guide) titleEl.textContent = guide.title;
  if (capEl && guide && guide.lines.length) {
    const idx = Math.min(guide.lines.length - 1, Math.floor(Math.max(0, ratio) * guide.lines.length));
    capEl.textContent = guide.lines[idx];
  }
  if (fillEl) fillEl.style.width = `${Math.max(0, Math.min(100, ratio * 100)).toFixed(1)}%`;
}

function triggerGuideCues(key, ratio) {
  const guide = NARRATION_GUIDES[key];
  if (!guide || !Array.isArray(guide.cues)) return;
  guide.cues.forEach((cue, i) => {
    const cid = `${key}:${i}`;
    if (firedCues.has(cid) || ratio < cue.at) return;
    firedCues.add(cid);
    if (cue.action === 'steam') worlds3d.burstSteam();
    else if (cue.action === 'ltmView') {
      const res = worlds3d.setLtmView(cue.val);
      document.querySelectorAll('[data-ltm-view]').forEach((b) => b.classList.toggle('active', Number(b.dataset.ltmView) === res.idx));
    } else if (cue.action === 'suthView') {
      const res = worlds3d.setSuthView(cue.val);
      document.querySelectorAll('[data-suth-view]').forEach((b) => b.classList.toggle('active', Number(b.dataset.suthView) === res.idx));
    } else if (cue.action === 'roboView') {
      const res = worlds3d.setRoboView(cue.val);
      document.querySelectorAll('[data-robo-view]').forEach((b) => b.classList.toggle('active', Number(b.dataset.roboView) === res.idx));
    } else if (cue.pin) {
      document.querySelector(`[data-pin-id="${cue.pin}"]`)?.click();
    }
  });
}

audio.setNarrationTracks(NARRATION_TRACKS, NARRATION_GUIDES);
audio.onNarrationState = ({ enabled, playing, paused, key }) => {
  const btn = $('#hud-narrate');
  if (btn) {
    btn.classList.toggle('active', enabled);
    btn.textContent = enabled ? (paused ? 'Paused' : (playing ? 'Guiding' : 'Guide: On')) : 'Narrate';
  }
  const bar = $('#narrator-bar');
  if (bar) {
    bar.classList.toggle('show', enabled);
    bar.classList.toggle('paused', Boolean(paused));
  }
  const pBtn = $('#narr-pause');
  if (pBtn) pBtn.innerHTML = paused ? '<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3 1.8l7.2 4.2L3 10.2V1.8z"/></svg>' : '<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2.2" y="1.8" width="2.6" height="8.4" rx="0.8"/><rect x="7.2" y="1.8" width="2.6" height="8.4" rx="0.8"/></svg>';
  if (enabled && key) syncNarratorBar(key, 0);
};
audio.onNarrationProgress = ({ key, ratio }) => {
  if (!audio.narrationOn) return;
  syncNarratorBar(key, ratio);
  triggerGuideCues(key, ratio);
};

let lampOn = true;
let isDay = false;
let freeOrbit = false;
let tourActive = false;
let tourTimer = null;
let jgPresetIdx = 0;
const ocrKeys = ['cloud', 'coffee', 'hardware'];
let ocrIdx = 0;
const discovered = new Set();

function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._id);
  toast._id = setTimeout(() => t.classList.remove('show'), 2500);
}

function trackDiscovery(worldKey) {
  if (discovered.has(worldKey)) return;
  discovered.add(worldKey);
  const el = $('#hud-disc');
  if (el) el.textContent = `${discovered.size}/9 Explored`;
  if (discovered.size === 6) {
    audio.worldChime();
    toast('All 6 3D Worlds Explored — Studio Architect Unlocked!');
  }
}

function copyEmail() {
  if (navigator.clipboard) navigator.clipboard.writeText(PROFILE.email).catch(() => {});
  audio.tone(760, 0.08, 'sine', 0.04);
  toast(`Copied ${PROFILE.email}`);
}

function selectVaultTab(target) {
  document.querySelectorAll('[data-vtab]').forEach((t) => t.classList.toggle('active', t.dataset.vtab === target));
  document.querySelectorAll('[data-vpanel]').forEach((p) => { p.style.display = p.dataset.vpanel === target ? 'flex' : 'none'; });
  if (target === 'terminal') setTimeout(() => $('#wb-term-in')?.focus(), 100);
}

function highlightCareer(key, label) {
  audio.keyClick();
  worlds3d.setCareerSpot(key === 'pec' || key === 'robo');
  document.querySelectorAll('[data-career]').forEach((el) => {
    el.classList.toggle('hl', el.dataset.career === key);
  });
  toast(label);
}

function handleRealObjectAction(id) {
  trackDiscovery(worlds3d.activeKey);

  // WORLD 1 · Walnut Studio Desk
  if (id === 'lamp') { toggleLamp(); return; }
  if (id === 'mug') { audio.mugClink(); worlds3d.burstSteam(); toast('Chennai Filter Coffee · 3D Steam Burst'); return; }
  if (id === 'keyboard') {
    audio.keyClick();
    selectVaultTab('terminal');
    document.querySelector('[data-world="vault"]')?.scrollIntoView({ behavior: 'smooth' });
    toast('75% Mechanical Keyboard · Opened Live zsh Terminal');
    return;
  }
  if (id === 'monitor') {
    audio.keyClick();
    worlds3d.scrollMonitor();
    toast('Integrated 3D Monitor · Scrolled YogeshOS Directory');
    return;
  }

  // WORLD 02 · LTM — Software Engineer (4 Distinct Interactive Objects!)
  if (id === 'ltm_arch') {
    audio.keyClick();
    const res = worlds3d.cycleLtmView();
    document.querySelectorAll('[data-ltm-view]').forEach((b) => b.classList.toggle('active', Number(b.dataset.ltmView) === res.idx));
    toast(`Ultrawide Display · ${res.label}`);
    return;
  }
  if (id === 'ltm_focus') {
    audio.keyClick();
    const focused = worlds3d.toggleLtmFocus();
    const fb = $('#btn-ltm-focus');
    if (fb) { fb.classList.toggle('active', focused); fb.textContent = focused ? 'Exit Focus' : 'Focus Screen'; }
    toast(focused ? 'Ultrawide Monitor · Focused Close-Up' : 'LTM Workstation · Wide View');
    return;
  }
  if (id === 'ltm_badge') {
    audio.keyClick();
    const on = worlds3d.toggleLtmBadgeSpot();
    toast(on ? 'LTM Security Badge · Spotlight Active (Software Engineer · Oct 2026 – Present)' : 'LTM Security Badge · Spotlight Off');
    return;
  }
  if (id === 'ltm_lamp') {
    const on = worlds3d.toggleLtmLamp();
    audio.lampSwitch(on);
    toast(on ? 'LTM Brass Desk Lamp · ON' : 'LTM Brass Desk Lamp · OFF (Monitor Illuminated)');
    return;
  }

  // WORLD 03 · Sutherland — Amazon Retail Support (Non-Voice — Zero Headset — 4 Distinct Interactive Objects!)
  if (id === 'suth_chat') {
    audio.keyClick();
    const res = worlds3d.cycleSuthView();
    document.querySelectorAll('[data-suth-view]').forEach((b) => b.classList.toggle('active', Number(b.dataset.suthView) === res.idx));
    toast(`Sutherland Display · ${res.label}`);
    return;
  }
  if (id === 'suth_focus') {
    audio.keyClick();
    const focused = worlds3d.toggleSuthFocus();
    const fb = $('#btn-suth-focus');
    if (fb) { fb.classList.toggle('active', focused); fb.textContent = focused ? 'Exit Focus' : 'Focus Screen'; }
    toast(focused ? 'Non-Voice Support Monitor · Focused Close-Up' : 'Sutherland Workstation · Wide View');
    return;
  }
  if (id === 'suth_notes') {
    audio.keyClick();
    const on = worlds3d.toggleSuthNoteSpot();
    toast(on ? 'Shift Notebook · Spotlight Active (Amazon Retail Non-Voice Playbook)' : 'Shift Notebook · Spotlight Off');
    return;
  }
  if (id === 'suth_lamp') {
    const on = worlds3d.toggleSuthLamp();
    audio.lampSwitch(on);
    toast(on ? 'Sutherland Brass Lamp · ON' : 'Sutherland Brass Lamp · OFF (Monitor Illuminated)');
    return;
  }

  // WORLD 04 · Robowaves — Java Developer Intern (Luxury SOLID Notebook + 3 Interactive Java IDE Screens)
  if (id === 'robo_ide') {
    audio.keyClick();
    const res = worlds3d.cycleRoboView();
    document.querySelectorAll('[data-robo-view]').forEach((b) => b.classList.toggle('active', Number(b.dataset.roboView) === res.idx));
    toast(`Java IDE · ${res.label}`);
    return;
  }
  if (id === 'robo_focus') {
    audio.keyClick();
    const focused = worlds3d.toggleRoboFocus();
    const fb = $('#btn-robo-focus');
    if (fb) { fb.classList.toggle('active', focused); fb.textContent = focused ? 'Exit Focus' : 'Focus IDE'; }
    toast(focused ? 'MacBook Pro Java IDE · Focused Close-Up' : 'Robowaves Desk · Wide View');
    return;
  }
  if (id === 'robo_solid') {
    audio.keyClick();
    const on = worlds3d.toggleRoboNoteSpot();
    toast(on ? 'SOLID Architecture Notebook · Spotlight Active (SRP, OCP, LSP, ISP, DIP)' : 'SOLID Architecture Notebook · Spotlight Off');
    return;
  }
  if (id === 'robo_lamp') {
    const on = worlds3d.toggleRoboLamp();
    audio.lampSwitch(on);
    toast(on ? 'Robowaves Desk Lamp · ON' : 'Robowaves Desk Lamp · OFF (IDE Illuminated)');
    return;
  }

  // WORLD 05 · Panimalar Engineering College — B.E. CSE (Anna University Degree Folio)
  if (id === 'edu_folio') {
    audio.keyClick();
    const focused = worlds3d.toggleEduFocus();
    const fb = $('#btn-edu-focus');
    if (fb) { fb.classList.toggle('active', focused); fb.textContent = focused ? 'Exit Focus' : 'Focus Certificate'; }
    toast(focused ? 'Anna University B.E. Degree · Focused Close-Up (9.40 CGPA)' : 'Education Folio · Wide View');
    return;
  }
  if (id === 'edu_algo') {
    audio.keyClick();
    const on = worlds3d.toggleEduAlgoSpot();
    toast(on ? 'Algorithms Book · Spotlight Active (DSA, OS, DBMS, ML & Compiler Design)' : 'Algorithms Book · Spotlight Off');
    return;
  }
  if (id === 'edu_lamp') {
    const on = worlds3d.toggleEduLamp();
    audio.lampSwitch(on);
    toast(on ? 'Education Brass Lamp · ON' : 'Education Brass Lamp · OFF');
    return;
  }

  // WORLD 06 · JobGuard v16.0.0 — 3 DISTINCT INDIVIDUAL ACTIONS
  if (id === 'jg_fans') {
    audio.gpuSpin();
    const rpmLbl = worlds3d.cycleGpuFanMode();
    toast(`GPU Cooling · ${rpmLbl}`);
    return;
  }
  if (id === 'jg_rgb') {
    audio.keyClick();
    const rgbLbl = worlds3d.cycleGpuRgbMode();
    toast(`Chassis Lightbar · ${rgbLbl}`);
    return;
  }
  if (id === 'jg_oled') {
    audio.keyClick();
    const btns = Array.from(document.querySelectorAll('[data-jg-i]'));
    if (btns.length) {
      jgPresetIdx = (jgPresetIdx + 1) % btns.length;
      btns[jgPresetIdx].click();
      $('#jg-in')?.focus();
      toast(`SHAP/LIME Analyzer · Tested "${btns[jgPresetIdx].textContent}"`);
    }
    return;
  }

  // WORLD 07 · ExpenseTracker PRO v1.0.13 — 3 DISTINCT INDIVIDUAL ACTIONS
  if (id === 'ocr_scan') {
    audio.laserSweep();
    worlds3d.triggerOcrScanBeam();
    ocrIdx = (ocrIdx + 1) % ocrKeys.length;
    const key = ocrKeys[ocrIdx];
    document.querySelector(`[data-ocr="${key}"]`)?.click();
    toast(`Flatbed Optical Scanner · Sweeping ${key.toUpperCase()} Receipt`);
    return;
  }
  if (id === 'ocr_phone') {
    audio.keyClick();
    const awake = worlds3d.toggleOcrPhone();
    toast(awake ? 'Android FinTech APK · Dashboard Awake (1,425+ Tests)' : 'Android FinTech APK · Screen Sleep');
    return;
  }
  if (id === 'ocr_calc') {
    audio.keyClick();
    const cur = document.querySelector('[data-ocr].active')?.dataset.ocr || 'cloud';
    const taxNote = cur === 'coffee' ? 'CGST 2.5% + SGST 2.5% (5% GST)' : 'CGST 9% + SGST 9% (18% GST)';
    toast(`Multi-Tax GST Calculator · ${taxNote} Verified`);
    worlds3d.pulseCalc();
    showReceipt(cur);
    return;
  }

  // WORLD 08 · Biometric Safe & Library OS — 3 DISTINCT INDIVIDUAL ACTIONS
  if (id === 'vault_passkey') {
    const ok = worlds3d.toggleVaultPasskey();
    audio.safeClunk(ok);
    selectVaultTab('diary');
    toast(ok ? 'WebAuthn Passkey LED · Biometric Verified (Emerald)' : 'WebAuthn Passkey LED · Standby Locked (Amber)');
    return;
  }
  if (id === 'vault_wheel') {
    const open = worlds3d.toggleSafeDoor();
    audio.safeClunk(open);
    toast(open ? 'Biometric Safe Door · Physically Opened' : 'Biometric Safe Door · Sealed & Locked');
    return;
  }
  if (id === 'vault_books') {
    audio.keyClick();
    selectVaultTab('library');
    toast('Library OS v3.4.0 · Switched to Multi-Branch Catalog');
    return;
  }

  // WORLD 6 · Framed Certificates & Titanium MagSafe Phone
  if (id.startsWith('cert_')) {
    audio.keyClick();
    openLightbox(Number(id.split('_')[1]));
    return;
  }
  if (id.startsWith('slot_')) {
    audio.keyClick();
    const si = Number(id.split('_')[1]);
    const idx = worlds3d.museumWallIndices?.[si] ?? certIdx;
    openLightbox(idx);
    return;
  }
  if (id === 'museum_phone') {
    worlds3d.setMuseumPhoneAwake(true);
    copyEmail();
  }
}

const vidLbl = $('#vid-lbl');
const vidDot = $('#vid-dot');
const vidPlay = $('#vid-play');
const vidScrub = $('#vid-scrub');
const vidSpeed = $('#vid-speed');
const vidQual = $('#vid-qual');
let isScrubbing = false;

let worlds3d;
try {
  worlds3d = new MultiWorld3D({
  canvas: $('#studio-canvas'),
  pinsContainer: $('#world-pins'),
  degreeCertSrc: DEGREE_CERT_SRC,
  certSrcs: CERTIFICATES.map((c) => c.src),
  worldMedia: WORLD_MEDIA,
  onObjectAction: handleRealObjectAction,
  onQualityChange: ({ pref, tier }) => {
    if (vidQual) vidQual.textContent = pref === 'auto' ? `Auto · ${tier.toUpperCase()}` : tier.toUpperCase();
  },
  onVideoState: ({ mode, label, progress, rate, speed, playing }) => {
    if (vidLbl) vidLbl.textContent = mode === 'loop' ? `${label} · ${rate.toFixed(1)}×` : `${label} · ${Math.round(progress * 100)}%`;
    if (vidDot) vidDot.classList.toggle('live', playing);
    if (vidPlay) vidPlay.textContent = mode === 'loop' ? (playing ? 'Pause' : 'Spin') : 'Play';
    if (vidScrub && !isScrubbing) vidScrub.value = String(Math.round(progress * 100));
    if (vidSpeed) vidSpeed.textContent = `${speed.toFixed(1)}×`;
  },
});
} catch (err) {
  console.warn('WebGL unavailable, running 2D fallback mode:', err);
  const c = $('#studio-canvas');
  if (c) { c.style.background = "#090b10 url('./assets/worlds/1080p/world1_desk.webp') center/cover no-repeat"; }
  const noop = () => {};
  worlds3d = new Proxy({ activeKey: 'hero', activeTier: '1080p', qualityPref: 'auto' }, { get: (t, p) => (p in t ? t[p] : noop) });
}

vidPlay?.addEventListener('click', () => {
  audio.keyClick();
  worlds3d.toggleActiveVideoPlay();
});
vidScrub?.addEventListener('pointerdown', () => { isScrubbing = true; });
vidScrub?.addEventListener('pointerup', () => { isScrubbing = false; });
vidScrub?.addEventListener('input', (e) => {
  worlds3d.scrubActiveVideo(Number(e.target.value) / 100);
});
vidQual?.addEventListener('click', () => {
  audio.keyClick();
  const { pref, tier } = worlds3d.cycleQualityTier();
  toast(pref === 'auto' ? `Adaptive Display: Auto (${tier.toUpperCase()})` : `Display Quality: ${tier.toUpperCase()}`);
});
vidSpeed?.addEventListener('click', () => {
  audio.keyClick();
  const spd = worlds3d.cycleVideoSpeed();
  toast(`Video Playback Speed: ${spd.toFixed(1)}×`);
});

function syncLightingUI() {
  worlds3d.setLighting({ lampOn, isDay });
  const lampBtn = $('#hud-lamp');
  const dayBtn = $('#hud-day');
  if (lampBtn) {
    lampBtn.classList.toggle('active', !isDay && lampOn);
    lampBtn.textContent = lampOn ? 'Lamp: On' : 'Lamp: Off';
  }
  if (dayBtn) {
    dayBtn.classList.toggle('active', isDay);
    dayBtn.textContent = isDay ? 'Night' : 'Daylight';
  }
}

function toggleLamp() {
  if (isDay) isDay = false;
  lampOn = !lampOn;
  audio.lampSwitch(lampOn);
  syncLightingUI();
  toast(lampOn ? '3D Studio Lamp: ON' : '3D Studio Lamp: OFF');
}

function toggleDaylight() {
  isDay = !isDay;
  audio.lampSwitch(isDay);
  syncLightingUI();
  toast(isDay ? '3D Worlds: Morning Daylight' : '3D Worlds: Obsidian Night');
}

function toggleFreeOrbit() {
  freeOrbit = !freeOrbit;
  worlds3d.setFreeOrbit(freeOrbit);
  const btn = $('#hud-orbit');
  if (btn) {
    btn.classList.toggle('active', freeOrbit);
    btn.textContent = freeOrbit ? 'Exit Orbit' : '3D Orbit';
  }
  toast(freeOrbit ? 'Free 3D Orbit ON — drag to rotate & tap any glowing object pin' : 'Returned to 9-World Scroll Story');
}

let guideScrollLockUntil = 0;
function navigateToWorld(worldKey) {
  guideScrollLockUntil = performance.now() + 1800;
  if (window.innerWidth > 1024) {
    const sec = document.querySelector(`[data-world="${worldKey}"]`);
    if (sec) window.scrollTo({ top: Math.max(0, sec.getBoundingClientRect().top + window.scrollY + 8), behavior: 'smooth' });
  }
  activateWorld(worldKey, { fromGuide: true });
}

function stopGuidedNarration(silent = false) {
  tourActive = false;
  clearTimeout(tourTimer);
  clearTimeout(guideAdvanceTimer);
  audio.narrationOn = false;
  audio.stopNarration(true);
  const tBtn = $('#hud-tour');
  if (tBtn) { tBtn.classList.remove('active'); tBtn.textContent = 'Auto-Tour'; }
  if (!silent) toast('Studio Voice Guide: OFF');
}

function startGuideAtWorld(worldKey) {
  if (!audio.narrationOn) return;
  clearTimeout(guideAdvanceTimer);
  firedCues.clear();
  syncNarratorBar(worldKey, 0);
  audio.narrateWorld(worldKey, {
    immediate: true,
    onEnded: () => {
      if (!audio.narrationOn || !autoGuide) return;
      const idx = WORLD_ORDER.indexOf(worldKey);
      if (idx >= 0 && idx < WORLD_ORDER.length - 1) {
        const nextKey = WORLD_ORDER[idx + 1];
        guideAdvanceTimer = setTimeout(() => {
          if (!audio.narrationOn) return;
          navigateToWorld(nextKey);
          startGuideAtWorld(nextKey);
        }, 350);
      } else {
        stopGuidedNarration(true);
        toast('9-World Guided Portfolio Tour Complete');
      }
    },
  });
}

function toggleAutoTour() {
  if (tourActive && audio.narrationOn) {
    stopGuidedNarration();
    return;
  }
  if (freeOrbit) toggleFreeOrbit();
  autoGuide = true;
  const aBtn = $('#narr-auto');
  if (aBtn) { aBtn.classList.add('active'); aBtn.textContent = 'Auto-Guide: On'; }
  tourActive = true;
  audio.narrationOn = true;
  const btn = $('#hud-tour');
  if (btn) { btn.classList.add('active'); btn.textContent = 'Stop Tour'; }
  navigateToWorld('hero');
  startGuideAtWorld('hero');
  toast('Starting 9-World Guided Voice Tour...');
}

function toggleGuidedNarration() {
  if (audio.narrationOn) {
    stopGuidedNarration();
    return;
  }
  if (freeOrbit) toggleFreeOrbit();
  audio.narrationOn = true;
  const cur = worlds3d.activeKey || 'hero';
  startGuideAtWorld(cur);
  toast(autoGuide ? 'Studio Voice Guide: ON — explaining & auto-guiding all 9 worlds' : 'Studio Voice Guide: ON');
}

$('#hud-lamp')?.addEventListener('click', toggleLamp);
$('#hud-day')?.addEventListener('click', toggleDaylight);
$('#hud-orbit')?.addEventListener('click', () => { toggleFreeOrbit(); requestAnimationFrame(() => worlds3d._resize()); });
$('#hud-tour')?.addEventListener('click', toggleAutoTour);
$('#hud-narrate')?.addEventListener('click', toggleGuidedNarration);

$('#narr-prev')?.addEventListener('click', () => {
  const cur = (audio.narrationOn && audio._narrKey) || worlds3d.activeKey || 'hero';
  const idx = WORLD_ORDER.indexOf(cur);
  const prev = WORLD_ORDER[Math.max(0, idx - 1)];
  navigateToWorld(prev);
  if (audio.narrationOn) startGuideAtWorld(prev);
});
$('#narr-next')?.addEventListener('click', () => {
  const cur = (audio.narrationOn && audio._narrKey) || worlds3d.activeKey || 'hero';
  const idx = WORLD_ORDER.indexOf(cur);
  const next = WORLD_ORDER[Math.min(WORLD_ORDER.length - 1, idx + 1)];
  navigateToWorld(next);
  if (audio.narrationOn) startGuideAtWorld(next);
});
$('#narr-pause')?.addEventListener('click', () => {
  audio.togglePauseNarration();
});
$('#narr-auto')?.addEventListener('click', () => {
  autoGuide = !autoGuide;
  const b = $('#narr-auto');
  if (b) { b.classList.toggle('active', autoGuide); b.textContent = autoGuide ? 'Auto-Guide: On' : 'Auto-Guide: Off'; }
  toast(autoGuide ? 'Auto-Guide ON — automatically glides to next world' : 'Auto-Guide OFF — stays on current world');
});
$('#narr-close')?.addEventListener('click', () => stopGuidedNarration());
$('#hud-audio')?.addEventListener('click', () => {
  const on = audio.toggleAmbient();
  const btn = $('#hud-audio');
  if (btn) { btn.classList.toggle('active', on); btn.textContent = on ? 'Studio Audio: On' : 'Audio'; }
  toast(on ? 'Generative Lo-Fi Studio Ambience: ON' : 'Studio Ambience: OFF');
});
$('#btn-steam')?.addEventListener('click', () => {
  audio.mugClink();
  worlds3d.burstSteam();
  toast('Fresh Chennai Filter Coffee · 3D Steam Burst');
});
document.querySelectorAll('[data-copy-email]').forEach((b) => b.addEventListener('click', copyEmail));
$('#btn-mon-scroll')?.addEventListener('click', () => {
  audio.keyClick();
  worlds3d.scrollMonitor();
  toast('Integrated 3D Monitor · Scrolled Live Display');
});
document.querySelectorAll('[data-ltm-view]').forEach((btn) => btn.addEventListener('click', () => {
  audio.keyClick();
  const res = worlds3d.setLtmView(Number(btn.dataset.ltmView));
  document.querySelectorAll('[data-ltm-view]').forEach((b) => b.classList.toggle('active', Number(b.dataset.ltmView) === res.idx));
  toast(`Ultrawide Display · ${res.label}`);
}));
$('#btn-ltm-focus')?.addEventListener('click', () => {
  audio.keyClick();
  const focused = worlds3d.toggleLtmFocus();
  const fb = $('#btn-ltm-focus');
  if (fb) { fb.classList.toggle('active', focused); fb.textContent = focused ? 'Exit Focus' : 'Focus Screen'; }
  toast(focused ? 'Ultrawide Monitor · Focused Close-Up' : 'LTM Workstation · Wide View');
});
document.querySelectorAll('[data-suth-view]').forEach((btn) => btn.addEventListener('click', () => {
  audio.keyClick();
  const res = worlds3d.setSuthView(Number(btn.dataset.suthView));
  document.querySelectorAll('[data-suth-view]').forEach((b) => b.classList.toggle('active', Number(b.dataset.suthView) === res.idx));
  toast(`Sutherland Display · ${res.label}`);
}));
$('#btn-suth-focus')?.addEventListener('click', () => {
  audio.keyClick();
  const focused = worlds3d.toggleSuthFocus();
  const fb = $('#btn-suth-focus');
  if (fb) { fb.classList.toggle('active', focused); fb.textContent = focused ? 'Exit Focus' : 'Focus Screen'; }
  toast(focused ? 'Non-Voice Support Monitor · Focused Close-Up' : 'Sutherland Workstation · Wide View');
});
document.querySelectorAll('[data-robo-view]').forEach((btn) => btn.addEventListener('click', () => {
  audio.keyClick();
  const res = worlds3d.setRoboView(Number(btn.dataset.roboView));
  document.querySelectorAll('[data-robo-view]').forEach((b) => b.classList.toggle('active', Number(b.dataset.roboView) === res.idx));
  toast(`Java IDE · ${res.label}`);
}));
$('#btn-robo-focus')?.addEventListener('click', () => {
  audio.keyClick();
  const focused = worlds3d.toggleRoboFocus();
  const fb = $('#btn-robo-focus');
  if (fb) { fb.classList.toggle('active', focused); fb.textContent = focused ? 'Exit Focus' : 'Focus IDE'; }
  toast(focused ? 'MacBook Pro Java IDE · Focused Close-Up' : 'Robowaves Desk · Wide View');
});
$('#btn-museum-focus')?.addEventListener('click', () => {
  audio.keyClick();
  const focused = worlds3d.toggleMuseumFocus();
  const fb = $('#btn-museum-focus');
  if (fb) { fb.classList.toggle('active', focused); fb.textContent = focused ? 'Full Gallery' : 'Focus Gallery'; }
  toast(focused ? '3D Credential Wall & Contact Phone · Focused' : 'Museum Gallery · Full View');
});

$('#btn-vault-focus')?.addEventListener('click', () => {
  audio.keyClick();
  const focused = worlds3d.toggleVaultFocus();
  const fb = $('#btn-vault-focus');
  if (fb) { fb.classList.toggle('active', focused); fb.textContent = focused ? 'Full Desk' : 'Focus Vault'; }
  toast(focused ? 'Biometric Safe & Library OS · Focused' : 'Passkey Vault · Full View');
});

$('#btn-exp-focus')?.addEventListener('click', () => {
  audio.keyClick();
  const focused = worlds3d.toggleExpenseFocus();
  const fb = $('#btn-exp-focus');
  if (fb) { fb.classList.toggle('active', focused); fb.textContent = focused ? 'Full Desk' : 'Focus Phone'; }
  toast(focused ? 'ExpenseTracker PRO · Phone & GST LCD Focused' : 'ExpenseTracker Workbench · Full View');
});

$('#btn-jg-focus')?.addEventListener('click', () => {
  audio.keyClick();
  const focused = worlds3d.toggleJobGuardFocus();
  const fb = $('#btn-jg-focus');
  if (fb) { fb.classList.toggle('active', focused); fb.textContent = focused ? 'Full Server' : 'Focus OLED'; }
  toast(focused ? 'JobGuard OLED Telemetry · Focused' : 'JobGuard GPU Server · Full View');
});

$('#btn-edu-focus')?.addEventListener('click', () => {
  audio.keyClick();
  const focused = worlds3d.toggleEduFocus();
  const fb = $('#btn-edu-focus');
  if (fb) { fb.classList.toggle('active', focused); fb.textContent = focused ? 'Exit Focus' : 'Focus Certificate'; }
  toast(focused ? 'Anna University B.E. Degree · Focused Close-Up (9.40 CGPA)' : 'Education Folio · Wide View');
});
$('#btn-edu-lightbox')?.addEventListener('click', () => {
  audio.keyClick();
  if (lbImg && lbTitle && lbModal) {
    lbImg.src = DEGREE_CERT_SRC;
    lbImg.alt = 'Anna University — B.E. Computer Science and Engineering (Yogeshwaran M · CGPA 9.40)';
    lbTitle.textContent = 'Anna University · B.E. CSE (First Class with Distinction · 9.40 CGPA)';
    lbModal.classList.add('open');
  }
});
/* Scroll-Driven 6 Unique Photorealistic 3D Worlds Switcher + 3-Stage Hero Monitor Push-In */
const frameSecs = Array.from(document.querySelectorAll('[data-world]'));
const railDots = Array.from(document.querySelectorAll('[data-rail]'));
const heroSec = document.querySelector('[data-world="hero"]');

function activateWorld(id, opts = {}) {
  if (!opts.fromGuide && performance.now() < guideScrollLockUntil) return;
  const changed = worlds3d.activeKey !== id;
  if (changed) {
    worlds3d.setWorld(id);
    if (audio.narrationOn && !opts.fromGuide) startGuideAtWorld(id);
  }
  railDots.forEach((d) => {
    const isAct = d.dataset.rail === id;
    d.classList.toggle('active', isAct);
    if (isAct) d.setAttribute('aria-current', 'step');
    else d.removeAttribute('aria-current');
  });
  if (typeof syncMobileDeck === 'function') syncMobileDeck(id);
}

function syncScrollWorlds() {
  if (window.innerWidth <= 1024 || performance.now() < guideScrollLockUntil) return;
  const midY = window.innerHeight * 0.5;
  let active = 'hero';
  for (const sec of frameSecs) {
    const r = sec.getBoundingClientRect();
    if (r.top <= midY && r.bottom >= midY) {
      active = sec.dataset.world;
      break;
    }
  }
  activateWorld(active);
  if (active === 'hero' && heroSec) {
    const scrollable = Math.max(heroSec.offsetHeight - window.innerHeight, 1);
    const prog = Math.max(0, Math.min(1, window.scrollY / scrollable));
    worlds3d.scrollMonitor(prog);
  }
}

let _scrollRaf = 0;
function onScrollThrottled() {
  if (_scrollRaf) return;
  _scrollRaf = requestAnimationFrame(() => { _scrollRaf = 0; syncScrollWorlds(); });
}
window.addEventListener('scroll', onScrollThrottled, { passive: true });
window.addEventListener('resize', syncScrollWorlds, { passive: true });
initMotion({ worlds3d, activateWorld });
railDots.forEach((d) => d.addEventListener('click', () => {
  if (tourActive) stopGuidedNarration(true);
    if (cinemaView) toggleCinema();
  if (freeOrbit) toggleFreeOrbit();
  const id = d.dataset.rail;
  activateWorld(id);
  document.querySelector(`[data-world="${id}"]`)?.scrollIntoView({ behavior: 'smooth' });
}));

/* Frame 05 Sub-Tabs */
document.querySelectorAll('[data-vtab]').forEach((tab) => tab.addEventListener('click', () => {
  audio.keyClick();
  selectVaultTab(tab.dataset.vtab);
}));

/* Categorized 22-Certificate Museum Gallery + Dynamic 3D Wall Sync + Lightbox */
const certPreviewImg = $('#cert-preview-img');
const certPreviewMeta = $('#cert-preview-meta');
const certCats = $('#cert-cats');
const certTabs = $('#cert-tabs');
const lbModal = $('#lb-modal');
const lbImg = $('#lb-img');
const lbTitle = $('#lb-title');
let certIdx = 0;
let activeCertCat = 'all';

const CERT_CATS = [
  { id: 'all',        label: `All (${CERTIFICATES.length})` },
  { id: 'research',   label: 'Papers & Hackathons' },
  { id: 'internship', label: 'Internships' },
  { id: 'nm',         label: 'Naan Mudhalvan' },
  { id: 'cloud',      label: 'Cloud' },
  { id: 'core',       label: 'Core Tech & Web' },
];

function getFilteredIndices() {
  return CERTIFICATES.map((c, i) => ({ c, i }))
    .filter(({ c }) => activeCertCat === 'all' || c.cat === activeCertCat)
    .map(({ i }) => i);
}

function renderCertTabs() {
  if (!certTabs) return;
  const idxs = getFilteredIndices();
  certTabs.innerHTML = idxs.map((i) => {
    const c = CERTIFICATES[i];
    return `<button type="button" class="chip${i === certIdx ? ' active' : ''}" data-c-idx="${i}">${c.short || c.title}</button>`;
  }).join('');
}

function syncMuseumWall() {
  const idxs = getFilteredIndices();
  if (!idxs.length) return;
  const pos = Math.max(0, idxs.indexOf(certIdx));
  const left = idxs[(pos - 1 + idxs.length) % idxs.length];
  const center = idxs[pos];
  const right = idxs[(pos + 1) % idxs.length];
  worlds3d.setMuseumWallCerts([left, center, right], [CERTIFICATES[left]?.short, CERTIFICATES[center]?.short, CERTIFICATES[right]?.short]);
}

function selectCert(i) {
  certIdx = (i + CERTIFICATES.length) % CERTIFICATES.length;
  const c = CERTIFICATES[certIdx];
  if (certPreviewImg) { certPreviewImg.src = c.src; certPreviewImg.alt = c.title; }
  if (certPreviewMeta) certPreviewMeta.textContent = `${certIdx + 1} / ${CERTIFICATES.length} · ${c.title} · ${c.issuer}`;
  certTabs?.querySelectorAll('.chip').forEach((b) => b.classList.toggle('active', Number(b.dataset.cIdx) === certIdx));
  syncMuseumWall();
}

function openLightbox(i = certIdx) {
  selectCert(i);
  const c = CERTIFICATES[certIdx];
  lbImg.src = c.src; lbImg.alt = c.title;
  lbTitle.textContent = `${certIdx + 1} / ${CERTIFICATES.length} · ${c.title} · ${c.issuer}`;
  lbModal?.classList.add('open');
}

if (certCats) {
  certCats.innerHTML = CERT_CATS.map((cat) =>
    `<button type="button" class="chip${cat.id === 'all' ? ' active' : ''}" data-ccat="${cat.id}">${cat.label}</button>`
  ).join('');
  certCats.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ccat]');
    if (!b) return;
    audio.keyClick();
    activeCertCat = b.dataset.ccat;
    certCats.querySelectorAll('.chip').forEach((x) => x.classList.toggle('active', x === b));
    const idxs = getFilteredIndices();
    renderCertTabs();
    if (idxs.length) selectCert(idxs[0]);
  });
}

if (certTabs) {
  renderCertTabs();
  certTabs.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c-idx]');
    if (!b) return;
    audio.keyClick();
    selectCert(Number(b.dataset.cIdx));
  });
  selectCert(0);
}
$('#cert-preview-btn')?.addEventListener('click', () => openLightbox(certIdx));
$('#lb-prev')?.addEventListener('click', () => openLightbox(certIdx - 1));
$('#lb-next')?.addEventListener('click', () => openLightbox(certIdx + 1));
$('#lb-close')?.addEventListener('click', () => lbModal?.classList.remove('open'));
lbModal?.addEventListener('click', (e) => { if (e.target === lbModal) lbModal.classList.remove('open'); });

/* Wire All Live Interactive Labs With Live 3D World Reactions */
initWorkbench({
  audio,
  onToast: toast,
  onLamp: toggleLamp,
  onDaylight: toggleDaylight,
  onJobGuardRisk: (risk) => worlds3d.setJobGuardRisk(risk),
  onOCRChange: (key) => worlds3d.setOCRProfile(key),
  onVaultChange: (ok) => worlds3d.setVaultUnlocked(ok),
});


/* Cinema View (100% Unobstructed 3D Video) + Per-Card Collapse Buttons */
let cinemaView = false;
function toggleCinema() {
  cinemaView = !cinemaView;
  document.body.classList.toggle('cinema-view', cinemaView);
  const btn = $('#hud-cinema');
  if (btn) {
    btn.classList.toggle('active', cinemaView);
    btn.textContent = cinemaView ? 'Show Info' : 'Cinema';
  }
  toast(cinemaView ? 'Cinema View ON — 100% full-screen interactive 3D video' : 'Detail panels restored');
}
$('#hud-cinema')?.addEventListener('click', () => { toggleCinema(); requestAnimationFrame(() => worlds3d._resize()); });

/* Unified Studio Controls Popover (Desktop + Mobile) */
const studioBtn = $('#hud-studio-btn');
if (studioBtn) {
  studioBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = document.body.classList.toggle('studio-pop-open');
    studioBtn.setAttribute('aria-expanded', String(open));
    studioBtn.classList.toggle('active', open);
  });
  document.addEventListener('click', (e) => {
    if (document.body.classList.contains('studio-pop-open') && !e.target.closest('#studio-popover') && !e.target.closest('#hud-studio-btn')) {
      document.body.classList.remove('studio-pop-open');
      studioBtn.setAttribute('aria-expanded', 'false');
      studioBtn.classList.remove('active');
    }
  });
}
$('#hero-work-cta')?.addEventListener('click', (e) => {
  if (window.innerWidth <= 1024) {
    e.preventDefault();
    activateWorld('ltm');
  }
});


document.querySelectorAll('.frame-card').forEach((card) => {
  const heading = card.querySelector('.h1, .h2');
  const mini = document.createElement('div');
  mini.className = 'card-mini-title';
  mini.textContent = heading ? heading.textContent.trim() : 'World Details';
  card.prepend(mini);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'card-toggle';
  btn.title = 'Minimize / Expand card to see full 3D video';
  btn.setAttribute('aria-label', 'Minimize or expand details card');
  btn.textContent = '−';
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isCol = card.classList.toggle('collapsed');
    btn.textContent = isCol ? '+' : '−';
    audio.keyClick();
  });
  card.appendChild(btn);
});

/* Keyboard Shortcuts */
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    lbModal?.classList.remove('open');
    document.body.classList.remove('studio-pop-open');
    studioBtn?.setAttribute('aria-expanded', 'false');
    studioBtn?.classList.remove('active');
    if (freeOrbit) toggleFreeOrbit();
    if (tourActive) stopGuidedNarration(true);
    return;
  }
  if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
  if (e.key.toLowerCase() === 'n') toggleGuidedNarration();
  if (e.key.toLowerCase() === 'l') toggleLamp();
  if (e.key.toLowerCase() === 'd') toggleDaylight();
  if (e.key.toLowerCase() === 't') toggleAutoTour();
  if (e.key.toLowerCase() === 'c') toggleCinema();
});

/* Live Chennai IST Clock */
function tickClock() {
  let str = '20:40';
  try { str = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }); } catch {}
  worlds3d.updateClock(str);
  if ($('#ist-now')) $('#ist-now').textContent = `Chennai, India · ${str} IST`;
}
tickClock();
setInterval(tickClock, 15000);

/* Live GitHub Telemetry (runs only on live HTTPS deployment; avoids sandbox/offline console network errors) */
if (location.protocol === 'https:' && location.hostname.includes('github.io')) {
  fetch('https://api.github.com/users/Yoge-2004')
    .then((r) => (r.ok ? r.json() : null))
    .then((u) => {
      const el = $('#gh-stats-pill');
      if (u && el && Number.isFinite(u.public_repos)) {
        el.textContent = `${u.public_repos} Public Repositories · @Yoge-2004`;
      }
    })
    .catch(() => {});
}

syncLightingUI();


/* ==========================================================================
   NATIVE MOBILE & TABLET FULL-SCREEN 3D WORLD DECK + COLLAPSIBLE BOTTOM SHEET
   Zero janky page scroll · 1-finger swipe between 9 worlds · Tap/swipe drawer
   ========================================================================== */
const MOB_WORLD_META = {
  hero:       { sub: 'Software Engineer at LTM · Chennai', title: 'Yogeshwaran Muthuraman' },
  ltm:        { sub: 'Enterprise backend & microservices', title: 'LTM — Software Engineer' },
  sutherland: { sub: 'Amazon Retail Support · Non-voice', title: 'Sutherland' },
  robowaves:  { sub: 'Java backend & JUnit 5 testing', title: 'Robowaves — Java Intern' },
  education:  { sub: 'Panimalar · Anna University · 9.40 CGPA', title: 'B.E. Computer Science' },
  jobguard:   { sub: 'Explainable NLP fraud detection', title: 'JobGuard v16.0.0' },
  expense:    { sub: 'Spring Boot, FastAPI & OCR mobile app', title: 'ExpenseTracker PRO' },
  vault:      { sub: 'Passkey diary & JavaFX Library OS', title: 'Digital Diary & Library OS' },
  museum:     { sub: '22 verified technical credentials', title: 'Certificate Museum' },
};
const MOB_WORLD_ORDER = Object.keys(MOB_WORLD_META);

function setMobSheetOpen(open) {
  document.body.classList.toggle('mob-sheet-open', open);
  const btn = $('#mob-sheet-btn');
  const peek = $('#mob-deck-peek');
  if (btn) btn.textContent = open ? 'Close overview' : 'Read overview';
  if (peek) peek.setAttribute('aria-expanded', String(open));
  if (open) {
    const track = $('.story-track');
    if (track) track.scrollTop = 0;
  }
}

function syncMobileDeck(id) {
  const meta = MOB_WORLD_META[id] || MOB_WORLD_META.hero;
  const kEl = $('#mob-peek-kicker');
  const tEl = $('#mob-peek-title');
  if (kEl) kEl.textContent = meta.sub;
  if (tEl) tEl.textContent = meta.title;
  document.body.classList.toggle('mob-hero-active', id === 'hero');
  frameSecs.forEach((sec) => sec.classList.toggle('mob-active', sec.dataset.world === id));
  document.querySelectorAll('[data-mob-world]').forEach((b) => {
    const on = b.dataset.mobWorld === id;
    b.classList.toggle('active', on);
    if (on && window.innerWidth <= 1024) {
      b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });
}

// Initial sync for mobile deck
syncMobileDeck('hero');

// Expand / collapse bottom sheet
$('#mob-deck-peek')?.addEventListener('click', (e) => {
  if (e.target.closest('#mob-sheet-btn')) return;
  setMobSheetOpen(!document.body.classList.contains('mob-sheet-open'));
  audio.keyClick();
});
$('#mob-sheet-btn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  setMobSheetOpen(!document.body.classList.contains('mob-sheet-open'));
  audio.keyClick();
});
$('#mob-sheet-backdrop')?.addEventListener('click', () => setMobSheetOpen(false));

// World pill switcher + Prev/Next arrows
document.querySelectorAll('[data-mob-world]').forEach((b) => {
  b.addEventListener('click', () => {
    if (tourActive) stopGuidedNarration(true);
    audio.keyClick();
    activateWorld(b.dataset.mobWorld);
    if (document.body.classList.contains('mob-sheet-open')) {
      const track = $('.story-track');
      if (track) track.scrollTop = 0;
    }
  });
});

function stepMobWorld(delta) {
  const cur = MOB_WORLD_ORDER.indexOf(worlds3d.activeKey || 'hero');
  const next = (cur + delta + MOB_WORLD_ORDER.length) % MOB_WORLD_ORDER.length;
  if (tourActive) stopGuidedNarration(true);
  audio.keyClick();
  activateWorld(MOB_WORLD_ORDER[next]);
}
$('#mob-prev')?.addEventListener('click', () => stepMobWorld(-1));
$('#mob-next')?.addEventListener('click', () => stepMobWorld(1));

// Make "Enter World 02 ↓" work cleanly in mobile deck mode too
document.querySelector('a[href="#world-ltm"]')?.addEventListener('click', (e) => {
  if (window.innerWidth <= 1024) {
    e.preventDefault();
    setMobSheetOpen(false);
    activateWorld('ltm');
  }
});

// 1-Finger Touch Swipe on Full-Screen 3D Canvas (Left/Right = Switch Worlds, Up = Open Details Sheet)
(() => {
  const cvs = $('#studio-canvas');
  if (!cvs) return;
  let sx = 0, sy = 0, st = 0;
  cvs.addEventListener('touchstart', (e) => {
    if (window.innerWidth > 1024 || freeOrbit || worlds3d.gltfStage?.drag?.active || e.touches.length !== 1) return;
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
    st = Date.now();
  }, { passive: true });
  cvs.addEventListener('touchend', (e) => {
    if (window.innerWidth > 1024 || freeOrbit || worlds3d.gltfStage?.drag?.active || !st || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    const dt = Date.now() - st;
    st = 0;
    if (dt > 700) return;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      stepMobWorld(dx < 0 ? 1 : -1);
    } else if (dy < -56 && Math.abs(dy) > Math.abs(dx) * 1.3) {
      setMobSheetOpen(true);
    }
  }, { passive: true });

  // Swipe up/down on bottom peek bar
  const deck = $('#mob-deck-peek');
  if (deck) {
    let py = 0;
    deck.addEventListener('touchstart', (e) => { if (e.touches.length === 1) py = e.touches[0].clientY; }, { passive: true });
    deck.addEventListener('touchend', (e) => {
      if (e.changedTouches.length !== 1) return;
      const dy = e.changedTouches[0].clientY - py;
      if (dy < -32) setMobSheetOpen(true);
      else if (dy > 32) setMobSheetOpen(false);
    }, { passive: true });
  }
})();

// Accessible, DOM-safe GST receipt preview (auto-clears timer, supports Escape, never overlaps mobile deck/narrator)
let _receiptTimer = null;
let _receiptKeyHandler = null;
function closeReceipt() {
  clearTimeout(_receiptTimer);
  _receiptTimer = null;
  if (_receiptKeyHandler) {
    document.removeEventListener('keydown', _receiptKeyHandler);
    _receiptKeyHandler = null;
  }
  document.getElementById('gst-card')?.remove();
}
function showReceipt(key) {
  const r = OCR_SAMPLES[key];
  if (!r) return;
  closeReceipt();
  const card = document.createElement('aside');
  card.id = 'gst-card';
  card.className = 'gst-receipt-card';
  card.setAttribute('role', 'status');
  card.setAttribute('aria-live', 'polite');
  card.setAttribute('aria-label', `${r.merchant} GST receipt breakdown`);

  const hdr = document.createElement('div');
  hdr.className = 'gst-rcpt-head';
  const titleWrap = document.createElement('div');
  const titleEl = document.createElement('strong');
  titleEl.textContent = r.merchant;
  const dateEl = document.createElement('div');
  dateEl.className = 'gst-rcpt-date';
  dateEl.textContent = r.date;
  titleWrap.append(titleEl, dateEl);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'gst-rcpt-close';
  closeBtn.setAttribute('aria-label', 'Close receipt');
  closeBtn.textContent = 'Close';
  closeBtn.addEventListener('click', closeReceipt);
  hdr.append(titleWrap, closeBtn);
  card.appendChild(hdr);

  card.appendChild(document.createElement('hr'));

  const list = document.createElement('div');
  list.className = 'gst-rcpt-rows';
  for (const [label, amt] of r.items) {
    const row = document.createElement('div');
    row.className = 'gst-rcpt-row';
    const s1 = document.createElement('span');
    s1.textContent = label;
    const s2 = document.createElement('span');
    s2.textContent = amt;
    row.append(s1, s2);
    list.appendChild(row);
  }
  card.appendChild(list);

  card.appendChild(document.createElement('hr'));

  const tot = document.createElement('div');
  tot.className = 'gst-rcpt-row gst-rcpt-total';
  const tl = document.createElement('strong');
  tl.textContent = 'Total';
  const ta = document.createElement('strong');
  ta.textContent = r.total;
  tot.append(tl, ta);
  card.appendChild(tot);

  document.body.appendChild(card);
  _receiptKeyHandler = (e) => { if (e.key === 'Escape') closeReceipt(); };
  document.addEventListener('keydown', _receiptKeyHandler);
  _receiptTimer = setTimeout(closeReceipt, 8000);
}
