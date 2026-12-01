/* ==========================================================================
   ui.js — DOM View Controller (6-Frame Scroll Sync, Theme, AI Lab, Systems, LB)
   ========================================================================== */

import { SYSTEMS, AI_PRESETS, AI_RULES } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const FRAME_ORDER = ['studio', 'monitor', 'education', 'hologram', 'xai', 'server', 'backend', 'security', 'plaque', 'contact'];

export class StudioUI {
  constructor({ scene, audio, sensors, narrator }) {
    this.scene = scene;
    this.audio = audio;
    this.sensors = sensors;
    this.narrator = narrator;
    this.root = document.documentElement;
    this.toastTimer = 0;
    this.lbIdx = 0;
    this._renderSystem = null;

    this._initTheme();
    this._initClock();
    this._initControls();
    this._initFrameObserver();
    this._initAILab();
    this._initSystems();
    this._initLightbox();
    this._initKeyboard();
  }

  showToast(msg) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  setFocus(target, { scroll = true, silent = false } = {}) {
    if (!FRAME_ORDER.includes(target)) target = 'studio';
    const prev = this.scene.state.activeFocus;
    this.scene.state.activeFocus = target;

    const isFocused = target !== 'studio';
    document.body.classList.toggle('focused', isFocused);

    $$('.story-frame').forEach((sec) => sec.classList.toggle('is-active', sec.dataset.frame === target));
    $$('.dock-item[data-focus]').forEach((d) => d.classList.toggle('active', d.dataset.focus === target));
    $$('.rail-dot[data-focus]').forEach((r) => r.classList.toggle('active', r.dataset.focus === target));

    const idx = FRAME_ORDER.indexOf(target);
    const cnt = $('#rail-count');
    if (cnt) cnt.textContent = `${String(idx + 1).padStart(2, '0')}/10`;

    if (scroll) {
      const targetSec = $(`#frame-${target}`);
      if (targetSec) targetSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (!silent && prev !== target) {
      this.audio.tone(isFocused ? 520 : 380, 0.08, 'sine', 0.04);
    }
  }

  selectSystem(idx) {
    if (this._renderSystem) this._renderSystem(idx);
    $$('[data-sys]').forEach((x) => {
      const active = parseInt(x.dataset.sys, 10) === idx;
      x.classList.toggle('active', active);
      x.setAttribute('aria-selected', String(active));
    });
    this.audio.tone(460 + idx * 45, 0.06, 'triangle', 0.04);
  }

  setScreenMode(mode) {
    this.scene.state.screenMode = mode;
    $$('[data-screen]').forEach((b) => b.classList.toggle('active', b.dataset.screen === mode));
    const tq = $('#term-quick');
    if (tq) tq.classList.toggle('show', mode === 'terminal');
    this.audio.tone(620, 0.06, 'triangle', 0.04);
  }

  toggleLamp() {
    const st = this.scene.state;
    st.lampOn = !st.lampOn;
    const btn = $('#lamp-btn'), lbl = $('#lamp-lbl');
    if (btn) btn.setAttribute('aria-pressed', String(st.lampOn));
    if (lbl) lbl.textContent = st.lampOn ? 'Lamp' : 'Off';
    this.audio.tone(st.lampOn ? 580 : 320, 0.06, 'square', 0.04);
  }

  runTerminalCmd(cmd) {
    const c = cmd.trim().toLowerCase();
    const h = this.scene.state.termHistory;
    h.push(`> yoge@ltm-studio:~$ ${cmd}`);
    if (c === 'help') h.push('  Commands: help, cgpa, projects, career, clear');
    else if (c === 'cgpa') h.push('  B.E. CSE · Panimalar Engineering College · CGPA 9.40 / 10');
    else if (c === 'career') h.push('  LTM (Oct 2026-Present) | Sutherland (May-Oct 2026) | Robowaves');
    else if (c === 'projects') h.push('  Scam AI (+SHAP/LIME), Digital Diary, Budget Engine, Library OS');
    else if (c === 'clear') h.length = 0;
    else if (c) h.push(`  Executed "${c}" — try "help"`);
  }

  _initFrameObserver() {
    const sections = $$('.story-frame');
    if (!sections.length || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      let best = null;
      for (const e of entries) {
        if (e.isIntersecting && (!best || e.intersectionRatio > best.intersectionRatio)) best = e;
      }
      if (best && best.target.dataset.frame) {
        this.setFocus(best.target.dataset.frame, { scroll: false, silent: true });
      }
    }, { threshold: [0.35, 0.6] });
    sections.forEach((sec) => io.observe(sec));
  }

