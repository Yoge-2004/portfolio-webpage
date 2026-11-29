/* ==========================================================================
   sensors.js — Hardware Device Sensors (Gyroscope, Shake, Battery, Lux)
   ========================================================================== */

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;

export class SensorService {
  constructor({ onShake, onBattery, onToast, audio }) {
    this.onShake = onShake;
    this.onBattery = onBattery;
    this.onToast = onToast;
    this.audio = audio;

    this.active = false;
    this.gyroYaw = 0;
    this.gyroPitch = 0;
    this.ambientLuxBoost = 0;
    this.batteryLabel = '98% ⚡';
    this.lastShake = 0;

    this._onOrientation = this._onOrientation.bind(this);
    this._onMotion = this._onMotion.bind(this);
    this._initPassiveSensors();
  }

  _initPassiveSensors() {
    if (navigator.getBattery) {
      navigator.getBattery().then((b) => {
        const sync = () => {
          this.batteryLabel = Math.round(b.level * 100) + '%' + (b.charging ? ' ⚡' : '');
          if (this.onBattery) this.onBattery(this.batteryLabel);
        };
        sync();
        b.addEventListener('levelchange', sync);
        b.addEventListener('chargingchange', sync);
      }).catch(() => {});
    }
    try {
      if ('AmbientLightSensor' in window) {
        const als = new window.AmbientLightSensor();
        als.addEventListener('reading', () => {
          this.ambientLuxBoost = clamp((als.illuminance - 100) / 800, -0.15, 0.25);
        });
        als.start();
      }
    } catch (e) { /* unsupported */ }
  }

  _onOrientation(e) {
    if (!this.active) return;
    const gamma = clamp((e.gamma || 0) / 45, -1, 1);
    const beta = clamp(((e.beta || 45) - 45) / 45, -1, 1);
    this.gyroYaw = lerp(this.gyroYaw, gamma * 0.42, 0.14);
    this.gyroPitch = lerp(this.gyroPitch, beta * 0.24, 0.14);
  }

  _onMotion(e) {
    if (!this.active) return;
    const acc = e.accelerationIncludingGravity;
    if (!acc) return;
    const mag = Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0);
    const now = performance.now();
    if (mag > 22 && now - this.lastShake > 1400) {
      this.lastShake = now;
      this.audio.haptic(24);
      this.audio.tone(540, 0.12, 'sine', 0.05);
      if (this.onShake) this.onShake();
    }
  }

  toggle(onStateChange) {
    this.active = !this.active;
    if (!this.active) {
      this.gyroYaw = 0;
      this.gyroPitch = 0;
      if (onStateChange) onStateChange(false);
      if (this.onToast) this.onToast('Motion sensors paused');
      return;
    }
    const start = () => {
      addEventListener('deviceorientation', this._onOrientation, { passive: true });
      addEventListener('devicemotion', this._onMotion, { passive: true });
      this.audio.haptic(14);
      if (onStateChange) onStateChange(true);
      if (this.onToast) this.onToast('Tilt to parallax · Shake for 3D pulse');
    };
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then((res) => {
        if (res === 'granted') start();
        else {
          this.active = false;
          if (onStateChange) onStateChange(false);
          if (this.onToast) this.onToast('Sensor permission declined');
        }
      }).catch(() => start());
    } else {
      start();
    }
  }
}
