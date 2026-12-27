/* ==========================================================================
   worlds3d.js — Living 60 FPS Adaptive-Resolution (4K -> 144p) 3D Engine
   Native full-resolution WebP textures (4K / 1080p / 320p / 240p / 144p)
   with real-time 60 FPS GLSL physical motion per world:
   - World 0 (Hero):    Volumetric rising coffee steam + radial lamp dim
   - World 1 (Career):  Crystal-clear sharpened credenza + breathing gallery light
   - World 2 (JobGuard):Native-4K GLSL perspective-warped spinning GPU fans + RGB pulse
   - World 3 (Expense): Optical cyan flatbed scan beam + living OLED glow
   - World 4 (Vault):   Breathing passkey LED + physical safe door opening
   - World 5 (Museum):  Warm breathing brass sconces + 3D framed certificates
   ========================================================================== */

import * as THREE from '../vendor/three/three.module.min.js';
import { OrbitControls } from '../vendor/three/OrbitControls.js';
import { RoundedBoxGeometry } from '../vendor/three/RoundedBoxGeometry.js';
import { GLTFModelStage } from './gltfStage.js';

const WORLD_HOTSPOTS = {
  hero: [
    { id: 'lamp',     label: 'Lamp ON/OFF',   pos: [0.08,  0.94, 0.28], uv: [0.51, 0.74], cls: '' },
    { id: 'mug',      label: 'Coffee',        pos: [0.54, -0.58, 0.30], uv: [0.58, 0.35], cls: '' },
    { id: 'keyboard', label: 'zsh CLI',       pos: [1.50, -0.96, 0.32], uv: [0.72, 0.25], cls: 'pin--cyan' },
    { id: 'monitor',  label: 'Focus Screen',  pos: [1.55, -0.16, 0.28], uv: [0.74, 0.48], cls: 'pin--ok' },
  ],
  ltm: [
    { id: 'ltm_arch',  label: 'Switch Screen', pos: [ 0.06,  1.12, 0.28], uv: [0.51, 0.78], cls: 'pin--cyan' },
    { id: 'ltm_focus', label: 'Zoom Monitor',  pos: [ 0.94, -0.08, 0.28], uv: [0.64, 0.48], cls: 'pin--ok' },
    { id: 'ltm_badge', label: 'LTM Badge',     pos: [-0.46, -0.98, 0.30], uv: [0.43, 0.24], cls: '' },
    { id: 'ltm_lamp',  label: 'Brass Lamp',    pos: [-1.76,  0.88, 0.28], uv: [0.23, 0.73], cls: '' },
  ],
  sutherland: [
    { id: 'suth_chat',  label: 'Switch Screen',  pos: [ 0.14,  1.26, 0.28], uv: [0.52, 0.85], cls: 'pin--cyan' },
    { id: 'suth_focus', label: 'Zoom Monitor',   pos: [ 1.16, -0.34, 0.28], uv: [0.68, 0.42], cls: 'pin--ok' },
    { id: 'suth_notes', label: 'Shift Notebook', pos: [ 1.94, -1.06, 0.30], uv: [0.79, 0.20], cls: '' },
    { id: 'suth_lamp',  label: 'Brass Lamp',     pos: [-1.84,  0.76, 0.28], uv: [0.22, 0.70], cls: '' },
  ],
  robowaves: [
    { id: 'robo_ide',   label: 'Switch Java File', pos: [ 1.88,  1.26, 0.28], uv: [0.78, 0.85], cls: 'pin--cyan' },
    { id: 'robo_focus', label: 'Zoom IDE',         pos: [ 2.34, -0.14, 0.28], uv: [0.85, 0.46], cls: 'pin--ok' },
    { id: 'robo_solid', label: 'SOLID Notebook',   pos: [-2.18, -0.52, 0.30], uv: [0.18, 0.36], cls: '' },
    { id: 'robo_lamp',  label: 'Desk Lamp',        pos: [-1.70,  1.12, 0.28], uv: [0.25, 0.80], cls: '' },
  ],
  education: [
    { id: 'edu_folio', label: 'Zoom Certificate', pos: [-0.46, -1.32, 0.30], uv: [0.43, 0.14], cls: 'pin--ok' },
    { id: 'edu_algo',  label: 'Algorithms Book',  pos: [ 2.18, -0.78, 0.28], uv: [0.83, 0.28], cls: 'pin--cyan' },
    { id: 'edu_lamp',  label: 'Brass Lamp',       pos: [ 0.74,  1.12, 0.28], uv: [0.61, 0.80], cls: '' },
  ],
  jobguard: [
    { id: 'jg_fans', label: 'Fan RPM',   pos: [0.52, -0.22, 0.32], uv: [0.58, 0.44], cls: 'pin--warn' },
    { id: 'jg_rgb',  label: 'RGB Mode',  pos: [1.26,  0.82, 0.26], uv: [0.69, 0.71], cls: 'pin--ok' },
    { id: 'jg_oled', label: 'SHAP Test', pos: [2.36,  0.86, 0.30], uv: [0.85, 0.72], cls: 'pin--cyan' },
  ],
  expense: [
    { id: 'ocr_scan',  label: 'Scan Beam',   pos: [-1.82, -0.68, 0.32], uv: [0.23, 0.32], cls: 'pin--cyan' },
    { id: 'ocr_phone', label: 'Phone Wake',  pos: [-0.42,  1.08, 0.32], uv: [0.44, 0.78], cls: 'pin--ok' },
    { id: 'ocr_calc',  label: 'GST Split',   pos: [-0.28, -0.46, 0.30], uv: [0.46, 0.38], cls: '' },
  ],
  vault: [
    { id: 'vault_passkey', label: 'Passkey LED', pos: [0.42, -0.06, 0.30], uv: [0.56, 0.48], cls: 'pin--ok' },
    { id: 'vault_wheel',   label: 'Safe Door',   pos: [1.38,  0.22, 0.34], uv: [0.70, 0.56], cls: '' },
    { id: 'vault_books',   label: 'Library OS',  pos: [2.46,  0.86, 0.28], uv: [0.86, 0.72], cls: 'pin--cyan' },
  ],
  museum: [
    { id: 'slot_0',        label: 'Inspect Left',   pos: [-0.05,  0.14, 0.26], uv: [0.49, 0.54], cls: '' },
    { id: 'slot_1',        label: 'Inspect Center', pos: [ 1.02,  0.20, 0.24], uv: [0.65, 0.55], cls: '' },
    { id: 'slot_2',        label: 'Inspect Right',  pos: [ 2.08,  0.26, 0.26], uv: [0.81, 0.57], cls: '' },
    { id: 'museum_phone',  label: 'Contact Phone',  pos: [ 1.62, -0.78, 0.32], uv: [0.74, 0.30], cls: 'pin--ok' },
  ],
};

const WORLD_INDEX = { hero: 0, ltm: 1, sutherland: 2, robowaves: 3, education: 4, jobguard: 5, expense: 6, vault: 7, museum: 8 };

