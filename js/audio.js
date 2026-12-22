/* ==========================================================================
   audio.js — Persistent-Element Studio Voice Narration + Tactile SFX + Ambience
   ========================================================================== */

export class StudioAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.ambientOn = false;
    this._ambGain = null;
    this._ambNodes = [];

    // Studio Voice Narration state — ONE persistent Audio element stays unlocked
    // across all 9 worlds after the user's initial click on "Narrate"
    this.narrationOn = false;
    this.narrationTracks = {};
    this.narrationScripts = {};
    this._blobUrls = new Map();
    this._narrEl = null;
    this._narrKey = null;
    this._narrSeq = 0;
    this._narrTimer = null;
    this._narrPlaying = false;
    this._narrPaused = false;
    this._onEndedCb = null;
    this._fallbackTimer = null;
    this._fallbackStart = 0;
    this._fallbackDur = 14000;
    this._utterance = null;
    this.onNarrationState = null;
    this.onNarrationProgress = null;

    if (typeof window !== 'undefined') {
      window.__PORTFOLIO_AUDIO__ = this;
    }
  }

  _ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  _ensureNarrEl() {
    if (this._narrEl) return this._narrEl;
    const el = new Audio();
    el.preload = 'auto';
    el.volume = 0.96;
    el.playsInline = true;

    el.addEventListener('playing', () => {
      if (this.narrationOn && this._narrKey) {
        this._narrPaused = false;
        this._emitNarration(true, this._narrKey);
      }
    });
    el.addEventListener('timeupdate', () => {
      if (this.narrationOn && this._narrKey) {
        this._emitProgress(this._narrKey, el.currentTime, el.duration);
      }
    });
    el.addEventListener('ended', () => {
      if (!this.narrationOn) return;
      const finishedKey = this._narrKey;
      const cb = this._onEndedCb;
      this._onEndedCb = null;
      this._emitProgress(finishedKey, el.duration || 20, el.duration || 20);
      this._emitNarration(false, finishedKey);
      if (typeof cb === 'function') cb(finishedKey);
    });
    el.addEventListener('error', () => {
      if (!this.narrationOn || !this._narrKey) return;
      const key = this._narrKey;
      const cb = this._onEndedCb;
      this._startFallbackGuide(key, cb);
    });

    this._narrEl = el;
    return el;
  }

  setNarrationTracks(tracks, scripts = {}) {
    this.narrationTracks = tracks || {};
    this.narrationScripts = scripts || {};
  }

  _resolveAudioSrc(src) {
    if (!src || !src.startsWith('data:audio/')) return src;
    if (this._blobUrls.has(src)) return this._blobUrls.get(src);
    try {
      const [meta, b64] = src.split(',');
      const mime = (meta.match(/data:([^;]+)/) || [])[1] || 'audio/mpeg';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
      this._blobUrls.set(src, url);
      return url;
    } catch {
      return src;
    }
  }

  _duckAmbient(duck) {
    if (!this._ambGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    this._ambGain.gain.cancelScheduledValues(now);
    this._ambGain.gain.setTargetAtTime(duck ? 0.011 : 0.038, now, 0.22);
  }

  _emitNarration(playing, key = this._narrKey) {
    this._narrPlaying = playing;
    this._duckAmbient(playing);
    if (typeof this.onNarrationState === 'function') {
      this.onNarrationState({ enabled: this.narrationOn, playing, paused: this._narrPaused, key });
    }
  }

  _emitProgress(key, currentTime, duration) {
    if (typeof this.onNarrationProgress === 'function') {
      const dur = duration && isFinite(duration) && duration > 0 ? duration : 20;
      const ratio = Math.max(0, Math.min(1, (currentTime || 0) / dur));
      this.onNarrationProgress({ key, currentTime: currentTime || 0, duration: dur, ratio });
    }
  }

  toggleNarration(activeWorldKey, opts = {}) {
    this.narrationOn = !this.narrationOn;
    if (this.narrationOn) {
      this._narrPaused = false;
      this.narrateWorld(activeWorldKey || 'hero', { immediate: true, ...opts });
    } else {
      this.stopNarration();
    }
    this._emitNarration(this._narrPlaying, activeWorldKey || this._narrKey);
    return this.narrationOn;
  }

  togglePauseNarration() {
    if (!this.narrationOn) return false;
    if (this._narrEl && !this._fallbackTimer) {
      if (this._narrEl.paused) {
        this._narrPaused = false;
        this._narrEl.play().catch(() => {});
        this._emitNarration(true, this._narrKey);
      } else {
        this._narrPaused = true;
        this._narrEl.pause();
        this._emitNarration(false, this._narrKey);
      }
      return this._narrPaused;
    }
    if (this._utterance && typeof speechSynthesis !== 'undefined') {
      if (this._narrPaused) {
        this._narrPaused = false;
        try { speechSynthesis.resume(); } catch {}
        this._emitNarration(true, this._narrKey);
      } else {
        this._narrPaused = true;
        try { speechSynthesis.pause(); } catch {}
        this._emitNarration(false, this._narrKey);
      }
    }
    return this._narrPaused;
  }

  _startFallbackGuide(key, onEnded) {
    if (!this.narrationOn || this._narrKey !== key) return;
    clearInterval(this._fallbackTimer);
    const guide = this.narrationScripts[key];
    const text = guide && Array.isArray(guide.lines) ? guide.lines.join(' ') : '';
    const estMs = Math.max(9000, Math.min(22000, text.length * 55));
    this._fallbackDur = estMs;
    this._fallbackStart = performance.now();
    this._emitNarration(true, key);

    let finished = false;
    const finish = () => {
      if (finished || this._narrKey !== key) return;
      finished = true;
      clearInterval(this._fallbackTimer);
      this._fallbackTimer = null;
      this._utterance = null;
      this._emitProgress(key, estMs / 1000, estMs / 1000);
      this._emitNarration(false, key);
      if (this.narrationOn && typeof onEnded === 'function') onEnded(key);
    };

    if (text && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = 1.02;
        u.onend = finish;
        u.onerror = () => {};
        this._utterance = u;
        window.speechSynthesis.speak(u);
      } catch {}
    }

    this._fallbackTimer = setInterval(() => {
      if (!this.narrationOn || this._narrKey !== key) {
        clearInterval(this._fallbackTimer);
        return;
      }
      if (this._narrPaused) {
        this._fallbackStart += 120;
        return;
      }
      const elapsed = performance.now() - this._fallbackStart;
      this._emitProgress(key, elapsed / 1000, estMs / 1000);
      if (elapsed >= estMs && !this._utterance) finish();
    }, 120);
  }

  narrateWorld(key, { immediate = false, onEnded = null } = {}) {
    if (!this.narrationOn) return;
    const rawSrc = this.narrationTracks[key];
    if (!rawSrc && !this.narrationScripts[key]) return;
    if (this._narrKey === key && this._narrEl && !this._narrEl.paused && !immediate) return;

    clearTimeout(this._narrTimer);
    const seq = ++this._narrSeq;

    const launch = () => {
      if (!this.narrationOn || seq !== this._narrSeq) return;
      this.stopNarration(false);
      this._narrKey = key;
      this._narrPaused = false;
      this._onEndedCb = onEnded;
      this._emitProgress(key, 0, 20);

      if (!rawSrc) {
        this._startFallbackGuide(key, onEnded);
        return;
      }

      const el = this._ensureNarrEl();
      const src = this._resolveAudioSrc(rawSrc);
      el.src = src;
      el.currentTime = 0;
      el.load();

      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (seq === this._narrSeq && this.narrationOn && this._narrKey === key) {
            this._startFallbackGuide(key, onEnded);
          }
        });
      }
    };

    if (immediate) launch();
    else this._narrTimer = setTimeout(launch, 180);
  }

  stopNarration(emit = true) {
    clearTimeout(this._narrTimer);
    clearInterval(this._fallbackTimer);
    this._fallbackTimer = null;
    this._onEndedCb = null;
    this._narrPaused = false;
    if (this._utterance && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch {}
      this._utterance = null;
    }
    if (this._narrEl) {
      try {
        this._narrEl.pause();
        this._narrEl.currentTime = 0;
      } catch {}
      // Keep this._narrEl instance alive so browser autoplay unlock persists across all 9 worlds!
    }
    if (emit) this._emitNarration(false, this._narrKey);
  }

  tone(freq, dur = 0.05, type = 'triangle', gain = 0.04, endFreq = null) {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  lampSwitch(on) { this.tone(on ? 540 : 300, 0.055, 'triangle', 0.055); }
  keyClick() { this.tone(320 + Math.random() * 140, 0.025, 'square', 0.018); }
  mugClink() { this.tone(1120, 0.09, 'sine', 0.032, 980); }
  laserSweep() { this.tone(340, 0.28, 'sine', 0.035, 1180); }
  gpuSpin() { this.tone(160, 0.24, 'sawtooth', 0.022, 420); }
  safeClunk(unlocked) {
    this.tone(unlocked ? 140 : 190, 0.12, 'triangle', 0.06, 70);
    setTimeout(() => this.tone(unlocked ? 680 : 280, 0.14, 'sine', 0.038), 90);
  }
  worldChime() { this.tone(440, 0.16, 'sine', 0.018, 554); }

  toggleAmbient() {
    const ctx = this._ensure();
    if (!ctx) return false;
    this.ambientOn = !this.ambientOn;
    if (this.ambientOn) {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(this._narrPlaying ? 0.011 : 0.038, ctx.currentTime + 1.0);
      master.connect(ctx.destination);
      this._ambGain = master;

      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < data.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2) * 0.35;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      noise.connect(filter).connect(master);
      noise.start();

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine'; osc1.frequency.value = 110;
      osc2.type = 'sine'; osc2.frequency.value = 164.81;
      const padG = ctx.createGain();
      padG.gain.value = 0.18;
      osc1.connect(padG); osc2.connect(padG); padG.connect(master);
      osc1.start(); osc2.start();
      this._ambNodes = [noise, osc1, osc2];
    } else if (this._ambGain) {
      const g = this._ambGain;
      const nodes = this._ambNodes;
      g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
      setTimeout(() => nodes.forEach((n) => { try { n.stop(); } catch {} }), 500);
      this._ambGain = null;
      this._ambNodes = [];
    }
    return this.ambientOn;
  }
}