  _makeFaviconUri(light) {
    const bg = light ? '%23eae6df' : '%230b0c10';
    const st = light ? '%23d97706' : '%23f59e0b';
    const tx = light ? '%23141413' : '%23f5f3ef';
    return `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect x='3' y='3' width='58' height='58' rx='16' fill='${bg}' stroke='${st}' stroke-width='3'/><text x='30' y='42' text-anchor='middle' font-family='Georgia,serif' font-style='italic' font-weight='700' font-size='28' fill='${tx}'>YM</text><circle cx='50' cy='16' r='4' fill='${st}'/></svg>`;
  }

  _initTheme() {
    const btn = $('#theme-btn'), lbl = $('#theme-lbl');
    const sync = () => {
      const light = this.scene.state.isLight;
      const col = light ? '#EAE6DF' : '#0B0C10';
      this.root.dataset.theme = light ? 'light' : 'dark';
      if (btn) btn.setAttribute('aria-pressed', String(light));
      if (lbl) lbl.textContent = light ? 'Night' : 'Day';
      const mt = $('#meta-theme'), tl = $('#meta-tile'), ma = $('#meta-apple-bar'), fav = $('#dynamic-favicon');
      if (mt) mt.setAttribute('content', col);
      if (tl) tl.setAttribute('content', col);
      if (ma) ma.setAttribute('content', light ? 'default' : 'black-translucent');
      if (fav) fav.setAttribute('href', this._makeFaviconUri(light));
    };
    if (btn) {
      btn.addEventListener('click', () => {
        this.scene.state.isLight = !this.scene.state.isLight;
        try { localStorage.setItem('ym-studio-theme', this.scene.state.isLight ? 'light' : 'dark'); } catch (e) { /* ignore */ }
        sync();
        this.audio.tone(440, 0.08, 'sine', 0.05);
      });
    }
    sync();
  }

