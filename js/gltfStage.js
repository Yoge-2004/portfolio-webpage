/* ==========================================================================
   gltfStage.js — Self-Hosted Three.js GLTFLoader Pipeline + RoomEnvironment
   --------------------------------------------------------------------------
   Loads real sculpted .glb 3D models configured in ./assets/models/manifest.json
   with PMREM RoomEnvironment IBL, studio key/rim lighting, automatic bounding-
   box centering & normalization, glTF AnimationMixer playback, and 360° drag-
   to-rotate with inertia. Automatically falls back to the unobstructed 4K
   photorealistic worlds when no .glb is configured or if a file is unavailable.
   ========================================================================== */

import * as THREE from '../vendor/three/three.module.min.js';
import { GLTFLoader } from '../vendor/three/GLTFLoader.js';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';

const DEFAULT_ANCHORS = {
  hero:       { pos: [0.44, -0.06, 1.38], rot: [0.02, -0.22, 0], size: 1.24 },
  ltm:        { pos: [0.44, -0.04, 1.38], rot: [0.02, -0.25, 0], size: 1.22 },
  sutherland: { pos: [0.44, -0.04, 1.38], rot: [0.02, -0.24, 0], size: 1.22 },
  robowaves:  { pos: [0.44, -0.04, 1.38], rot: [0.02, -0.24, 0], size: 1.22 },
  education:  { pos: [0.45, -0.06, 1.38], rot: [0.04, -0.26, 0], size: 1.20 },
  jobguard:   { pos: [0.45, -0.04, 1.38], rot: [0.04, -0.28, 0], size: 1.28 },
  expense:    { pos: [0.44, -0.02, 1.38], rot: [0.04, -0.26, 0], size: 1.18 },
  vault:      { pos: [0.44, -0.04, 1.38], rot: [0.02, -0.24, 0], size: 1.22 },
  museum:     { pos: [0.44, -0.04, 1.38], rot: [0.02, -0.22, 0], size: 1.22 },
};

export class GLTFModelStage {
  constructor({ scene, renderer, camera, canvas, manifestUrl = './assets/models/manifest.json' }) {
    this.scene = scene;
    this.renderer = renderer;
    this.camera = camera;
    this.canvas = canvas;
    this.manifestUrl = manifestUrl;

    this.root = new THREE.Group();
    this.root.name = 'GLTFModelStageRoot';
    this.scene.add(this.root);

    this.loader = new GLTFLoader();
    this.entries = {};          // worldKey -> { group, pivot, mixer, cfg, baseRot, rotY, rotX, velY, velX }
    this.activeKey = 'hero';
    this.manifest = null;
    this._envTex = null;
    this._shadowsEnabled = false;

    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.drag = { active: false, key: null, lastX: 0, lastY: 0 };

    this._envReady = false;
    this._bindPointerControls();
    this._loadManifest();

    if (typeof window !== 'undefined') {
      window.__PORTFOLIO_GLTF_STAGE__ = this;
    }
  }

  _initEnvironmentAndLights() {
    // Physical RoomEnvironment IBL for realistic metallic/clearcoat reflections on loaded .glb assets
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      pmrem.compileEquirectangularShader();
      this._envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      this.scene.environment = this._envTex;
      if ('environmentIntensity' in this.scene) {
        this.scene.environmentIntensity = 1.05;
      }
      pmrem.dispose();
    } catch (_) {
      // Graceful fallback if WebGL context lacks PMREM float support
    }

    // Studio key + cool rim + subtle hemisphere fill (kept hidden until a .glb is active in the current world)
    this.lightRig = new THREE.Group();
    this.lightRig.name = 'GLTFStudioLightRig';
    this.lightRig.visible = false;

    const hemi = new THREE.HemisphereLight(0xeef4ff, 0x1a2030, 0.72);
    const key = new THREE.DirectionalLight(0xfff4e2, 2.05);
    key.position.set(2.8, 3.6, 4.4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0004;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 14;
    key.shadow.camera.left = -2.2;
    key.shadow.camera.right = 2.2;
    key.shadow.camera.top = 2.2;
    key.shadow.camera.bottom = -2.2;

    const rim = new THREE.DirectionalLight(0x7cc8ff, 1.15);
    rim.position.set(-3.0, 2.2, -1.8);

    this.lightRig.add(hemi, key, rim);
    this.scene.add(this.lightRig);
  }

