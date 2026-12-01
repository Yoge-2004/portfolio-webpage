/* ==========================================================================
   main.js — Composition Root (SOLID Dependency Injection Wiring)
   ========================================================================== */

import { AudioService } from './audio.js';
import { SensorService } from './sensors.js';
import { CursorController } from './cursor.js';
import { StudioScene } from './scene.js';
import { NarratorService } from './narrator.js';
import { StudioUI } from './ui.js';

const $ = (s) => document.querySelector(s);

const audio = new AudioService();

let ui = null;
let scene = null;
let narrator = null;

const sensors = new SensorService({
  audio,
  onToast: (msg) => ui && ui.showToast(msg),
  onBattery: () => scene && scene.refreshPhoneBattery(),
  onShake: () => {
    if (scene) {
      scene.pulseHologram();
      scene.state.steamBurst = 1.0;
    }
    if (ui) ui.showToast('Motion shake detected · 3D Pulse fired');
  },
});

const cursor = new CursorController({
  dotEl: $('#cursor-dot'),
  ringEl: $('#cursor-ring'),
  labelEl: $('#cursor-lbl'),
  canvasEl: $('#studio-canvas'),
  audio,
});

narrator = new NarratorService({
  onFocus: (target) => ui && ui.setFocus(target, { scroll: true }),
  onSceneAction: (act) => {
    if (act === 'pulseHolo' && scene) scene.pulseHologram(0xfb7185, 2.0);
  },
  onToast: (msg) => ui && ui.showToast(msg),
  els: {
    tourBtn: $('#tour-btn'),
    chapter: $('#narr-chapter'),
    subtitle: $('#narr-subtitle'),
    progress: $('#narr-progress'),
    muteBtn: $('#narr-mute'),
    nextBtn: $('#narr-next'),
    stopBtn: $('#narr-stop'),
  },
});

scene = new StudioScene({
  canvas: $('#studio-canvas'),
  pinEls: {
    monitor: $('#pin-monitor'),
    hologram: $('#pin-hologram'),
    server: $('#pin-server'),
    plaque: $('#pin-plaque'),
    contact: $('#pin-contact'),
  },
  sensors,
  cursor,
  audio,
  callbacks: {
    onFocus: (t) => ui && ui.setFocus(t, { scroll: true }),
    onSelectSystem: (idx) => ui && ui.selectSystem(idx),
    onScreenMode: (m) => ui && ui.setScreenMode(m),
    onToggleLamp: () => ui && ui.toggleLamp(),
    onRunCmd: (c) => ui && ui.runTerminalCmd(c),
    onToast: (m) => ui && ui.showToast(m),
    onUserInteract: () => narrator.stop(),
  },
});

ui = new StudioUI({ scene, audio, sensors, narrator });