  _initClock() {
    const el = $('#studio-clock');
    const tick = () => {
      if (!el) return;
      try { el.textContent = 'IST ' + new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }); }
      catch (e) { el.textContent = 'IST'; }
    };
    tick();
    setInterval(tick, 30000);
  }

  _initControls() {
    $$('[data-focus]').forEach((el) => el.addEventListener('click', () => {
      this.narrator.stop();
      this.setFocus(el.dataset.focus, { scroll: true });
    }));
    const reset = $('#reset-view');
    if (reset) reset.addEventListener('click', () => { this.narrator.stop(); this.setFocus('studio', { scroll: true }); });

    const lampBtn = $('#lamp-btn');
    if (lampBtn) lampBtn.addEventListener('click', () => this.toggleLamp());

    const orbitBtn = $('#orbit-btn'), orbitLbl = $('#orbit-lbl');
    if (orbitBtn) {
      orbitBtn.addEventListener('click', () => {
        this.scene.state.autoOrbit = !this.scene.state.autoOrbit;
        orbitBtn.setAttribute('aria-pressed', String(this.scene.state.autoOrbit));
        if (orbitLbl) orbitLbl.textContent = this.scene.state.autoOrbit ? 'Orbit On' : 'Auto-Orbit';
        this.audio.tone(500, 0.07, 'sine', 0.04);
      });
    }

    const soundBtn = $('#sound-btn'), soundLbl = $('#sound-lbl');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        const on = this.audio.toggle();
        soundBtn.setAttribute('aria-pressed', String(on));
        if (soundLbl) soundLbl.textContent = on ? 'SFX On' : 'SFX Off';
      });
    }

    const sensorBtn = $('#sensor-btn'), sensorLbl = $('#sensor-lbl');
    if (sensorBtn) {
      sensorBtn.addEventListener('click', () => {
        this.sensors.toggle((on) => {
          sensorBtn.setAttribute('aria-pressed', String(on));
          if (sensorLbl) sensorLbl.textContent = on ? 'Sensors On' : 'Sensors';
        });
      });
    }

    const tourBtn = $('#tour-btn');
    if (tourBtn) tourBtn.addEventListener('click', () => this.narrator.toggle());

    $$('[data-screen]').forEach((b) => b.addEventListener('click', () => this.setScreenMode(b.dataset.screen)));
    $$('[data-term]').forEach((b) => b.addEventListener('click', () => {
      this.scene.pressRandomKeycap();
      this.runTerminalCmd(b.dataset.term);
    }));

    const copyBtn = $('#copy-email');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const email = 'yogeshwaranmuthuraman56@gmail.com';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(() => this.showToast('Email copied to clipboard')).catch(() => this._fallbackCopy(email));
        } else this._fallbackCopy(email);
      });
    }
  }

  _fallbackCopy(t) {
    const ta = document.createElement('textarea');
    ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); this.showToast('Email copied to clipboard'); } catch (e) { /* ignore */ }
    ta.remove();
  }

  _initAILab() {
    const input = $('#ai-input'), out = $('#ai-out'), verdict = $('#ai-verdict');
    const vB = $('#v-bert'), bB = $('#b-bert'), vI = $('#v-iso'), bI = $('#b-iso');

    const run = (withPulse = true) => {
      if (!input || !out) return;
      const raw = input.value.trim();
      if (!raw) { out.textContent = 'Enter a job posting to inspect.'; return; }
      let score = 4.0, hits = 0, html = esc(raw);
      AI_RULES.forEach((r) => {
        const m = raw.match(r.re);
        if (m) { hits += m.length; score += r.w * Math.min(m.length, 2); html = html.replace(r.re, (t) => `<mark>${t}</mark>`); }
      });
      const bert = clamp(score, 3.2, 99.4);
      const iso = clamp((bert / 100) * 0.96 + (hits > 0 ? 0.03 : 0.01), 0.04, 0.982);
      const col = bert >= 70 ? 'var(--danger)' : bert >= 35 ? 'var(--accent)' : 'var(--safe)';

      const hex = bert >= 70 ? 0xfb7185 : bert >= 35 ? 0xf59e0b : 0x34d399;
      const spd = bert >= 70 ? 2.2 : bert >= 35 ? 1.3 : 0.75;
      if (withPulse) {
        this.scene.pulseHologram(hex, spd);
        this.audio.tone(bert >= 70 ? 280 : 620, 0.14, 'sine', 0.05);
      } else {
        this.scene.state.holoColorHex = hex;
        this.scene.state.holoSpeed = spd;
      }

      out.innerHTML = html;
      if (vB) vB.textContent = bert.toFixed(1) + '%';
      if (bB) { bB.style.width = bert.toFixed(1) + '%'; bB.style.background = col; }
      if (vI) vI.textContent = iso.toFixed(3);
      if (bI) { bI.style.width = (iso * 100).toFixed(1) + '%'; bI.style.background = col; }
      if (verdict) {
        verdict.className = 'risk-pill mono ' + (bert >= 70 ? 'is-high' : bert >= 35 ? 'is-med' : 'is-low');
        verdict.textContent = bert >= 70 ? 'HIGH RISK · SCAM' : bert >= 35 ? 'MODERATE · REVIEW' : 'LOW RISK · VERIFIED';
      }
    };

    $$('[data-preset]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-preset]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      if (input && AI_PRESETS[b.dataset.preset]) { input.value = AI_PRESETS[b.dataset.preset]; run(true); }
    }));
    const runBtn = $('#ai-run');
    if (runBtn) runBtn.addEventListener('click', () => run(true));
    run(false);
  }

  _initSystems() {
    const detail = $('#sys-detail');
    const render = (i) => {
      this.scene.state.activeSystemIdx = i;
      if (!detail) return;
      const s = SYSTEMS[i];
      detail.innerHTML = `
        <div><h3>${s.title}</h3><p class="sys-cap">${s.cap}</p></div>
        <p class="pane-desc">${s.desc}</p>
        <div class="sys-kpis">${s.kpis.map(([v, l]) => `<div><strong>${v}</strong><span class="mono">${l}</span></div>`).join('')}</div>
        <div class="sys-tags">${s.tags.map((t) => `<span>${t}</span>`).join('')}</div>
        <div><a class="btn-main" href="${s.repo}" target="_blank" rel="noopener noreferrer">Open Repository ↗</a></div>
      `;
    };
    this._renderSystem = render;
    $$('[data-sys]').forEach((b) => b.addEventListener('click', () => {
      this.selectSystem(parseInt(b.dataset.sys, 10));
    }));
    render(0);
  }

  _initLightbox() {
    const btns = $$('[data-cert]');
    const lb = $('#lightbox'), img = $('#lb-img'), title = $('#lb-title');
    const open = (i) => {
      if (!lb || !img || !btns.length) return;
      this.lbIdx = (i + btns.length) % btns.length;
      const srcImg = btns[this.lbIdx].querySelector('img');
      img.src = srcImg.src; img.alt = srcImg.alt;
      if (title) title.textContent = srcImg.alt;
      lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    };
    const close = () => { if (lb) { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); } };
    this._openLB = open;
    this._closeLB = close;
    btns.forEach((b, i) => b.addEventListener('click', () => open(i)));
    const prev = $('#lb-prev'), next = $('#lb-next'), cl = $('#lb-close');
    if (prev) prev.addEventListener('click', () => open(this.lbIdx - 1));
    if (next) next.addEventListener('click', () => open(this.lbIdx + 1));
    if (cl) cl.addEventListener('click', close);
    if (lb) lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  }

  _initKeyboard() {
    const lb = $('#lightbox');
    addEventListener('keydown', (e) => {
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
      if (e.key === 'Escape') {
        if (lb && lb.classList.contains('open')) this._closeLB();
        else { this.narrator.stop(); this.setFocus('studio', { scroll: true }); }
        return;
      }
      if (lb && lb.classList.contains('open')) {
        if (e.key === 'ArrowRight') this._openLB(this.lbIdx + 1);
        if (e.key === 'ArrowLeft') this._openLB(this.lbIdx - 1);
        return;
      }
      const st = this.scene.state;
      if (st.screenMode === 'terminal') {
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          this.scene.pressRandomKeycap();
          st.typedBuffer = (st.typedBuffer + e.key).slice(-32);
        } else if (e.key === 'Backspace') {
          this.scene.pressRandomKeycap();
          st.typedBuffer = st.typedBuffer.slice(0, -1);
        } else if (e.key === 'Enter') {
          this.scene.pressRandomKeycap();
          this.runTerminalCmd(st.typedBuffer);
          st.typedBuffer = '';
        }
        return;
      }
      const quick = { '0': 'studio', '1': 'monitor', '2': 'education', '3': 'hologram', '4': 'xai', '5': 'server', '6': 'backend', '7': 'security', '8': 'plaque', '9': 'contact' };
      if (quick[e.key]) { this.narrator.stop(); this.setFocus(quick[e.key], { scroll: true }); return; }
      if (e.key === 'PageDown' || e.key === 'ArrowDown') {
        const cur = FRAME_ORDER.indexOf(st.activeFocus);
        if (cur >= 0 && cur < FRAME_ORDER.length - 1) {
          e.preventDefault();
          this.narrator.stop();
          this.setFocus(FRAME_ORDER[cur + 1], { scroll: true });
        }
        return;
      }
      if (e.key === 'PageUp' || e.key === 'ArrowUp') {
        const cur = FRAME_ORDER.indexOf(st.activeFocus);
        if (cur > 0) {
          e.preventDefault();
          this.narrator.stop();
          this.setFocus(FRAME_ORDER[cur - 1], { scroll: true });
        }
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) this.scene.pressRandomKeycap();
    });
  }
}