  async _loadManifest() {
    // Only fetch manifest over HTTP(S) so single-file offline preview never triggers file:// fetch errors
    if (typeof location === 'undefined' || !/^https?:$/i.test(location.protocol)) {
      return;
    }
    try {
      if (typeof window !== 'undefined' && window.__EMBEDDED_ASSETS__) return;
      const res = await fetch(this.manifestUrl, { cache: 'no-cache' });
      if (!res.ok) return;
      const json = await res.json();
      if (!json || typeof json.models !== 'object' || !json.models) return;
      this.manifest = json;

      const tasks = Object.entries(json.models).map(([worldKey, cfg]) => {
        if (!cfg) return null;
        const normalized = typeof cfg === 'string' ? { file: cfg } : cfg;
        if (!normalized.file) return null;
        return this.loadModel(worldKey, normalized);
      });
      await Promise.allSettled(tasks.filter(Boolean));
    } catch (_) {
      // Automatic fallback: leave photorealistic 4K worlds unobstructed
    }
  }

  /**
   * Load a .glb/.gltf model into a specific world slot.
   * Accepts either a URL/filename string or a config object:
   *   { file: 'gpu_server.glb', scale: 1.0, position: [x,y,z], rotation: [rx,ry,rz], autoSpin: false }
   */
  loadModel(worldKey, configOrUrl) {
    const cfg = typeof configOrUrl === 'string' ? { file: configOrUrl } : (configOrUrl || {});
    if (!cfg.file) return Promise.resolve(null);
    if (!this._envReady) {
      this._envReady = true;
      this._initEnvironmentAndLights();
    }

    const url = /^(https?:|blob:|data:|\.?\/)/i.test(cfg.file)
      ? cfg.file
      : `./assets/models/${cfg.file}`;

    return new Promise((resolve) => {
      this.loader.load(
        url,
        (gltf) => {
          const model = gltf.scene || (gltf.scenes && gltf.scenes[0]);
          if (!model) { resolve(null); return; }

          // Clean up any previous model in this slot
          if (this.entries[worldKey]) {
            this.root.remove(this.entries[worldKey].group);
            delete this.entries[worldKey];
          }

          // Enable shadows lazily only once a real .glb model is present
          if (!this._shadowsEnabled && this.renderer && this.renderer.shadowMap) {
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            this._shadowsEnabled = true;
          }

          model.traverse((obj) => {
            if (obj.isMesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
              if (obj.material && 'envMapIntensity' in obj.material && !obj.material.envMapIntensity) {
                obj.material.envMapIntensity = 1.05;
              }
            }
          });

          // Auto-center and normalize scale to world anchor bounds
          const anchor = DEFAULT_ANCHORS[worldKey] || DEFAULT_ANCHORS.hero;
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const targetSize = (anchor.size || 1.22) * (Number(cfg.scale) || 1.0);
          const normScale = targetSize / maxDim;

          model.scale.multiplyScalar(normScale);
          model.position.sub(center.multiplyScalar(normScale));

          const pivot = new THREE.Group();
          pivot.add(model);

          const group = new THREE.Group();
          group.name = `GLTFWorld_${worldKey}`;
          const pos = Array.isArray(cfg.position) ? cfg.position : anchor.pos;
          const rot = Array.isArray(cfg.rotation) ? cfg.rotation : anchor.rot;
          group.position.set(pos[0], pos[1], pos[2]);
          pivot.rotation.set(rot[0], rot[1], rot[2]);
          group.add(pivot);
          group.visible = (worldKey === this.activeKey);
          this.root.add(group);

          let mixer = null;
          if (Array.isArray(gltf.animations) && gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(model);
            gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
          }

          this.entries[worldKey] = {
            group,
            pivot,
            mixer,
            cfg,
            basePos: new THREE.Vector3(pos[0], pos[1], pos[2]),
            baseRot: new THREE.Euler(rot[0], rot[1], rot[2]),
            rotY: rot[1],
            rotX: rot[0],
            velY: 0,
            velX: 0,
            autoSpin: Boolean(cfg.autoSpin),
          };

          this._syncActiveVisibility();
          resolve(this.entries[worldKey]);
        },
        undefined,
        () => {
          // Missing or invalid .glb — silently fall back to photorealistic 4K scene
          resolve(null);
        }
      );
    });
  }