const VERT_SHADER = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uDispScale;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    vDepth = d;
    vec3 displaced = position + normal * ((d - 0.38) * uDispScale);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const FRAG_SHADER = /* glsl */ `
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform sampler2D uTexC;
  uniform sampler2D uSteamVid;
  uniform float uHasSteamVid;
  uniform float uLtmView;
  uniform float uLtmLampOff;
  uniform float uLtmBadgeSpot;
  uniform float uSuthView;
  uniform float uSuthLampOff;
  uniform float uSuthNoteSpot;
  uniform float uRoboView;
  uniform float uRoboLampOff;
  uniform float uRoboNoteSpot;
  uniform float uEduLampOff;
  uniform float uEduAlgoSpot;
  uniform float uWorldId;
  uniform float uTime;
  uniform float uMix;
  uniform float uFanAngle;
  uniform float uSteamBoost;
  uniform float uCalc;
  uniform float uMonZoom;
  uniform float uRgbMode;
  uniform float uScanPhase;
  uniform float uPhoneAwake;
  uniform float uPasskeyState;
  uniform float uExposure;
  uniform float uDaylight;
  uniform vec2 uLightUV;
  uniform vec2 uSpotUV;
  uniform float uSpotAmt;
  uniform float uWorldAlpha;
  uniform float uWarp;
  uniform vec2 uTexelSize;
  uniform float uSharpness;
  varying vec2 vUv;
  varying float vDepth;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  // Native-resolution perspective-warped GPU fan blade rotation with 3-sample angular motion blur
  vec3 sampleSpinningFan(sampler2D tex, vec2 uv, vec2 center, vec2 radii, float ang, out float mask) {
    vec2 d = (uv - center) / radii;
    float r = length(d);
    mask = 1.0 - smoothstep(0.84, 0.97, r);
    if (mask <= 0.001) return vec3(0.0);
    vec3 acc = vec3(0.0);
    for (int i = -1; i <= 1; i++) {
      float a = ang + float(i) * 0.13;
      float ca = cos(a), sa = sin(a);
      vec2 rd = vec2(d.x * ca - d.y * sa, d.x * sa + d.y * ca);
      vec2 suv = clamp(center + rd * radii, 0.002, 0.998);
      acc += texture2D(tex, suv).rgb;
    }
    return acc / 3.0;
  }


  // True 5-tap AMD FidelityFX Contrast-Adaptive Sharpening (CAS) with dynamic native texel size
  vec3 sampleCrisp(sampler2D tex, vec2 uv, float amt) {
    vec3 c = texture2D(tex, uv).rgb;
    if (uSharpness <= 0.01 || amt <= 0.01) return c;
    vec2 px = uTexelSize;
    vec3 n = texture2D(tex, uv + vec2(0.0, px.y)).rgb;
    vec3 s = texture2D(tex, uv - vec2(0.0, px.y)).rgb;
    vec3 e = texture2D(tex, uv + vec2(px.x, 0.0)).rgb;
    vec3 w = texture2D(tex, uv - vec2(px.x, 0.0)).rgb;
    vec3 mn = min(c, min(min(n, s), min(e, w)));
    vec3 mx = max(c, max(max(n, s), max(e, w)));
    // Adaptive sharpening weight: stronger on low-contrast micro-detail, zero ringing on hard high-contrast edges
    vec3 amp = sqrt(clamp(min(mn, 2.0 - mx) / max(mx, vec3(0.001)), 0.0, 1.0));
    float peak = mix(-0.125, -0.20, clamp(amt * uSharpness, 0.0, 1.25));
    float lumaGate = smoothstep(0.09, 0.28, dot(c, vec3(0.299, 0.587, 0.114)));
    vec3 wgt = amp * peak * lumaGate;
    vec3 outCol = (c + (n + s + e + w) * wgt) / max(vec3(0.001), 1.0 + 4.0 * wgt);
    return clamp(outCol, mn - 0.018, mx + 0.018);
  }

  void main() {
    vec3 colA = texture2D(uTexA, vUv).rgb;
    vec3 colB = vec3(0.0);
    vec3 col = colA;
    vec4 keepScreen = vec4(0.0);

    // WORLD 0 · HERO STUDIO DESK: Real MP4 VideoTexture + CAS Sharpening + Pure Luminance-Masked Steam (Zero Oval!) + Real Lamp Bulb OFF!
    if (uWorldId < 0.5) {
      float zPush = smoothstep(0.12, 0.38, uMonZoom);
      float dLamp = length((vUv - vec2(0.52, 0.70)) * vec2(1.4, 1.0));
      float m = smoothstep(0.0, 1.0, uMix * 1.35 - (1.0 - dLamp) * 0.35);

      float mLeft  = mix(0.600, 0.006, zPush);
      float mRight = mix(0.975, 0.994, zPush);
      float su = (vUv.x - mLeft) / max(mRight - mLeft, 0.001);
      float topV = mix(mix(0.803, 0.782, clamp(su, 0.0, 1.0)), 0.990, zPush);
      float botV = mix(mix(0.518, 0.454, clamp(su, 0.0, 1.0)), 0.010, zPush);
      float sv = (vUv.y - botV) / max(topV - botV, 0.001);
      float inMon = smoothstep(0.0, 0.010, su) * (1.0 - smoothstep(0.990, 1.0, su))
                  * smoothstep(0.0, 0.012, sv) * (1.0 - smoothstep(0.988, 1.0, sv));

      // Ringing-free AMD FidelityFX CAS strictly inside monitor glass
      if (inMon > 0.01) {
        colA = mix(colA, sampleCrisp(uTexA, vUv, 0.45), inMon * 0.90);
      }

      // Composite pure-black 12s seamless looping steam video (256x384) additively onto crisp 4K/QHD WebP wall
      // so the slate wall, lamp & monitor text stay 100% razor-sharp with ZERO rectangle seam!
      float idleGate = (1.0 - smoothstep(0.01, 0.06, uMonZoom)) * uHasSteamVid;
      if (uMix > 0.001) colB = texture2D(uTexB, vUv).rgb;
      vec3 steamOff = colB;
      if (idleGate > 0.001) {
        vec2 pUv = vec2((vUv.x - 0.50200) / 0.09500, (vUv.y - 0.39100) / 0.24500);
        if (pUv.x >= 0.0 && pUv.x <= 1.0 && pUv.y >= 0.0 && pUv.y <= 1.0) {
          float feathX = smoothstep(0.0, 0.12, pUv.x) * (1.0 - smoothstep(0.88, 1.0, pUv.x));
          float feathY = smoothstep(0.0, 0.08, pUv.y) * (1.0 - smoothstep(0.86, 1.0, pUv.y));
          float patchMask = feathX * feathY * idleGate * (1.0 - inMon);
          vec3 sv = texture2D(uSteamVid, pUv).rgb;
          float steamAmt = max(0.0, dot(sv, vec3(0.299, 0.587, 0.114)) - 0.025) * patchMask;
          float boost = 1.0 + uSteamBoost * 0.55;
          colA += vec3(0.96, 0.94, 0.90) * (steamAmt * 0.62 * boost);
          steamOff = colB + vec3(0.82, 0.86, 0.92) * (steamAmt * 0.32 * boost);
        }
      }

      // Lamp ON/OFF: physically turns OFF glowing tungsten bulb & dims desk/wall smoothly across Stage 1 -> Stage 2
      float bulbGlow = smoothstep(0.45, 0.85, colA.r) * smoothstep(0.38, 0.78, colA.g);
      vec3 stage2Off = colA * mix(vec3(0.28, 0.34, 0.44), vec3(0.10, 0.12, 0.16), bulbGlow);
      vec3 dimmedDesk = mix(steamOff, stage2Off, smoothstep(0.02, 0.18, uMonZoom));
      col = mix(colA, dimmedDesk, m * (1.0 - inMon));

      float lampBreath = (1.0 - smoothstep(0.02, 0.10, uMonZoom)) * (1.0 - uMix) * (1.0 - inMon) * (0.025 * sin(uTime * 1.6) * exp(-dLamp * dLamp * 5.0));
      col += vec3(1.0, 0.78, 0.45) * max(0.0, lampBreath);
    }
    // WORLD 1 · LTM SOFTWARE ENGINEER: 3 Interactive Ultrawide Screens + 60 FPS Data Pulse + Independent Brass Lamp + Badge Spotlight!
    else if (uWorldId < 1.5) {
      // Ultrawide monitor inner glass mask (u: 0.328..0.675, v: 0.466..0.811)
      float inLtmMon = smoothstep(0.326, 0.333, vUv.x) * (1.0 - smoothstep(0.671, 0.678, vUv.x))
                     * smoothstep(0.465, 0.474, vUv.y) * (1.0 - smoothstep(0.805, 0.814, vUv.y));
      float v1 = clamp(uLtmView, 0.0, 1.0);
      float v2 = clamp(uLtmView - 1.0, 0.0, 1.0);
      col = (v1 < 0.999 && v2 < 0.999) ? (inLtmMon > 0.02 ? sampleCrisp(uTexA, vUv, 0.95) : colA) : vec3(0.0);
      if (v1 > 0.001 && v2 < 0.999) {
        vec3 cB = inLtmMon > 0.02 ? sampleCrisp(uTexB, vUv, 0.95) : texture2D(uTexB, vUv).rgb;
        col = mix(col, cB, v1);
      }
      if (v2 > 0.001) {
        vec3 cC = inLtmMon > 0.02 ? sampleCrisp(uTexC, vUv, 0.55) : texture2D(uTexC, vUv).rgb;
        col = mix(col, cC, v2);
      }

      // 60 FPS subtle live telemetry shimmer sweeping across the active ultrawide monitor
      if (inLtmMon > 0.01) {
        float sweep = exp(-pow((vUv.x - (0.33 + fract(uTime * 0.22) * 0.35)) / 0.025, 2.0));
        col += vec3(0.28, 0.72, 1.0) * sweep * 0.055 * inLtmMon;
      }

      // Independent Brass Architect Lamp ON/OFF (dims left lamp bulb, wall & desk while ultrawide monitor stays glowing!)
      if (uLtmLampOff > 0.001) {
        float lampBulb = smoothstep(0.42, 0.82, col.r) * smoothstep(0.35, 0.75, col.g) * (1.0 - smoothstep(0.26, 0.33, vUv.x));
        vec3 nightCol = col * mix(vec3(0.34, 0.40, 0.50), vec3(0.10, 0.12, 0.16), lampBulb);
        col = mix(col, nightCol, uLtmLampOff * (1.0 - inLtmMon));
      }

      // Independent LTM Employee Badge museum spotlight on felt desk mat (u: 0.43, v: 0.24)
      if (uLtmBadgeSpot > 0.001) {
        float bd = length((vUv - vec2(0.43, 0.24)) * vec2(1.4, 1.0));
        float bCone = exp(-bd * bd * 28.0);
        col *= mix(1.0, 0.55 + 0.75 * bCone, uLtmBadgeSpot);
        col += vec3(1.0, 0.85, 0.55) * bCone * 0.14 * uLtmBadgeSpot;
      }
    }
    // WORLD 2 · SUTHERLAND AMAZON RETAIL SUPPORT (NON-VOICE): 3 Interactive Displays + Live Pulse + Brass Lamp + Notebook Spotlight!
    else if (uWorldId < 2.5) {
      // Monitor inner glass mask (u: 0.335..0.713, v: 0.399..0.858)
      float inSuthMon = smoothstep(0.333, 0.340, vUv.x) * (1.0 - smoothstep(0.708, 0.715, vUv.x))
                      * smoothstep(0.398, 0.408, vUv.y) * (1.0 - smoothstep(0.852, 0.860, vUv.y));
      float v1 = clamp(uSuthView, 0.0, 1.0);
      float v2 = clamp(uSuthView - 1.0, 0.0, 1.0);
      col = (v1 < 0.999 && v2 < 0.999) ? (inSuthMon > 0.02 ? sampleCrisp(uTexA, vUv, 0.95) : colA) : vec3(0.0);
      if (v1 > 0.001 && v2 < 0.999) {
        vec3 cB = inSuthMon > 0.02 ? sampleCrisp(uTexB, vUv, 0.95) : texture2D(uTexB, vUv).rgb;
        col = mix(col, cB, v1);
      }
      if (v2 > 0.001) {
        vec3 cC = inSuthMon > 0.02 ? sampleCrisp(uTexC, vUv, 0.55) : texture2D(uTexC, vUv).rgb;
        col = mix(col, cC, v2);
      }

      // 60 FPS subtle emerald/cyan live-queue telemetry sweep across monitor glass
      if (inSuthMon > 0.01) {
        float sweep = exp(-pow((vUv.x - (0.34 + fract(uTime * 0.20) * 0.37)) / 0.028, 2.0));
        col += vec3(0.20, 0.84, 0.74) * sweep * 0.048 * inSuthMon;
      }

      // Independent Brass Desk Lamp ON/OFF (dims left brass lamp bulb, wall & walnut desk while monitor stays glowing!)
      if (uSuthLampOff > 0.001) {
        float lampBulb = smoothstep(0.42, 0.82, col.r) * smoothstep(0.35, 0.75, col.g) * (1.0 - smoothstep(0.24, 0.32, vUv.x));
        vec3 nightCol = col * mix(vec3(0.32, 0.38, 0.48), vec3(0.09, 0.11, 0.15), lampBulb);
        col = mix(col, nightCol, uSuthLampOff * (1.0 - inSuthMon));
      }

      // Independent Shift Notebook warm desk spotlight (u: 0.80, v: 0.14)
      if (uSuthNoteSpot > 0.001) {
        float nd = length((vUv - vec2(0.80, 0.14)) * vec2(1.3, 1.0));
        float nCone = exp(-nd * nd * 24.0);
        col *= mix(1.0, 0.56 + 0.72 * nCone, uSuthNoteSpot);
        col += vec3(1.0, 0.86, 0.58) * nCone * 0.14 * uSuthNoteSpot;
      }
    }
    // WORLD 3 · ROBOWAVES JAVA DEVELOPER INTERN: Luxury SOLID Notebook + 3 Interactive MacBook Java IDE Screens + Desk Lamp!
    else if (uWorldId < 3.5) {
      // Space Black MacBook Pro tilted inner glass mask (u: 0.588..0.948, v: 0.434..0.922)
      float inRoboMon = smoothstep(0.586, 0.594, vUv.x) * (1.0 - smoothstep(0.942, 0.950, vUv.x))
                      * smoothstep(0.432, 0.442, vUv.y) * (1.0 - smoothstep(0.914, 0.924, vUv.y));
      float v1 = clamp(uRoboView, 0.0, 1.0);
      float v2 = clamp(uRoboView - 1.0, 0.0, 1.0);
      col = (v1 < 0.999 && v2 < 0.999) ? (inRoboMon > 0.02 ? sampleCrisp(uTexA, vUv, 0.95) : colA) : vec3(0.0);
      if (v1 > 0.001 && v2 < 0.999) {
        vec3 cB = inRoboMon > 0.02 ? sampleCrisp(uTexB, vUv, 0.95) : texture2D(uTexB, vUv).rgb;
        col = mix(col, cB, v1);
      }
      if (v2 > 0.001) {
        vec3 cC = inRoboMon > 0.02 ? sampleCrisp(uTexC, vUv, 0.55) : texture2D(uTexC, vUv).rgb;
        col = mix(col, cC, v2);
      }

      // 60 FPS subtle IDE code-cursor sheen across MacBook glass
      if (inRoboMon > 0.01) {
        float sweep = exp(-pow((vUv.x - (0.60 + fract(uTime * 0.18) * 0.34)) / 0.028, 2.0));
        col += vec3(0.24, 0.78, 0.98) * sweep * 0.045 * inRoboMon;
      }

      // Independent Architect Desk Lamp ON/OFF (dims top-left lamp & walnut desk while MacBook IDE stays glowing!)
      if (uRoboLampOff > 0.001) {
        vec3 nightCol = col * vec3(0.32, 0.38, 0.48);
        col = mix(col, nightCol, uRoboLampOff * (1.0 - inRoboMon));
      }

      // Independent Luxury SOLID Leather Notebook spotlight (u: 0.30, v: 0.32)
      if (uRoboNoteSpot > 0.001) {
        float nd = length((vUv - vec2(0.30, 0.32)) * vec2(1.15, 1.0));
        float nCone = exp(-nd * nd * 14.0);
        col *= mix(1.0, 0.52 + 0.72 * nCone, uRoboNoteSpot);
        col += vec3(1.0, 0.88, 0.62) * nCone * 0.12 * uRoboNoteSpot;
      }
    }
    // WORLD 4 · PANIMALAR B.E. CSE / ANNA UNIVERSITY DIPLOMA FOLIO: Crisp Certificate + Brass Lamp + Algorithms Spotlight!
    else if (uWorldId < 4.5) {
      float inEduCert = smoothstep(0.21, 0.24, vUv.x) * (1.0 - smoothstep(0.66, 0.69, vUv.x))
                      * smoothstep(0.09, 0.13, vUv.y) * (1.0 - smoothstep(0.48, 0.52, vUv.y));
      col = inEduCert > 0.02 ? sampleCrisp(uTexA, vUv, 0.35) : colA;

      float shimmer = 0.018 * (0.5 + 0.5 * sin(uTime * 1.1 + vUv.x * 5.0)) * inEduCert;
      col += vec3(1.0, 0.88, 0.62) * shimmer;

      if (uEduLampOff > 0.001) {
        float bulb = smoothstep(0.60, 0.92, col.r) * smoothstep(0.50, 0.86, col.g) * step(0.55, vUv.y) * step(0.50, vUv.x);
        vec3 nightCol = col * mix(vec3(0.36, 0.42, 0.52), vec3(0.12, 0.14, 0.18), bulb);
        col = mix(col, nightCol, uEduLampOff * (1.0 - inEduCert * 0.45));
      }

      if (uEduAlgoSpot > 0.001) {
        float ad = length((vUv - vec2(0.84, 0.32)) * vec2(1.2, 1.0));
        float aCone = exp(-ad * ad * 18.0);
        col *= mix(1.0, 0.54 + 0.72 * aCone, uEduAlgoSpot);
        col += vec3(0.55, 0.84, 1.0) * aCone * 0.14 * uEduAlgoSpot;
      }
    }
    // WORLD 5 · JOBGUARD GPU AI SERVER: Crisp OLED Sharpening + Independent Fan RPM + RGB Rail + SHAP Preset
    else if (uWorldId < 5.5) {
      colA = sampleCrisp(uTexA, vUv, 0.36);
      if (uMix > 0.001) colB = sampleCrisp(uTexB, vUv, 0.36);
      float m1A, m2A, m1B, m2B;
      vec3 f1A = sampleSpinningFan(uTexA, vUv, vec2(0.457, 0.452), vec2(0.045, 0.088), uFanAngle, m1A);
      vec3 f2A = sampleSpinningFan(uTexA, vUv, vec2(0.580, 0.420), vec2(0.051, 0.100), uFanAngle + 0.55, m2A);
      colA = mix(colA, f1A, m1A);
      colA = mix(colA, f2A, m2A);

      if (uMix > 0.001) {
        vec3 f1B = sampleSpinningFan(uTexB, vUv, vec2(0.457, 0.452), vec2(0.045, 0.088), uFanAngle, m1B);
        vec3 f2B = sampleSpinningFan(uTexB, vUv, vec2(0.580, 0.420), vec2(0.051, 0.100), uFanAngle + 0.55, m2B);
        colB = mix(colB, f1B, m1B);
        colB = mix(colB, f2B, m2B);
      }
      col = mix(colA, colB, smoothstep(0.0, 1.0, uMix));

      // Independent RGB Chassis Rail controlled by uRgbMode (0=Crimson, 1=Emerald, 2=Amber, 3=Stealth Off)
      float imgY = 1.0 - vUv.y;
      float railY = 0.312 + (vUv.x - 0.67) * 0.14;
      float rail = exp(-pow((imgY - railY) / 0.017, 2.0)) * smoothstep(0.51, 0.56, vUv.x) * (1.0 - smoothstep(0.79, 0.84, vUv.x));
      float pulse = 0.55 + 0.45 * sin(uTime * 3.4);
      vec3 rCol = vec3(1.0, 0.18, 0.28);
      if (uRgbMode > 0.5 && uRgbMode < 1.5) rCol = vec3(0.08, 0.96, 0.56);
      else if (uRgbMode >= 1.5 && uRgbMode < 2.5) rCol = vec3(1.0, 0.72, 0.14);
      else if (uRgbMode >= 2.5) rCol = vec3(0.0);
      col += rCol * rail * (0.28 * pulse);
    }
    // WORLD 6 · EXPENSETRACKER WORKBENCH: Crisp Sharpening + Independent Flatbed Scan Sweep + Phone Wake
    else if (uWorldId < 6.5) {
      colA = sampleCrisp(uTexA, vUv, 0.36);
      if (uMix > 0.001 || uPhoneAwake > 0.001) colB = sampleCrisp(uTexB, vUv, 0.36);
      // Mask Android phone region strictly (u: 0.38..0.52, v: 0.42..0.76) so Phone Wake toggles ONLY the phone!
      float pMask = smoothstep(0.37, 0.40, vUv.x) * (1.0 - smoothstep(0.50, 0.53, vUv.x))
                  * smoothstep(0.40, 0.44, vUv.y) * (1.0 - smoothstep(0.74, 0.78, vUv.y));
      col = mix(colA, colB, clamp(uMix * (1.0 - pMask) + uPhoneAwake * pMask, 0.0, 1.0));
      float imgY = 1.0 - vUv.y;
      vec2 ip = vec2(vUv.x, imgY) * vec2(960.0, 540.0);
      // Neutralize static scanner beam baked into the photo
      vec2 b0 = vec2(182.0, 395.0), bd = vec2(365.0, 337.0) - b0;
      float bh = clamp(dot(ip - b0, bd) / dot(bd, bd), 0.0, 1.0);
      float baked = 1.0 - smoothstep(5.0, 13.0, length(ip - b0 - bd * bh));
      col = mix(col, vec3(col.r) * vec3(1.0, 1.03, 1.07), baked);
      // Perspective-aligned moving beam across scanner bed
      float st = uScanPhase > 0.001 ? uScanPhase : 0.5 + 0.42 * sin(uTime * 0.9);
      vec2 sa = mix(vec2(140.0, 340.0), vec2(266.0, 450.0), st);
      vec2 sd = mix(vec2(292.0, 294.0), vec2(440.0, 387.0), st) - sa;
      float sh = clamp(dot(ip - sa, sd) / dot(sd, sd), 0.0, 1.0);
      float sdist = length(ip - sa - sd * sh);
      float beam = exp(-sdist * sdist / 6.0) + 0.25 * exp(-sdist * sdist / 120.0);
      col += vec3(0.14, 0.82, 1.0) * beam * (uScanPhase > 0.001 ? 0.75 : 0.30);
      // GST calculator LCD & key ripple
      if (uCalc > 0.001) {
        float lcd = exp(-pow((ip.x - 514.0) / 30.0, 2.0) - pow((ip.y - 328.0) / 8.0, 2.0));
        float keys = exp(-pow((ip.x - 560.0) / 55.0, 2.0) - pow((ip.y - 362.0) / 26.0, 2.0));
        float wave = 0.5 + 0.5 * sin(ip.x * 0.16 - uTime * 14.0);
        col += vec3(0.35, 1.0, 0.55) * uCalc * (lcd * 0.55 + keys * wave * 0.16);
      }
      // Extra crisp OLED glow on Android phone when awake
      col += vec3(0.10, 0.78, 0.52) * pMask * uPhoneAwake * 0.06;
    }
    // WORLD 7 · BIOMETRIC SAFE VAULT: Crisp Sharpening + Independent Passkey LED + Safe Door Swing
    else if (uWorldId < 7.5) {
      colA = sampleCrisp(uTexA, vUv, 0.34);
      if (uMix > 0.001) colB = sampleCrisp(uTexB, vUv, 0.34);
      float doorM = smoothstep(0.08, 0.96, uMix);
      float localM = smoothstep(0.0, 1.0, doorM * 1.25 - (vUv.x - 0.55) * 0.35);
      col = mix(colA, colB, localM);
      float pk = exp(-pow((vUv.x - 0.558) / 0.030, 2.0) - pow(((1.0 - vUv.y) - 0.49) / 0.048, 2.0));
      float pkPulse = 0.55 + 0.45 * sin(uTime * 3.2);
      vec3 pkCol = mix(vec3(0.98, 0.58, 0.10), vec3(0.08, 0.98, 0.56), uPasskeyState);
      col += pkCol * pk * (0.24 * pkPulse);
    }
    // WORLD 8 · OBSIDIAN CERTIFICATE MUSEUM: Crisp 1440p/4K Sharpening + Fused Titanium OLED Phone + Brass Sconce Light
    else {
      float inPhone = smoothstep(0.648, 0.656, vUv.x) * (1.0 - smoothstep(0.706, 0.714, vUv.x))
                    * smoothstep(0.262, 0.274, vUv.y) * (1.0 - smoothstep(0.422, 0.434, vUv.y));
      colA = inPhone > 0.02 ? sampleCrisp(uTexA, vUv, 0.40) : colA;
      if (uMix > 0.001) colB = inPhone > 0.02 ? sampleCrisp(uTexB, vUv, 0.45) : texture2D(uTexB, vUv).rgb;
      float dPhone = length((vUv - vec2(0.68, 0.35)) * vec2(1.6, 1.0));
      float m = smoothstep(0.0, 1.0, uMix * 1.3 - dPhone * 0.28);
      col = mix(colA, colB, m);
      if (inPhone > 0.01) {
        float pSweep = exp(-pow((vUv.y - (0.27 + fract(uTime * 0.16) * 0.16)) / 0.018, 2.0));
        col += vec3(1.0, 0.88, 0.60) * pSweep * 0.045 * inPhone * uMix;
      }
      float sconce = (0.022 * (0.5 + 0.5 * sin(uTime * 1.3))) * smoothstep(0.45, 0.85, vUv.y);
      col += vec3(1.0, 0.82, 0.52) * sconce;
      keepScreen = vec4(mix(colA, colB, m), inPhone);
    }

    // Real-time cursor specular sheen modulated by 3D depth relief
    float dist = distance(vUv, uLightUV);
    float sheen = exp(-dist * dist * 7.5) * (0.065 + vDepth * 0.12);
    col += vec3(1.0, 0.88, 0.72) * sheen;

    // Interactive museum spotlight on object hover/click
    if (uSpotAmt > 0.001) {
      float sDist = distance(vUv, uSpotUV);
      float cone = exp(-sDist * sDist * 14.0);
      float dim = mix(1.0, 0.74 + 0.46 * cone, uSpotAmt);
      col *= dim;
    }

    // Cinematic 3D portal warp golden edge bloom during world fly-through
    if (uWarp > 0.001) {
      float rEdge = smoothstep(0.24, 0.88, length(vUv - vec2(0.5)));
      col += vec3(1.0, 0.78, 0.38) * rEdge * uWarp * 0.36;
      col *= (1.0 + uWarp * 0.14);
    }

    // Daylight / Night studio exposure shift
    col = mix(col * uExposure, col * vec3(1.18, 1.16, 1.12) + vec3(0.04, 0.035, 0.03), uDaylight);
    col = mix(col, keepScreen.rgb, keepScreen.a);
    gl_FragColor = vec4(col, clamp(uWorldAlpha, 0.0, 1.0));
  }
`;

