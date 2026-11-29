/* ==========================================================================
   narrator.js — Video-Style Voice Narration + Synchronized Subtitles + 3D Tour
   Uses native Web Speech API (speechSynthesis) with graceful timed subtitle
   fallback so every browser/device experiences the guided 3D film tour.
   ========================================================================== */

import { NARRATION_SCRIPT } from './data.js';

export class NarratorService {
  constructor({ onFocus, onSceneAction, onToast, els }) {
    this.onFocus = onFocus;
    this.onSceneAction = onSceneAction;
    this.onToast = onToast;
    this.els = els;

    this.playing = false;
    this.muted = false;
    this.stepIdx = 0;
    this.timer = 0;

    if (els.muteBtn) {
      els.muteBtn.addEventListener('click', () => this.toggleMute());
    }
    if (els.nextBtn) {
      els.nextBtn.addEventListener('click', () => this.nextStep());
    }
    if (els.stopBtn) {
      els.stopBtn.addEventListener('click', () => this.stop());
    }
  }

  toggle() {
    if (this.playing) this.stop();
    else this.start();
  }

  start() {
    this.playing = true;
    this.stepIdx = 0;
    document.body.classList.add('narrating');
    if (this.els.tourBtn) {
      this.els.tourBtn.setAttribute('aria-pressed', 'true');
      this.els.tourBtn.textContent = '■ Stop Tour';
    }
    this._playStep(0);
  }

  stop() {
    this.playing = false;
    clearTimeout(this.timer);
    this.timer = 0;
    this._cancelSpeech();
    document.body.classList.remove('narrating');
    if (this.els.tourBtn) {
      this.els.tourBtn.setAttribute('aria-pressed', 'false');
      this.els.tourBtn.textContent = '▶ Narrate Tour';
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.els.muteBtn) this.els.muteBtn.textContent = this.muted ? 'Voice Off' : 'Voice On';
    if (this.muted) this._cancelSpeech();
  }

  nextStep() {
    if (!this.playing) return;
    clearTimeout(this.timer);
    this._cancelSpeech();
    if (this.stepIdx + 1 >= NARRATION_SCRIPT.length) {
      this.onFocus('studio');
      this.stop();
      if (this.onToast) this.onToast('Narrated studio tour complete');
    } else {
      this._playStep(this.stepIdx + 1);
    }
  }

  _cancelSpeech() {
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }

  _playStep(idx) {
    if (!this.playing) return;
    this.stepIdx = idx;
    const step = NARRATION_SCRIPT[idx];
    this.onFocus(step.focus);
    if (step.onEnter && this.onSceneAction) this.onSceneAction(step.onEnter);

    if (this.els.chapter) this.els.chapter.textContent = step.chapter;
    if (this.els.subtitle) this.els.subtitle.textContent = step.text;
    if (this.els.progress) {
      const pct = ((idx + 1) / NARRATION_SCRIPT.length) * 100;
      this.els.progress.style.width = pct.toFixed(1) + '%';
    }

    let spoke = false;
    if (!this.muted && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(step.text);
        u.rate = 0.98;
        u.pitch = 1.0;
        const voices = window.speechSynthesis.getVoices();
        const pref = voices.find((v) => /en[-_](IN|GB|US)/i.test(v.lang) && /natural|google|samantha|daniel|rishi/i.test(v.name))
          || voices.find((v) => /^en/i.test(v.lang));
        if (pref) u.voice = pref;
        u.onend = () => {
          if (this.playing && this.stepIdx === idx) {
            this.timer = setTimeout(() => this.nextStep(), 700);
          }
        };
        window.speechSynthesis.speak(u);
        spoke = true;
      } catch (e) { spoke = false; }
    }

    // Guaranteed fallback timer so tour always advances smoothly even if TTS is unavailable/muted
    const fallbackMs = spoke ? step.durationMs + 4500 : step.durationMs;
    this.timer = setTimeout(() => {
      if (this.playing && this.stepIdx === idx) this.nextStep();
    }, fallbackMs);
  }
}