  hasActiveModel(key = this.activeKey) {
    return Boolean(this.entries[key]);
  }

  setActiveWorld(key) {
    this.activeKey = key;
    this._syncActiveVisibility();
  }

  setWorldVisible(key, visible) {
    const entry = this.entries[key];
    if (entry) entry.group.visible = Boolean(visible) && key === this.activeKey;
  }

  _syncActiveVisibility() {
    let anyActive = false;
    Object.entries(this.entries).forEach(([k, entry]) => {
      const show = (k === this.activeKey);
      entry.group.visible = show;
      if (show) anyActive = true;
    });
    if (this.lightRig) this.lightRig.visible = anyActive;
  }

  _bindPointerControls() {
    if (!this.canvas) return;

    const toNdc = (clientX, clientY) => {
      const r = this.canvas.getBoundingClientRect();
      this.ndc.x = ((clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      this.ndc.y = -((clientY - r.top) / Math.max(1, r.height)) * 2 + 1;
    };

    const hitActiveModel = (clientX, clientY) => {
      const entry = this.entries[this.activeKey];
      if (!entry || !entry.group.visible) return false;
      toNdc(clientX, clientY);
      this.raycaster.setFromCamera(this.ndc, this.camera);
      return this.raycaster.intersectObject(entry.pivot, true).length > 0;
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (!hitActiveModel(e.clientX, e.clientY)) return;
      this.drag.active = true;
      this.drag.key = this.activeKey;
      this.drag.lastX = e.clientX;
      this.drag.lastY = e.clientY;
      this.canvas.style.cursor = 'grabbing';
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.drag.active) return;
      const entry = this.entries[this.drag.key];
      if (!entry) return;
      const dx = e.clientX - this.drag.lastX;
      const dy = e.clientY - this.drag.lastY;
      this.drag.lastX = e.clientX;
      this.drag.lastY = e.clientY;
      entry.rotY += dx * 0.011;
      entry.rotX = THREE.MathUtils.clamp(entry.rotX + dy * 0.008, -0.65, 0.65);
      entry.velY = dx * 0.0022;
      entry.velX = dy * 0.0014;
    });

    const endDrag = () => {
      if (!this.drag.active) return;
      this.drag.active = false;
      this.drag.key = null;
      this.canvas.style.cursor = '';
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    this.canvas.addEventListener('dblclick', (e) => {
      if (!hitActiveModel(e.clientX, e.clientY)) return;
      const entry = this.entries[this.activeKey];
      if (!entry) return;
      entry.rotY = entry.baseRot.y;
      entry.rotX = entry.baseRot.x;
      entry.velY = 0;
      entry.velX = 0;
    });
  }

  update(t, dt, smoothPointer) {
    const entry = this.entries[this.activeKey];
    if (!entry || !entry.group.visible) return;

    const safeDt = Math.min(Math.max(dt || 0.016, 0.001), 0.1);
    if (entry.mixer) entry.mixer.update(safeDt);

    if (!this.drag.active || this.drag.key !== this.activeKey) {
      if (entry.autoSpin) entry.rotY += safeDt * 0.35;
      entry.rotY += entry.velY;
      entry.rotX = THREE.MathUtils.clamp(entry.rotX + entry.velX, -0.65, 0.65);
      entry.velY *= 0.92;
      entry.velX *= 0.92;
    }

    const px = smoothPointer ? smoothPointer.x : 0;
    const py = smoothPointer ? smoothPointer.y : 0;
    entry.pivot.rotation.y = entry.rotY + px * 0.08;
    entry.pivot.rotation.x = entry.rotX + py * 0.05;
    entry.group.position.y = entry.basePos.y + Math.sin(t * 1.15) * 0.018;
  }
}