export class MultiWorld3D {
  constructor({ canvas, pinsContainer, certSrcs, worldMedia, degreeCertSrc, onObjectAction, onVideoState, onQualityChange }) {
    this.canvas = canvas;
    this.pinsContainer = pinsContainer;
    this.certSrcs = certSrcs;
    this.worldMedia = worldMedia;
    this.onObjectAction = onObjectAction;
    this.onVideoState = onVideoState;
    this.onQualityChange = onQualityChange;

    this.worlds = {};
    this.uniformsMap = {};
    this.texLoader = new THREE.TextureLoader();
    this.loadedWorlds = new Set();
    this._museumCertsLoaded = false;
    this._blankTex = new THREE.DataTexture(new Uint8Array([9, 11, 16, 255]), 1, 1);
    this._blankTex.colorSpace = THREE.SRGBColorSpace;
    this._blankTex.needsUpdate = true;
    this.targetMix = { hero: 0, ltm: 0, sutherland: 0, robowaves: 0, education: 0, jobguard: 0, expense: 0, vault: 0, museum: 0 };
    this.currMix = { hero: 0, ltm: 0, sutherland: 0, robowaves: 0, education: 0, jobguard: 0, expense: 0, vault: 0, museum: 0 };
    this.gpuFanModeIdx = 1; // 0=Idle(0.6x), 1=Load(1.5x), 2=Turbo(2.8x), 3=Paused
    this.gpuRgbMode = 0;    // 0=Crimson, 1=Emerald, 2=Amber, 3=Stealth Off
    this.ocrScanPhase = 0;
    this.ocrScanning = false;
    this.ocrPhoneAwake = 0;
    this.vaultPasskeyVerified = 0;
    this.ltmViewIdx = 0;
    this.ltmViewTarget = 0;
    this.ltmViewCurr = 0;
    this.ltmLampOff = 0;
    this.ltmLampCurr = 0;
    this.ltmBadgeSpot = 0;
    this.ltmBadgeCurr = 0;
    this.ltmFocused = false;
    this.suthViewIdx = 0;
    this.suthViewTarget = 0;
    this.suthViewCurr = 0;
    this.suthLampOff = 0;
    this.suthLampCurr = 0;
    this.suthNoteSpot = 0;
    this.suthNoteCurr = 0;
    this.suthFocused = false;
    this.roboViewIdx = 0;
    this.roboViewTarget = 0;
    this.roboViewCurr = 0;
    this.roboLampOff = 0;
    this.roboLampCurr = 0;
    this.roboNoteSpot = 0;
    this.roboNoteCurr = 0;
    this.roboFocused = false;
    this.eduLampOff = 0;
    this.eduLampCurr = 0;
    this.eduAlgoSpot = 0;
    this.eduAlgoCurr = 0;
    this.eduFocused = false;
    this.jgFocused = false;
    this.expFocused = false;
    this.vaultFocused = false;
    this.museumFocused = false;
    this.museumWallSlots = [];
    this.certTexCache = new Map();

    this.qualityPref = 'auto'; // 'auto' | '4k' | '1080p' | '320p' | '240p' | '144p'
    this.activeTier = '1080p';
    this.videoSpeed = 1.0;
    this.gpuRiskRate = 2.0;
    this.gpuPaused = false;
    this.fanAngle = 0;
    this.steamBoost = 0;
    this.monScroll = 0;
    this.monTargetScroll = 0;
    this.heroVideo = null;
    this.heroVideoTex = null;
    this.heroVideoReady = false;
    this.heroIdleVideo = null;
    this.heroIdleVideoTex = null;
    this.heroIdleVideoReady = false;
    this.heroVideoPlaying = false;
    this._heroBlobUrl = null;
    this._lastSeekTime = -1;

    this.activeKey = 'hero';
    this.freeOrbit = false;
    this.lampOn = true;
    this.isDay = false;

    this.pointer = { x: 0, y: 0 };
    this.smoothPointer = { x: 0, y: 0 };
    this.pinEls = [];
    this._projVec = new THREE.Vector3();
    this.certMeshes = [];
    this.raycaster = new THREE.Raycaster();

    this._goalPos = new THREE.Vector3();
    this._goalLook = new THREE.Vector3();
    this._lastHeroZoomCls = false;
    this._lastHidePins = false;
    this._lastSteamRate = 1.0;
    this._isLowEnd = ((navigator.hardwareConcurrency || 4) <= 4) || ((navigator.deviceMemory || 8) <= 4);
    this._perfFrames = 0;
    this._perfAccum = 0;
    this._perfDegraded = false;
    this._rafId = 0;
    this._tabHidden = false;
    this.spotUV = new THREE.Vector2(0.5, 0.5);
    this.spotTargetAmt = 0;
    this.spotAmt = 0;
    this.bridgeDive = 0;
    this.transT = 1.0;
    this.transDir = 1;
    this.prevKey = null;
    this.scrollParallax = 0;

    this._initRenderer();
    this._initScene();
    this._initDust();
    this.gltfStage = new GLTFModelStage({ scene: this.scene, renderer: this.renderer, camera: this.camera, canvas: this.canvas });
    this.activeTier = this._detectOptimalTier();
    this._buildAll6Worlds();
    this._initHeroVideo();
    this._initControls();
    this._bindPointer();
    this.setWorld('hero', true);
    this._resize();
    window.addEventListener('resize', () => this._resize());
    this._animate();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.addEventListener('visibilitychange', () => {
      this._tabHidden = document.hidden;
      if (this._tabHidden) {
        if (this.heroIdleVideo && !this.heroIdleVideo.paused) this.heroIdleVideo.pause();
        if (this.heroVideo && !this.heroVideo.paused) this.heroVideo.pause();
      } else {
        this.clock.getDelta();
        if (this.activeKey === 'hero' && this.heroIdleVideo && this.heroIdleVideoReady && this.monScroll < 0.015) {
          this.heroIdleVideo.play().catch(() => {});
        }
      }
    });
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#090b10');
    this.camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 50);
    this.camera.position.set(0, 0, 5.05);
    this.clock = new THREE.Clock();

