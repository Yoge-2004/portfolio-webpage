/* ==========================================================================
   cursor.js — Precision GPU Studio Cursor & Touch Ripple Controller
   Overrides desktop mouse OR mouse connected to mobile/tablet; hides on touch.
   ========================================================================== */

export class CursorController {
  constructor({ dotEl, ringEl, labelEl, canvasEl, audio }) {
    this.dot = dotEl;
    this.ring = ringEl;
    this.lbl = labelEl;
    this.canvas = canvasEl;
    this.audio = audio;
    this.root = document.documentElement;

    this.active = false;
    this.uiHovered = false;
    this.x = -100; this.y = -100;
    this.rx = -100; this.ry = -100;

    this._bindEvents();
    this._tick();
  }

  setHover(on, label = '') {
    if (!this.ring || !this.lbl) return;
    this.ring.classList.toggle('is-hover', on);
    if (on && label) this.lbl.textContent = label;
  }

  _bindEvents() {
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        if (!this.active) {
          this.active = true;
          this.root.classList.add('custom-cursor');
        }
        this.x = e.clientX;
        this.y = e.clientY;
      } else if (e.pointerType === 'touch' && this.active) {
        this.active = false;
        this.root.classList.remove('custom-cursor');
      }
    }, { passive: true });

    document.addEventListener('pointerover', (e) => {
      if (!this.active) return;
      const hit = e.target.closest && e.target.closest('a, button, textarea, input');
      if (hit) {
        this.uiHovered = true;
        this.setHover(true, hit.tagName === 'A' ? 'OPEN' : 'CLICK');
      } else {
        this.uiHovered = false;
        this.setHover(false, '');
      }
    });

    addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') this.audio.haptic(8);
      if (this.ring) this.ring.classList.add('is-down');
    }, { passive: true });

    addEventListener('pointerup', () => {
      if (this.ring) this.ring.classList.remove('is-down');
    }, { passive: true });

    if (this.canvas) {
      this.canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        const t = e.touches[0];
        const r = document.createElement('span');
        r.className = 'touch-ripple';
        r.style.left = t.clientX + 'px';
        r.style.top = t.clientY + 'px';
        document.body.appendChild(r);
        setTimeout(() => r.remove(), 580);
      }, { passive: true });
    }
  }

  _tick() {
    requestAnimationFrame(() => this._tick());
    if (!this.active || !this.dot || !this.ring) return;
    this.rx += (this.x - this.rx) * 0.22;
    this.ry += (this.y - this.ry) * 0.22;
    this.dot.style.transform = `translate3d(${this.x}px, ${this.y}px, 0)`;
    this.ring.style.transform = `translate3d(${this.rx.toFixed(1)}px, ${this.ry.toFixed(1)}px, 0)`;
  }
}