    this.scene.add(new THREE.AmbientLight('#ffffff', 0.95));
    const certLight = new THREE.PointLight('#ffdca8', 1.6, 12);
    certLight.position.set(1.0, 1.5, 2.2);
    this.scene.add(certLight);
  }

  _initDust() {
    const count = 56;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 6.4;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 3.4;
      pos[i * 3 + 2] = 0.45 + Math.random() * 1.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: '#fde68a',
      size: 0.019,
      transparent: true,
      opacity: 0.30,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);
  }

  _detectOptimalTier() {
    if (this.qualityPref !== 'auto') return this.qualityPref;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || conn.effectiveType === 'slow-2g')) return '144p';
    if (conn && conn.effectiveType === '2g') return '240p';
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const effW = Math.round(window.innerWidth * dpr);
    const minDim = Math.min(window.innerWidth, window.innerHeight);
    if (minDim <= 200) return '144p';
    if (minDim <= 260) return '240p';
    if (minDim <= 300 && effW < 520) return '480p';
    if (minDim <= 350 && effW < 640) return '720p';
    const longSide = Math.round(Math.max(window.innerWidth, window.innerHeight) * dpr);
    if (window.innerWidth >= 1024 && longSide >= 1400 && !(conn && conn.saveData)) return '4k';
    return '1080p';
  }

  _resolveMediaUrl(baseSrc, tier) {
    // When running from static files (GitHub Pages ZIP), swap directly to assets/worlds/{tier}/file.webp!
    if (typeof baseSrc === 'string' && !baseSrc.startsWith('data:') && baseSrc.includes('assets/worlds/')) {
      return baseSrc.replace('assets/worlds/', `assets/worlds/${tier}/`);
    }
    return baseSrc;
  }

  _loadCrispTex(url, uniformsRef = null) {
    const tex = this.texLoader.load(url, (loaded) => {
      if (uniformsRef && loaded.image && loaded.image.width && loaded.image.height) {
        uniformsRef.uTexelSize.value.set(1.0 / loaded.image.width, 1.0 / loaded.image.height);
      }
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = Math.min(16, this.renderer.capabilities.getMaxAnisotropy());
    return tex;
  }

  _loadCertTex(url) {
    const tex = this.texLoader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(16, this.renderer.capabilities.getMaxAnisotropy());
    tex.minFilter = THREE.LinearMipmapNearestFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  _applyRendererTier(tier) {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const nativeDpr = window.devicePixelRatio || 1;
    const maxHeights = { '4k': 2160, '1080p': 1080, '720p': 720, '480p': 480, '320p': 320, '240p': 240, '144p': 144 };
    const targetH = maxHeights[tier] || 1080;
    const isMob = w <= 1024;
    let dpr;
    if (tier === '320p' || tier === '240p' || tier === '144p') {
      dpr = Math.max(0.25, Math.min(1.0, targetH / Math.max(h, 1)));
    } else if (tier === '480p' || tier === '720p') {
      dpr = Math.min(nativeDpr, 1.0);
    } else if (this.qualityPref === '4k') {
      // Explicit manual 4K override
      dpr = Math.min(nativeDpr, 2.0);
    } else {
      // Auto / 1080p: crisp native 1:1 pixels, never supersampling above nativeDpr!
      const cap = this._perfDegraded ? 1.0 : (this._isLowEnd || isMob ? 1.25 : 1.5);
      dpr = Math.min(nativeDpr, cap);
    }
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    const sharp = this._perfDegraded ? 0.0 : (tier === '4k' ? 1.0 : (tier === '1080p' ? 0.92 : 0.75));
    Object.values(this.uniformsMap).forEach((u) => {
      if (u.uSharpness) u.uSharpness.value = sharp;
    });
  }

  cycleQualityTier() {
    const order = ['auto', '4k', '1080p', '720p', '480p', '320p', '240p', '144p'];
    const idx = order.indexOf(this.qualityPref);
    this.qualityPref = order[(idx + 1) % order.length];
    this._syncQualityTier(true);
    return { pref: this.qualityPref, tier: this.activeTier };
  }

  _syncQualityTier(forceReload = false) {
    const nextTier = this._detectOptimalTier();
    const changed = nextTier !== this.activeTier;
    this.activeTier = nextTier;
    this._applyRendererTier(nextTier);

    if ((changed || forceReload) && Object.keys(this.uniformsMap).length) {
      Object.entries(this.uniformsMap).forEach(([k, u]) => {
        if (!this.loadedWorlds.has(k)) return;
        const m = this.worldMedia[k];
        if (!m) return;
        const urlA = this._resolveMediaUrl(m.colorA, nextTier);
        const urlB = this._resolveMediaUrl(m.colorB, nextTier);
        if (!urlA.startsWith('data:')) {
          if (!(k === 'hero' && this.heroVideoReady)) {
            u.uTexA.value = this._loadCrispTex(urlA, u);
          }
          u.uTexB.value = this._loadCrispTex(urlB);
          if (m.colorC) u.uTexC.value = this._loadCrispTex(this._resolveMediaUrl(m.colorC, nextTier));
        }
      });
      if (this.heroVideo && this.worldMedia.hero && this.worldMedia.hero.video && !this.worldMedia.hero.video.startsWith('data:')) {
        const nextVidUrl = this._resolveVideoUrl(this.worldMedia.hero.video, nextTier);
        if (this.heroVideo.dataset.tierSrc !== nextVidUrl) {
          const prevT = this.heroVideo.currentTime || 0;
          const wasPlaying = !this.heroVideo.paused;
          this.heroVideo.dataset.tierSrc = nextVidUrl;
          this.heroVideo.src = nextVidUrl;
          this.heroVideo.load();
          this.heroVideo.addEventListener('loadeddata', () => {
            if (isFinite(prevT) && this.heroVideo.duration) {
              this.heroVideo.currentTime = Math.min(prevT, Math.max(0, this.heroVideo.duration - 0.05));
            }
            if (wasPlaying) this.heroVideo.play().catch(() => {});
          }, { once: true });
        }
      }
    }
    if (typeof this.onQualityChange === 'function') {
      this.onQualityChange({ pref: this.qualityPref, tier: this.activeTier });
    }
  }

  _buildWorldStage(key) {
    const g = new THREE.Group();
    const m = this.worldMedia[key];
    const eager = key === 'hero';
    const texA = this._blankTex;
    const texB = this._blankTex;
    const texC = this._blankTex;
    const depTex = eager ? this.texLoader.load(m.depth) : this._blankTex;
    if (eager) this.loadedWorlds.add(key);

    const uniforms = {
      uTexA: { value: texA },
      uTexB: { value: texB },
      uTexC: { value: texC },
      uSteamVid: { value: this._blankTex },
      uHasSteamVid: { value: 0.0 },
      uLtmView: { value: 0.0 },
      uLtmLampOff: { value: 0.0 },
      uLtmBadgeSpot: { value: 0.0 },
      uSuthView: { value: 0.0 },
      uSuthLampOff: { value: 0.0 },
      uSuthNoteSpot: { value: 0.0 },
      uRoboView: { value: 0.0 },
      uRoboLampOff: { value: 0.0 },
      uRoboNoteSpot: { value: 0.0 },
      uEduLampOff: { value: 0.0 },
      uEduAlgoSpot: { value: 0.0 },
      uWorldId: { value: WORLD_INDEX[key] || 0 },
      uTime: { value: 0.0 },
      uDepth: { value: depTex },
      uDispScale: { value: 0.40 },
      uMix: { value: this.currMix[key] || 0.0 },
      uFanAngle: { value: 0.0 },
      uSteamBoost: { value: 0.0 },
      uCalc: { value: 0.0 },
      uMonZoom: { value: 0.0 },
      uRgbMode: { value: 0.0 },
      uScanPhase: { value: 0.0 },
      uPhoneAwake: { value: 0.0 },
      uPasskeyState: { value: 0.0 },
      uExposure: { value: 1.0 },
      uDaylight: { value: 0.0 },
      uLightUV: { value: new THREE.Vector2(0.5, 0.5) },
      uSpotUV: { value: new THREE.Vector2(0.5, 0.5) },
      uSpotAmt: { value: 0.0 },
      uWorldAlpha: { value: 1.0 },
      uWarp: { value: 0.0 },
      uTexelSize: { value: new THREE.Vector2(1.0 / 1920.0, 1.0 / 1080.0) },
      uSharpness: { value: 1.05 },
    };
    this.uniformsMap[key] = uniforms;
    if (eager) {
      uniforms.uTexA.value = this._loadCrispTex(this._resolveMediaUrl(m.colorA, this.activeTier), uniforms);
      uniforms.uTexB.value = this._loadCrispTex(this._resolveMediaUrl(m.colorB, this.activeTier));
      uniforms.uTexC.value = m.colorC ? this._loadCrispTex(this._resolveMediaUrl(m.colorC, this.activeTier)) : uniforms.uTexA.value;
    }

    const geo = new THREE.PlaneGeometry(6.8, 3.825, 36, 20);
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERT_SHADER,
      fragmentShader: FRAG_SHADER,
      transparent: true,
      depthWrite: false,
    });
    g.add(new THREE.Mesh(geo, mat));
    return g;
  }

  _buildAll6Worlds() {
    ['hero', 'ltm', 'sutherland', 'robowaves', 'education', 'jobguard', 'expense', 'vault', 'museum'].forEach((k) => {
      const g = this._buildWorldStage(k);
      this.worlds[k] = g;
      this.scene.add(g);
    });

    // WORLD 6: 3 Real 1.41:1 Verified Certificates in Brushed-Brass 3D Frames under the 3 Brass Sconces
    const brassMat = new THREE.MeshStandardMaterial({ color: '#c8a35a', roughness: 0.24, metalness: 0.88 });
    const slots = [
      { x: -0.08, y: 0.56, z: 0.22, ry: 0.06, idx: 0 },
      { x: 1.02,  y: 0.62, z: 0.20, ry: 0.02, idx: 1 },
      { x: 2.12,  y: 0.68, z: 0.22, ry: -0.04, idx: 3 },
    ];
    slots.forEach((s) => {
      const fg = new THREE.Group();
      fg.position.set(s.x, s.y, s.z);
      fg.rotation.y = s.ry;
      const fw = 0.94, fh = fw / 1.41;
      const frame = new THREE.Mesh(new RoundedBoxGeometry(fw, fh, 0.032, 3, 0.008), brassMat);
      fg.add(frame);
      const tex = this._blankTex;
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(fw - 0.045, fh - 0.045),
        new THREE.MeshBasicMaterial({ map: tex, color: '#cfc8ba' })
      );
      art.position.z = 0.018;
      art.userData.certIdx = s.idx;
      frame.userData.certIdx = s.idx;
      this.certMeshes.push(art, frame);
      this.museumWallSlots.push({ art, frame });
      fg.add(art);
      this.worlds.museum.add(fg);
    });
  }

  _evictDistantWorlds(activeKey) {
    const actIdx = WORLD_INDEX[activeKey] ?? 0;
    for (const k of Array.from(this.loadedWorlds)) {
      if (k === 'hero' || k === activeKey || k === this.prevKey) continue;
      const idx = WORLD_INDEX[k] ?? 0;
      if (Math.abs(idx - actIdx) >= 3) {
        const u = this.uniformsMap[k];
        if (u) {
          ['uTexA', 'uTexB', 'uTexC', 'uDepth'].forEach((prop) => {
            const tex = u[prop]?.value;
            if (tex && tex !== this._blankTex && typeof tex.dispose === 'function') {
              tex.dispose();
            }
            if (u[prop]) u[prop].value = this._blankTex;
          });
        }
        this.loadedWorlds.delete(k);
      }
    }
  }

  _ensureWorldTextures(key) {
    if (!key || this.loadedWorlds.has(key)) return;
    const u = this.uniformsMap[key];
    const m = this.worldMedia[key];
    if (!u || !m) return;
    this.loadedWorlds.add(key);
    const texA = this._loadCrispTex(this._resolveMediaUrl(m.colorA, this.activeTier), u);
    const texB = this._loadCrispTex(this._resolveMediaUrl(m.colorB, this.activeTier));
    const texC = m.colorC ? this._loadCrispTex(this._resolveMediaUrl(m.colorC, this.activeTier)) : texA;
    const depTex = this.texLoader.load(m.depth);
    u.uTexA.value = texA;
    u.uTexB.value = texB;
    u.uTexC.value = texC;
    u.uDepth.value = depTex;

    if (key === 'museum' && !this._museumCertsLoaded) {
      this._museumCertsLoaded = true;
      this.museumWallSlots.forEach((slot) => {
        const idx = slot.art.userData.certIdx;
        const src = this.certSrcs[idx];
        if (!src) return;
        const tex = this._loadCertTex(src);
        this.certTexCache.set(src, tex);
        slot.art.material.map = tex;
        slot.art.material.emissiveMap = tex;
        slot.art.material.needsUpdate = true;
      });
    }
  }

  _rebuildPinsForWorld(key) {
    if (!this.pinsContainer) return;
    this.pinsContainer.innerHTML = '';
    this.pinEls = [];
    const list = WORLD_HOTSPOTS[key] || [];
    list.forEach((h) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `obj-pin ${h.cls || ''}`.trim();
      btn.dataset.pinId = h.id;
      btn.innerHTML = `<span class="obj-pin-dot" aria-hidden="true"></span><span class="obj-pin-lbl">${h.label}</span>`;
      btn.addEventListener('pointerenter', () => {
        this.spotUV.set(h.uv[0], h.uv[1]);
        this.spotTargetAmt = 0.72;
      });
      btn.addEventListener('pointerleave', () => {
        this.spotTargetAmt = 0;
      });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.spotUV.set(h.uv[0], h.uv[1]);
        this.spotTargetAmt = 0.65;
        setTimeout(() => { this.spotTargetAmt = 0; }, 850);
        if (typeof this.onObjectAction === 'function') this.onObjectAction(h.id);
      });
      this.pinsContainer.appendChild(btn);
      if (key === 'museum' && h.id.startsWith('slot_') && this.museumWallLabels) {
        const si = Number(h.id.split('_')[1]);
        const lblEl = btn.querySelector('.obj-pin-lbl');
        if (lblEl && this.museumWallLabels[si]) lblEl.textContent = this.museumWallLabels[si];
      }
      this.pinEls.push({ el: btn, vec: new THREE.Vector3(...h.pos), halfW: 52, vis: true, lx: -9999, ly: -9999 });
    });
    // Measure pin widths once after append (zero per-frame layout reflow!)
    requestAnimationFrame(() => {
      this.pinEls.forEach((p) => { p.halfW = Math.max(36, (p.el.offsetWidth || 90) * 0.5); });
    });
  }

  _projectPins() {
    if (!this.pinEls.length) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const zoomedAway = this.activeKey === 'hero' && this.monScroll > 0.12;
    for (let i = 0; i < this.pinEls.length; i++) {
      const p = this.pinEls[i];
      this._projVec.copy(p.vec).project(this.camera);
      const x = (this._projVec.x * 0.5 + 0.5) * w;
      const y = (-this._projVec.y * 0.5 + 0.5) * h;
      const inBounds = !zoomedAway && this._projVec.z < 1 && x > 20 && x < w - 20 && y > 56 && y < h - 50;
      if (inBounds !== p.vis) {
        p.vis = inBounds;
        p.el.style.display = inBounds ? 'inline-flex' : 'none';
      }
      if (inBounds) {
        const hw = Math.min(p.halfW, w * 0.45);
        const cx = Math.max(hw + 8, Math.min(w - hw - 8, x));
        if (Math.abs(cx - p.lx) > 0.35 || Math.abs(y - p.ly) > 0.35) {
          p.lx = cx;
          p.ly = y;
          p.el.style.transform = `translate3d(${cx.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      }
    }
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = false;
    this.controls.enabled = false;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 6.2;
    this.controls.minAzimuthAngle = -0.52;
    this.controls.maxAzimuthAngle = 0.52;
    this.controls.minPolarAngle = Math.PI * 0.36;
    this.controls.maxPolarAngle = Math.PI * 0.64;
    this.controls.target.set(0, 0, 0);
  }

  _bindPointer() {
    window.addEventListener('pointermove', (e) => {
      if (this.freeOrbit) return;
      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });

    this.canvas.addEventListener('click', (e) => {
      if (this.activeKey === 'hero' && this.worlds.hero) {
        const ndc = new THREE.Vector2(
          (e.clientX / window.innerWidth) * 2 - 1,
          -(e.clientY / window.innerHeight) * 2 + 1
        );
        this.raycaster.setFromCamera(ndc, this.camera);
        const hits = this.raycaster.intersectObjects(this.worlds.hero.children, false);
        if (hits.length && hits[0].uv) {
          const { x: u, y: v } = hits[0].uv;
          if (u > 0.60 && u < 0.98 && v > 0.46 && v < 0.83) {
            if (typeof this.onObjectAction === 'function') this.onObjectAction('monitor');
            return;
          }
        }
      }
      if (this.activeKey === 'ltm' && this.worlds.ltm) {
        const ndc = new THREE.Vector2(
          (e.clientX / window.innerWidth) * 2 - 1,
          -(e.clientY / window.innerHeight) * 2 + 1
        );
        this.raycaster.setFromCamera(ndc, this.camera);
        const hits = this.raycaster.intersectObjects(this.worlds.ltm.children, false);
        if (hits.length && hits[0].uv) {
          const { x: u, y: v } = hits[0].uv;
          if (u > 0.32 && u < 0.68 && v > 0.46 && v < 0.82) {
            if (typeof this.onObjectAction === 'function') this.onObjectAction('ltm_arch');
            return;
          }
        }
      }
      if (this.activeKey !== 'museum' || !this.certMeshes.length) return;
      const ndc = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hits = this.raycaster.intersectObjects(this.certMeshes, false);
      if (hits.length && hits[0].object.userData.certIdx !== undefined) {
        if (typeof this.onObjectAction === 'function') {
          this.onObjectAction(`cert_${hits[0].object.userData.certIdx}`);
        }
      }
    });
  }

  _resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this._syncQualityTier(false);
    this.camera.aspect = w / Math.max(h, 1);
    const isPortCanvas = (w / Math.max(h, 1)) < 0.95;
    this.camera.fov = isPortCanvas ? 44 : 36;
    this.camera.updateProjectionMatrix();
    this.setWorld(this.activeKey, true);
  }

  setBridgeDive(v) {
    this.bridgeDive = Math.max(0, Math.min(1, Number(v) || 0));
  }

  setWorld(key, instant = false) {
    const oldKey = this.activeKey;
    const changed = oldKey !== key || !this.pinEls.length;
    this.activeKey = key;
    this.spotTargetAmt = 0;
    if (key !== 'hero') document.body.classList.remove('hero-mon-zoomed');

    if (!instant && oldKey && oldKey !== key && this.worlds[oldKey]) {
      this.prevKey = oldKey;
      this.transT = 0.0;
      this.transDir = (WORLD_INDEX[key] ?? 0) >= (WORLD_INDEX[oldKey] ?? 0) ? 1 : -1;
      Object.entries(this.worlds).forEach(([k, grp]) => {
        const show = (k === key || k === oldKey);
        grp.visible = show;
        grp.renderOrder = k === oldKey ? 2 : 1;
        if (!show) {
          grp.position.set(0, 0, 0);
          grp.scale.set(1, 1, 1);
          if (this.uniformsMap[k]) { this.uniformsMap[k].uWorldAlpha.value = 0.0; this.uniformsMap[k].uWarp.value = 0.0; }
        }
      });
    } else {
      this.prevKey = null;
      this.transT = 1.0;
      Object.entries(this.worlds).forEach(([k, grp]) => {
        const isAct = (k === key);
        grp.visible = isAct;
        grp.position.set(0, 0, 0);
        grp.scale.set(1, 1, 1);
        if (this.uniformsMap[k]) {
          this.uniformsMap[k].uWorldAlpha.value = isAct ? 1.0 : 0.0;
          this.uniformsMap[k].uWarp.value = 0.0;
        }
      });
    }
    this._ensureWorldTextures(key);
    this._evictDistantWorlds(key);
    const wList = ['hero', 'ltm', 'sutherland', 'robowaves', 'education', 'jobguard', 'expense', 'vault', 'museum'];
    const nextW = wList[wList.indexOf(key) + 1];
    if (nextW && key !== 'hero') {
      setTimeout(() => this._ensureWorldTextures(nextW), 300);
    }
    if (changed) this._rebuildPinsForWorld(key);
    if (this.gltfStage) this.gltfStage.setActiveWorld(key);

    const cw = this.canvas.clientWidth || window.innerWidth;
    const ch = this.canvas.clientHeight || window.innerHeight;
    const aspect = cw / Math.max(ch, 1);
    const isPortrait = aspect < 0.92;
    const isPhonePort = aspect < 0.65;
    const isFoldSq = aspect >= 0.92 && aspect <= 1.22 && window.innerWidth <= 1024;
    // Per-world focal framing for full-screen mobile/tablet so every monitor, certificate & OLED is LARGE & READABLE!
    const mobileFocus = {
      hero:       { x:  1.48, w: 3.55 },
      ltm:        { x:  0.05, w: 4.10 },
      sutherland: { x:  0.14, w: 4.10 },
      robowaves:  { x:  0.00, w: 4.90 },
      education:  { x: -0.78, w: 4.15 },
      jobguard:   { x:  1.15, w: 4.05 },
      expense:    { x: -0.92, w: 4.15 },
      vault:      { x:  1.25, w: 4.05 },
      museum:     { x:  1.00, w: 4.30 },
    };
    const fovRad = (this.camera.fov * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const maxZForHeight = (3.825 * 0.48) / tanHalf;
    const maxZForWidth = (6.8 * 0.48) / (tanHalf * aspect);
    const containZForH = (3.825 * 0.505) / tanHalf;
    const containZForW = (6.8 * 0.505) / (tanHalf * aspect);
    this.fullScreenZ = Math.max(containZForH, containZForW);

    let baseZ, tx, ty;
    if (isPortrait) {
      const f = mobileFocus[key] || { x: 0, w: 4.4 };
      // Phones frame the readable focal monitor/certificate large; portrait tablets show rich wide stage
      const targetW = isPhonePort ? f.w : Math.min(6.45, f.w * 1.38);
      baseZ = (targetW * 0.5) / (tanHalf * aspect);
      const visH = 2.0 * baseZ * tanHalf;
      // Center the 3D studio cleanly in the unobstructed upper 80% above the slim bottom peek bar
      ty = -visH * 0.085;
      const maxShift = Math.max(0, (6.8 - targetW) * 0.5);
      tx = Math.max(-maxShift, Math.min(maxShift, isPhonePort ? f.x : f.x * 0.55));
    } else if (isFoldSq) {
      baseZ = Math.min(4.85, maxZForHeight, maxZForWidth);
      tx = ((mobileFocus[key]?.x) || 0) * 0.25;
      ty = -0.10;
    } else {
      baseZ = Math.min(5.05, maxZForHeight, maxZForWidth);
      tx = 0;
      ty = 0;
    }

    this.basePos = new THREE.Vector3(tx, ty, baseZ);
    this.baseLook = new THREE.Vector3(tx, ty, 0);

    if (instant) {
      this.camera.position.copy(this.basePos);
      this.controls.target.copy(this.baseLook);
      this.camera.lookAt(this.baseLook);
    }
    this._emitVideoState();
  }

  setFreeOrbit(enabled) {
    this.freeOrbit = enabled;
    this.controls.enabled = enabled;
    document.body.classList.toggle('orbit-free', enabled);
  }

  setLighting({ lampOn, isDay }) {
    this.lampOn = lampOn;
    this.isDay = isDay;
    const off = lampOn ? 0 : 1;
    // Sync World 1 lamp swap + Worlds 2–5 dedicated desk-lamp shaders
    this.targetMix.hero = off;
    this.ltmLampOff = off;
    this.suthLampOff = off;
    this.roboLampOff = off;
    this.eduLampOff = off;
    const deskWorlds = new Set(['hero', 'ltm', 'sutherland', 'robowaves', 'education']);
    Object.entries(this.uniformsMap).forEach(([k, u]) => {
      u.uDaylight.value = isDay ? 0.85 : 0.0;
      if (isDay) {
        u.uExposure.value = 1.15;
      } else if (lampOn) {
        u.uExposure.value = 1.04;
      } else {
        // Worlds 1–5 have dedicated lamp-off shaders/textures; Worlds 6–9 dim overhead studio light clearly
        u.uExposure.value = deskWorlds.has(k) ? 0.94 : 0.66;
      }
    });
  }

  setCareerSpot(on) { this.targetMix.career = on ? 1.0 : 0.0; }

  setJobGuardRisk(risk) {
    
    const isScam = risk >= 55;
    this.targetMix.jobguard = isScam ? 0.0 : 1.0;
    this.gpuRiskRate = isScam ? 2.1 : 0.75;
    this._emitVideoState();
  }

  cycleGpuFanMode() {
    const modes = [
      { label: 'Idle · 0.6× RPM', rate: 0.6, paused: false },
      { label: 'Load · 1.5× RPM', rate: 1.5, paused: false },
      { label: 'Turbo · 2.8× RPM', rate: 2.8, paused: false },
      { label: 'Fans Paused · 0 RPM', rate: 0.0, paused: true },
    ];
    this.gpuFanModeIdx = (this.gpuFanModeIdx + 1) % modes.length;
    const m = modes[this.gpuFanModeIdx];
    this.gpuRiskRate = m.rate;
    this.gpuPaused = m.paused;
    this._emitVideoState();
    return m.label;
  }

  cycleGpuRgbMode() {
    const names = ['Crimson Threat LED', 'Emerald Safe LED', 'Amber Watch LED', 'Stealth LED OFF'];
    this.gpuRgbMode = (this.gpuRgbMode + 1) % 4;
    if (this.uniformsMap.jobguard) this.uniformsMap.jobguard.uRgbMode.value = this.gpuRgbMode;
    this.targetMix.jobguard = (this.gpuRgbMode === 1) ? 1.0 : 0.0;
    return names[this.gpuRgbMode];
  }

  triggerOcrScanBeam() {
    this.ocrScanPhase = 0.001;
    this.ocrScanning = true;
  }

  toggleOcrPhone() {
    this.ocrPhoneAwake = this.ocrPhoneAwake > 0.5 ? 0.0 : 1.0;
    if (this.uniformsMap.expense) this.uniformsMap.expense.uPhoneAwake.value = this.ocrPhoneAwake;
    return this.ocrPhoneAwake > 0.5;
  }

  toggleVaultPasskey() {
    this.vaultPasskeyVerified = this.vaultPasskeyVerified > 0.5 ? 0.0 : 1.0;
    if (this.uniformsMap.vault) this.uniformsMap.vault.uPasskeyState.value = this.vaultPasskeyVerified;
    return this.vaultPasskeyVerified > 0.5;
  }

  toggleSafeDoor() {
    this.targetMix.vault = this.targetMix.vault > 0.5 ? 0.0 : 1.0;
    return this.targetMix.vault > 0.5;
  }

  toggleWorldSpotlight(key) {
    if (this.targetMix[key] !== undefined) {
      this.targetMix[key] = this.targetMix[key] > 0.5 ? 0.0 : 1.0;
      return this.targetMix[key] > 0.5;
    }
    return false;
  }

  setLtmView(idx) {
    const names = ['Enterprise Microservices', 'CI/CD Production Pipeline', 'Live Cluster Telemetry'];
    this.ltmViewIdx = ((idx % 3) + 3) % 3;
    this.ltmViewTarget = this.ltmViewIdx;
    return { idx: this.ltmViewIdx, label: names[this.ltmViewIdx] };
  }

  cycleLtmView() {
    return this.setLtmView(this.ltmViewIdx + 1);
  }

  toggleLtmLamp() {
    this.ltmLampOff = this.ltmLampOff > 0.5 ? 0.0 : 1.0;
    return this.ltmLampOff < 0.5;
  }

  toggleLtmBadgeSpot() {
    this.ltmBadgeSpot = this.ltmBadgeSpot > 0.5 ? 0.0 : 1.0;
    return this.ltmBadgeSpot > 0.5;
  }

  toggleLtmFocus() {
    this.ltmFocused = !this.ltmFocused;
    return this.ltmFocused;
  }

  setSuthView(idx) {
    const names = ['Amazon Retail Live Chat Queue', 'SLA & Escalation Board', 'Non-Voice Shift Analytics'];
    this.suthViewIdx = ((idx % 3) + 3) % 3;
    this.suthViewTarget = this.suthViewIdx;
    return { idx: this.suthViewIdx, label: names[this.suthViewIdx] };
  }

  cycleSuthView() {
    return this.setSuthView(this.suthViewIdx + 1);
  }

  toggleSuthLamp() {
    this.suthLampOff = this.suthLampOff > 0.5 ? 0.0 : 1.0;
    return this.suthLampOff < 0.5;
  }

  toggleSuthNoteSpot() {
    this.suthNoteSpot = this.suthNoteSpot > 0.5 ? 0.0 : 1.0;
    return this.suthNoteSpot > 0.5;
  }

  toggleSuthFocus() {
    this.suthFocused = !this.suthFocused;
    return this.suthFocused;
  }

  setRoboView(idx) {
    const names = ['OrderService.java (SOLID & REST)', 'StreamPipeline.java (Stream & Optional)', 'OrderServiceTest.java (18/18 JUnit 5 Pass)'];
    this.roboViewIdx = ((idx % 3) + 3) % 3;
    this.roboViewTarget = this.roboViewIdx;
    return { idx: this.roboViewIdx, label: names[this.roboViewIdx] };
  }

  cycleRoboView() { return this.setRoboView(this.roboViewIdx + 1); }
  toggleRoboLamp() { this.roboLampOff = this.roboLampOff > 0.5 ? 0.0 : 1.0; return this.roboLampOff < 0.5; }
  toggleRoboNoteSpot() { this.roboNoteSpot = this.roboNoteSpot > 0.5 ? 0.0 : 1.0; return this.roboNoteSpot > 0.5; }
  toggleRoboFocus() { this.roboFocused = !this.roboFocused; return this.roboFocused; }
  toggleEduLamp() { this.eduLampOff = this.eduLampOff > 0.5 ? 0.0 : 1.0; return this.eduLampOff < 0.5; }
  toggleEduAlgoSpot() { this.eduAlgoSpot = this.eduAlgoSpot > 0.5 ? 0.0 : 1.0; return this.eduAlgoSpot > 0.5; }
  toggleEduFocus() { this.eduFocused = !this.eduFocused; return this.eduFocused; }
  toggleJobGuardFocus() { this.jgFocused = !this.jgFocused; return this.jgFocused; }
  toggleVaultFocus() { this.vaultFocused = !this.vaultFocused; return this.vaultFocused; }
  toggleMuseumFocus() {
    this.museumFocused = !this.museumFocused;
    if (this.museumFocused) this.setMuseumPhoneAwake(true);
    return this.museumFocused;
  }
  setMuseumWallCerts(indices, labels = []) {
    if (!this.museumWallSlots?.length || !indices?.length) return;
    this.museumWallIndices = indices.slice(0, 3);
    this.museumWallLabels = labels.slice(0, 3);
    this.museumWallSlots.forEach((slot, i) => {
      const idx = indices[i % indices.length];
      const src = this.certSrcs[idx];
      if (!src) return;
      let tex = this.certTexCache.get(src);
      if (!tex) {
        tex = this._loadCertTex(src);
        this.certTexCache.set(src, tex);
      }
      slot.art.material.map = tex;
      slot.art.material.emissiveMap = tex;
      slot.art.material.needsUpdate = true;
      slot.art.userData.certIdx = idx;
      slot.frame.userData.certIdx = idx;
      const pinEl = this.pinsContainer?.querySelector(`[data-pin-id="slot_${i}"] .obj-pin-lbl`);
      if (pinEl && labels[i]) pinEl.textContent = labels[i];
    });
  }
  toggleExpenseFocus() {
    this.expFocused = !this.expFocused;
    if (this.expFocused) {
      this.ocrPhoneAwake = 1.0;
      if (this.uniformsMap.expense) this.uniformsMap.expense.uPhoneAwake.value = 1.0;
    }
    return this.expFocused;
  }

  setOCRProfile(key) {
    if (key === 'cloud') {
      this.targetMix.expense = 0.0;
    } else {
      this.currMix.expense = 0.0;
      this.targetMix.expense = 1.0;
      this.ocrPhoneAwake = 1.0;
      if (this.uniformsMap.expense) this.uniformsMap.expense.uPhoneAwake.value = 1.0;
    }
  }

  setVaultUnlocked(ok) { this.targetMix.vault = ok ? 1.0 : 0.0; }
  setMuseumPhoneAwake(on) { this.targetMix.museum = on ? 1.0 : 0.0; }
  burstSteam() { this.steamBoost = 1.0; }
  pulseCalc() { this.calcPulse = 1.0; }

  scrubActiveVideo(norm01) {
    const k = this.activeKey;
    const n = Math.max(0, Math.min(1, norm01));
    if (k === 'hero' && this.heroVideoReady) {
      this.heroVideoPlaying = false;
      if (!this.heroVideo.paused) this.heroVideo.pause();
      this.monScroll = n;
      this.monTargetScroll = n;
      this._seekHeroVideo(n);
      this._emitVideoState();
      return;
    }
    this.currMix[k] = n;
    this.targetMix[k] = n;
    if (this.uniformsMap[k]) this.uniformsMap[k].uMix.value = n;
    if (k === 'jobguard') this.gpuRiskRate = 2.2 - n * 1.45;
    this._emitVideoState();
  }

  toggleActiveVideoPlay() {
    const k = this.activeKey;
    if (k === 'hero' && this._ensureHeroVideoLoaded) this._ensureHeroVideoLoaded();
    if (k === 'hero' && this.heroVideoReady) {
      if (this.heroVideo.paused) {
        if (this.heroVideo.currentTime >= (this.heroVideo.duration || 5) - 0.12) {
          this.heroVideo.currentTime = 0;
        }
        this.heroVideo.playbackRate = this.videoSpeed;
        this.heroVideo.play().catch(() => {});
        this.heroVideoPlaying = true;
      } else {
        this.heroVideo.pause();
        this.heroVideoPlaying = false;
      }
      this._emitVideoState();
      return this.heroVideoPlaying;
    }
    if (k === 'jobguard') {
      this.gpuPaused = !this.gpuPaused;
      this._emitVideoState();
      return !this.gpuPaused;
    }
    this.targetMix[k] = this.targetMix[k] > 0.5 ? 0.0 : 1.0;
    this._emitVideoState();
    return true;
  }

  cycleVideoSpeed() {
    const speeds = [0.5, 1.0, 2.0];
    const idx = speeds.indexOf(this.videoSpeed);
    this.videoSpeed = speeds[(idx + 1) % speeds.length];
    if (this.heroVideo) this.heroVideo.playbackRate = this.videoSpeed;
    this._emitVideoState();
    return this.videoSpeed;
  }

  _emitVideoState() {
    if (typeof this.onVideoState !== 'function') return;
    const k = this.activeKey;
    const isLoop = k === 'jobguard';
    const labels = {
      hero: 'Screen Video MP4',
      ltm: 'LTM Studio',
      sutherland: 'Non-Voice Desk',
      robowaves: 'Java Notes',
      education: 'B.E. Honors',
      jobguard: 'GPU Fans Live',
      expense: 'Live Scanner',
      vault: 'Safe Door',
      museum: 'Phone Wake',
    };
    const progress = (k === 'hero' && this.heroVideoReady && this.heroVideo.duration)
      ? Math.max(0, Math.min(1, this.heroVideo.currentTime / this.heroVideo.duration))
      : (this.currMix[k] || 0);
    const rate = isLoop ? (this.gpuRiskRate * this.videoSpeed) : this.videoSpeed;
    const playing = k === 'hero'
      ? (this.heroVideoReady && !this.heroVideo.paused)
      : (isLoop ? !this.gpuPaused : (Math.abs(this.targetMix[k] - this.currMix[k]) > 0.01));
    this.onVideoState({ key: k, mode: isLoop ? 'loop' : 'scrub', label: labels[k] || 'Live', progress, rate, speed: this.videoSpeed, playing });
  }

  _resolveVideoUrl(baseSrc, tier) {
    if (typeof baseSrc !== 'string') return '';
    if (baseSrc.startsWith('data:video/')) {
      if (!this._heroBlobUrl) {
        const b64 = baseSrc.split(',')[1] || '';
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const blob = new Blob([bytes], { type: 'video/mp4' });
        this._heroBlobUrl = URL.createObjectURL(blob);
      }
      return this._heroBlobUrl;
    }
    if (baseSrc.includes('assets/videos/')) {
      return baseSrc.replace('assets/videos/', `assets/videos/${tier}/`);
    }
    return baseSrc;
  }

  _initHeroVideo() {
    const m = this.worldMedia && this.worldMedia.hero;
    if (!m || !m.video) return;
    const vidUrl = this._resolveVideoUrl(m.video, this.activeTier);
    const vid = document.createElement('video');
    vid.muted = true;
    vid.playsInline = true;
    vid.loop = true;
    vid.preload = 'none';
    vid.crossOrigin = 'anonymous';
    vid.dataset.tierSrc = vidUrl;
    this._heroVidLoaded = false;
    this._ensureHeroVideoLoaded = () => {
      if (this._heroVidLoaded || !this.heroVideo) return;
      this._heroVidLoaded = true;
      this.heroVideo.src = this.heroVideo.dataset.tierSrc || vidUrl;
      this.heroVideo.load();
    };

    const vtex = new THREE.VideoTexture(vid);
    vtex.colorSpace = THREE.SRGBColorSpace;
    vtex.minFilter = THREE.LinearFilter;
    vtex.magFilter = THREE.LinearFilter;
    vtex.anisotropy = Math.min(16, this.renderer.capabilities.getMaxAnisotropy());
    vtex.generateMipmaps = false;

    this.heroVideo = vid;
    this.heroVideoTex = vtex;

    const onReady = () => {
      this.heroVideoReady = true;
      if (this.uniformsMap.hero) {
        if (!this.heroStaticTexA) this.heroStaticTexA = this.uniformsMap.hero.uTexA.value;
        if (this.monScroll >= 0.015) this.uniformsMap.hero.uTexA.value = vtex;
      }
      this._seekHeroVideo(this.monScroll);
      vtex.needsUpdate = true;
      this._emitVideoState();
    };

    vid.addEventListener('loadeddata', onReady, { once: true });
    this._pendingSeekNorm = null;
    vid.addEventListener('seeked', () => {
      if (this.heroVideoTex) this.heroVideoTex.needsUpdate = true;
      if (this._pendingSeekNorm !== null) {
        const next = this._pendingSeekNorm;
        this._pendingSeekNorm = null;
        this._seekHeroVideo(next);
      }
    });
    // Defer hero scroll video download until user scrolls/focuses monitor (saves 3.5+ MB on initial load)

    // Real looping MP4 VideoTexture for idle World 1 desk (100% video-driven coffee steam)
    if (m.idleVideo) {
      const idleVid = document.createElement('video');
      idleVid.muted = true;
      idleVid.playsInline = true;
      idleVid.loop = true;
      idleVid.autoplay = true;
      idleVid.preload = 'auto';
      idleVid.crossOrigin = 'anonymous';
      idleVid.src = m.idleVideo;

      const idleTex = new THREE.VideoTexture(idleVid);
      idleTex.colorSpace = THREE.SRGBColorSpace;
      idleTex.minFilter = THREE.LinearFilter;
      idleTex.magFilter = THREE.LinearFilter;
      idleTex.anisotropy = Math.min(16, this.renderer.capabilities.getMaxAnisotropy());
      idleTex.generateMipmaps = false;

      this.heroIdleVideo = idleVid;
      this.heroIdleVideoTex = idleTex;

      idleVid.addEventListener('loadeddata', () => {
        this.heroIdleVideoReady = true;
        idleVid.play().catch(() => {});
        if (this.uniformsMap.hero) {
          this.uniformsMap.hero.uSteamVid.value = idleTex;
          this.uniformsMap.hero.uHasSteamVid.value = 1.0;
        }
      }, { once: true });
      idleVid.load();
    }
  }

  _seekHeroVideo(norm01) {
    if (!this.heroVideoReady || !this.heroVideo || !isFinite(this.heroVideo.duration) || this.heroVideo.duration <= 0) return;
    const clamped = Math.max(0, Math.min(1, norm01));
    const targetT = clamped * Math.max(0, this.heroVideo.duration - 0.04);
    if (this.heroVideo.seeking) {
      this._pendingSeekNorm = clamped;
      return;
    }
    if (Math.abs(targetT - this._lastSeekTime) > 0.032) {
      this._lastSeekTime = targetT;
      try {
        this.heroVideo.currentTime = targetT;
      } catch (_) {}
    }
  }

  scrollMonitor(delta01 = null) {
    if ((delta01 === null || delta01 > 0.01) && this._ensureHeroVideoLoaded) this._ensureHeroVideoLoaded();
    if (this.heroVideo && !this.heroVideo.paused) {
      this.heroVideo.pause();
      this.heroVideoPlaying = false;
    }
    if (delta01 === null) {
      if (this.monTargetScroll < 0.25) this.monTargetScroll = 0.42;
      else if (this.monTargetScroll < 0.85) this.monTargetScroll = 1.0;
      else this.monTargetScroll = 0.0;
    } else {
      this.monTargetScroll = Math.max(0, Math.min(1, delta01));
    }
  }

  updateClock() {}

  _animate() {
    this._rafId = requestAnimationFrame(() => this._animate());
    if (this._tabHidden) return;
    const rawDt = Math.min(this.clock.getDelta(), 0.15);
    const t = this.clock.elapsedTime;

    // Auto-adaptive performance guard for low-end laptops/phones: if avg frame > 32ms (< 31 FPS), step down DPR & disable dust/CAS
    if (!this._perfDegraded && rawDt > 0.004 && rawDt < 0.14) {
      this._perfFrames++;
      this._perfAccum += rawDt;
      if (this._perfFrames >= 40) {
        const avgMs = (this._perfAccum / this._perfFrames) * 1000;
        if (avgMs > 32) {
          this._perfDegraded = true;
          if (this.dustPoints) this.dustPoints.visible = false;
          this._applyRendererTier(this.activeTier);
        }
        this._perfFrames = 0;
        this._perfAccum = 0;
      }
    }

    this.smoothPointer.x += (this.pointer.x - this.smoothPointer.x) * Math.min(1, rawDt * 5.0);
    this.smoothPointer.y += (this.pointer.y - this.smoothPointer.y) * Math.min(1, rawDt * 5.0);
    this.spotAmt += (this.spotTargetAmt - this.spotAmt) * Math.min(1, rawDt * 6.5);
    if (this.calcPulse > 0) this.calcPulse = Math.max(0, this.calcPulse - rawDt * 0.4);
    if (this.steamBoost > 0) this.steamBoost = Math.max(0, this.steamBoost - rawDt * 0.45);
    this.ltmViewCurr += (this.ltmViewTarget - this.ltmViewCurr) * Math.min(1, rawDt * 7.5);
    this.ltmLampCurr += (this.ltmLampOff - this.ltmLampCurr) * Math.min(1, rawDt * 6.0);
    this.ltmBadgeCurr += (this.ltmBadgeSpot - this.ltmBadgeCurr) * Math.min(1, rawDt * 6.0);
    this.suthViewCurr += (this.suthViewTarget - this.suthViewCurr) * Math.min(1, rawDt * 7.5);
    this.suthLampCurr += (this.suthLampOff - this.suthLampCurr) * Math.min(1, rawDt * 6.0);
    this.suthNoteCurr += (this.suthNoteSpot - this.suthNoteCurr) * Math.min(1, rawDt * 6.0);
    this.roboViewCurr += (this.roboViewTarget - this.roboViewCurr) * Math.min(1, rawDt * 7.5);
    this.roboLampCurr += (this.roboLampOff - this.roboLampCurr) * Math.min(1, rawDt * 6.0);
    this.roboNoteCurr += (this.roboNoteSpot - this.roboNoteCurr) * Math.min(1, rawDt * 6.0);
    this.eduLampCurr += (this.eduLampOff - this.eduLampCurr) * Math.min(1, rawDt * 6.0);
    this.eduAlgoCurr += (this.eduAlgoSpot - this.eduAlgoCurr) * Math.min(1, rawDt * 6.0);
    if (this.ocrScanning) {
      this.ocrScanPhase += rawDt * 0.95;
      if (this.ocrScanPhase >= 1.0) { this.ocrScanPhase = 0.0; this.ocrScanning = false; }
    }

    if (!this.gpuPaused) {
      this.fanAngle = (this.fanAngle + rawDt * 6.8 * this.gpuRiskRate * this.videoSpeed) % (Math.PI * 2);
    }

    const lightU = this.smoothPointer.x * 0.5 + 0.5;
    const lightV = -this.smoothPointer.y * 0.5 + 0.5;

    Object.entries(this.uniformsMap).forEach(([k, u]) => {
      u.uTime.value = t;
      u.uFanAngle.value = this.fanAngle;
      u.uSteamBoost.value = this.steamBoost;
      u.uCalc.value = this.calcPulse || 0;
      u.uMonZoom.value = this.monScroll;
      if (this.activeKey === 'hero' && this.uniformsMap.hero) {
        if (!this.heroStaticTexA) this.heroStaticTexA = this.uniformsMap.hero.uTexA.value;
        const wantZoomVid = this.monScroll >= 0.015 && this.heroVideoReady && this.heroVideoTex;
        const targetTex = wantZoomVid ? this.heroVideoTex : this.heroStaticTexA;
        const zoomedHero = this.monScroll > 0.06;
        if (zoomedHero !== this._lastHeroZoomCls) {
          this._lastHeroZoomCls = zoomedHero;
          document.body.classList.toggle('hero-mon-zoomed', zoomedHero);
        }
        if (targetTex && this.uniformsMap.hero.uTexA.value !== targetTex) {
          this.uniformsMap.hero.uTexA.value = targetTex;
          if (wantZoomVid && this.heroVideo && this.heroVideo.videoWidth) {
            this.uniformsMap.hero.uTexelSize.value.set(1.0 / this.heroVideo.videoWidth, 1.0 / this.heroVideo.videoHeight);
          } else if (this.heroStaticTexA && this.heroStaticTexA.image && this.heroStaticTexA.image.width) {
            this.uniformsMap.hero.uTexelSize.value.set(1.0 / this.heroStaticTexA.image.width, 1.0 / this.heroStaticTexA.image.height);
          }
        }
        if (this.heroIdleVideo && this.heroIdleVideoReady) {
          if (wantZoomVid) {
            if (!this.heroIdleVideo.paused) this.heroIdleVideo.pause();
          } else {
            if (this.heroIdleVideo.paused) this.heroIdleVideo.play().catch(() => {});
            const rate = Number((1.0 + this.steamBoost * 0.65).toFixed(2));
            if (rate !== this._lastSteamRate) {
              this._lastSteamRate = rate;
              this.heroIdleVideo.playbackRate = rate;
            }
          }
        }
      } else if (this.heroIdleVideo && !this.heroIdleVideo.paused) {
        this.heroIdleVideo.pause();
      }
      u.uScanPhase.value = this.ocrScanPhase;
      u.uLtmView.value = this.ltmViewCurr;
      u.uLtmLampOff.value = this.ltmLampCurr;
      u.uLtmBadgeSpot.value = this.ltmBadgeCurr;
      u.uSuthView.value = this.suthViewCurr;
      u.uSuthLampOff.value = this.suthLampCurr;
      u.uSuthNoteSpot.value = this.suthNoteCurr;
      u.uRoboView.value = this.roboViewCurr;
      u.uRoboLampOff.value = this.roboLampCurr;
      u.uRoboNoteSpot.value = this.roboNoteCurr;
      u.uEduLampOff.value = this.eduLampCurr;
      u.uEduAlgoSpot.value = this.eduAlgoCurr;

      const diff = this.targetMix[k] - this.currMix[k];
      if (Math.abs(diff) > 0.006) {
        const speed = (k === 'jobguard' ? 2.4 : 1.35) * this.videoSpeed;
        this.currMix[k] = Math.max(0, Math.min(1, this.currMix[k] + Math.sign(diff) * Math.min(Math.abs(diff), rawDt * speed)));
        u.uMix.value = this.currMix[k];
        if (k === this.activeKey) this._emitVideoState();
      } else if (this.currMix[k] !== this.targetMix[k]) {
        this.currMix[k] = this.targetMix[k];
        u.uMix.value = this.currMix[k];
        if (k === this.activeKey) this._emitVideoState();
      }

      u.uLightUV.value.set(lightU, lightV);
      if (k === this.activeKey) {
        u.uSpotUV.value.copy(this.spotUV);
        u.uSpotAmt.value = this.spotAmt;
      } else {
        u.uSpotAmt.value = 0;
      }
    });

    const monZoom = (this.activeKey === 'hero')
      ? Math.max(0, Math.min(1, (this.monScroll - 0.10) / 0.26))
      : 0;
    if (this.uniformsMap.hero) {
      this.uniformsMap.hero.uDispScale.value = 0.40 * (1.0 - monZoom);
    }
    if (this.pinsContainer) {
      const hidePins = this.activeKey === 'hero' && monZoom > 0.18;
      if (hidePins !== this._lastHidePins) {
        this._lastHidePins = hidePins;
        this.pinsContainer.style.opacity = hidePins ? '0' : '1';
        this.pinsContainer.style.pointerEvents = hidePins ? 'none' : '';
      }
    }
    if (!this.freeOrbit && this.activeKey === 'ltm' && this.ltmFocused) {
      this._goalPos.set(0.02, 0.30, 2.38); this._goalLook.set(0.02, 0.30, 0.0); this.camera.position.lerp(this._goalPos, 0.09); this.controls.target.lerp(this._goalLook, 0.09);
      this.camera.lookAt(this.controls.target);
    } else if (!this.freeOrbit && this.activeKey === 'sutherland' && this.suthFocused) {
      this._goalPos.set(0.16, 0.36, 2.36); this._goalLook.set(0.16, 0.36, 0.0); this.camera.position.lerp(this._goalPos, 0.09); this.controls.target.lerp(this._goalLook, 0.09);
      this.camera.lookAt(this.controls.target);
    } else if (!this.freeOrbit && this.activeKey === 'robowaves' && this.roboFocused) {
      this._goalPos.set(1.52, 0.56, 2.34); this._goalLook.set(1.52, 0.56, 0.0); this.camera.position.lerp(this._goalPos, 0.09); this.controls.target.lerp(this._goalLook, 0.09);
      this.camera.lookAt(this.controls.target);
    } else if (!this.freeOrbit && this.activeKey === 'education' && this.eduFocused) {
      this._goalPos.set(-0.36, -0.64, 2.22); this._goalLook.set(-0.36, -0.64, 0.0); this.camera.position.lerp(this._goalPos, 0.09); this.controls.target.lerp(this._goalLook, 0.09);
      this.camera.lookAt(this.controls.target);
    } else if (!this.freeOrbit && this.activeKey === 'jobguard' && this.jgFocused) {
      this._goalPos.set(2.68, 0.24, 1.56); this._goalLook.set(2.86, 0.24, 0.0); this.camera.position.lerp(this._goalPos, 0.09); this.controls.target.lerp(this._goalLook, 0.09);
      this.camera.lookAt(this.controls.target);
    } else if (!this.freeOrbit && this.activeKey === 'expense' && this.expFocused) {
      this._goalPos.set(-0.22, 0.04, 1.72); this._goalLook.set(-0.22, 0.04, 0.0); this.camera.position.lerp(this._goalPos, 0.09); this.controls.target.lerp(this._goalLook, 0.09);
      this.camera.lookAt(this.controls.target);
    } else if (!this.freeOrbit && this.activeKey === 'vault' && this.vaultFocused) {
      this._goalPos.set(1.52, 0.14, 1.92); this._goalLook.set(1.58, 0.14, 0.0); this.camera.position.lerp(this._goalPos, 0.09); this.controls.target.lerp(this._goalLook, 0.09);
      this.camera.lookAt(this.controls.target);
    } else if (!this.freeOrbit && this.activeKey === 'museum' && this.museumFocused) {
      this._goalPos.set(1.06, 0.34, 2.38); this._goalLook.set(1.06, 0.34, 0.0); this.camera.position.lerp(this._goalPos, 0.09); this.controls.target.lerp(this._goalLook, 0.09);
      this.camera.lookAt(this.controls.target);
    } else if (!this.freeOrbit && this.basePos) {
      const pAmt = 1.0 - monZoom;
      const idleX = Math.sin(t * 0.45) * 0.14 * pAmt;
      const idleY = Math.cos(t * 0.35) * 0.06 * pAmt;
      const targetZ = this.basePos.z * pAmt + (this.fullScreenZ || this.basePos.z) * monZoom;
      this._goalPos.set(
        this.basePos.x * pAmt + this.smoothPointer.x * 0.42 * pAmt + idleX,
        this.basePos.y * pAmt - this.smoothPointer.y * 0.20 * pAmt + idleY,
        targetZ
      );
      this._goalLook.set(this.baseLook.x * pAmt, this.baseLook.y * pAmt, 0);
      this.camera.position.lerp(this._goalPos, 0.10);
      this.controls.target.lerp(this._goalLook, 0.10);
      this.camera.lookAt(this.controls.target);
    } else {
      this.controls.update();
    }

    // Continuous 3D Fly-Through Portal Transition (outgoing world flies past camera, incoming blooms out of depth)
    let warpPulse = 0;
    if (this.transT < 1.0 && this.prevKey && this.worlds[this.prevKey] && this.worlds[this.activeKey]) {
      this.transT = Math.min(1.0, this.transT + rawDt / 0.55);
      const e = this.transT < 0.5
        ? 4 * this.transT * this.transT * this.transT
        : 1 - Math.pow(-2 * this.transT + 2, 3) / 2;
      warpPulse = Math.sin(e * Math.PI);
      const dir = this.transDir;

      const outG = this.worlds[this.prevKey];
      const inG  = this.worlds[this.activeKey];
      outG.position.z = e * 1.45 * dir;
      outG.scale.setScalar(1.0 + e * 0.14);
      inG.position.z  = (1.0 - e) * -1.25 * dir;
      inG.scale.setScalar(0.92 + e * 0.08);

      const uOut = this.uniformsMap[this.prevKey];
      const uIn  = this.uniformsMap[this.activeKey];
      if (uOut) {
        uOut.uWorldAlpha.value = 1.0 - THREE.MathUtils.smoothstep(e, 0.06, 0.86);
        uOut.uWarp.value = warpPulse;
      }
      if (uIn) {
        uIn.uWorldAlpha.value = THREE.MathUtils.smoothstep(e, 0.04, 0.78);
        uIn.uWarp.value = warpPulse * 0.82;
      }

      if (this.transT >= 1.0) {
        outG.visible = false;
        outG.position.set(0, 0, 0);
        outG.scale.set(1, 1, 1);
        inG.position.set(0, 0, 0);
        inG.scale.set(1, 1, 1);
        if (uOut) { uOut.uWorldAlpha.value = 0.0; uOut.uWarp.value = 0.0; }
        if (uIn)  { uIn.uWorldAlpha.value = 1.0;  uIn.uWarp.value = 0.0; }
        this.prevKey = null;
      }
    }

    // Bridge dive camera forward lean + Volumetric 3D Dust Warp Streaks
    const safeDive = Number.isFinite(this.bridgeDive) ? this.bridgeDive : 0;
    const totalWarp = Math.max(warpPulse, Math.sin(safeDive * Math.PI) * 0.55);
    if (this.worlds[this.activeKey] && this.transT >= 1.0 && !this.freeOrbit && this.activeKey !== 'hero') {
      const diveZ = Math.sin(this.bridgeDive * Math.PI) * 0.28;
      this.worlds[this.activeKey].position.z += (diveZ - this.worlds[this.activeKey].position.z) * 0.12;
    }

    if (this.dustPoints && this.dustPoints.visible) {
      const posAttr = this.dustPoints.geometry.attributes.position;
      const arr = posAttr.array;
      const speedZ = 0.14 + totalWarp * 4.8;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 2] += rawDt * speedZ;
        if (arr[i + 2] > 2.25) arr[i + 2] = 0.35;
      }
      posAttr.needsUpdate = true;
      this.dustPoints.material.size = 0.019 + totalWarp * 0.024;
      this.dustPoints.material.opacity = 0.28 + totalWarp * 0.48;
      this.dustPoints.rotation.y = Math.sin(t * 0.14) * 0.06;
      this.dustPoints.position.y = Math.sin(t * 0.35) * 0.07;
    }

    if (this.activeKey === 'hero' && this.heroVideoReady && this.heroVideo) {
      if (this.heroVideo.paused) {
        const mDiff = this.monTargetScroll - this.monScroll;
        if (Math.abs(mDiff) > 0.002) {
          this.monScroll += mDiff * Math.min(1, rawDt * 7.0);
          this._seekHeroVideo(this.monScroll);
          this._emitVideoState();
        } else if (this.monScroll !== this.monTargetScroll) {
          this.monScroll = this.monTargetScroll;
          this._seekHeroVideo(this.monScroll);
          this._emitVideoState();
        }
      } else if (this.heroVideo.duration) {
        this.monScroll = this.heroVideo.currentTime / this.heroVideo.duration;
        this.monTargetScroll = this.monScroll;
        this._emitVideoState();
      }
      if (this.heroVideo.readyState >= 2 && this.heroVideoTex) {
        const vt = this.heroVideo.currentTime;
        if (!this.heroVideo.paused || vt !== this._lastUploadedVideoTime) {
          this._lastUploadedVideoTime = vt;
          this.heroVideoTex.needsUpdate = true;
        }
      }
    }

    if (this.gltfStage) {
      if (this.activeKey === 'hero') {
        this.gltfStage.setWorldVisible('hero', (this.monScroll || 0) < 0.14);
      }
      this.gltfStage.update(t, rawDt, this.smoothPointer);
    }
    this.renderer.render(this.scene, this.camera);
    this._projectPins();
  }
}
