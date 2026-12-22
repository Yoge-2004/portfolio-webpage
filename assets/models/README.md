# Real 3D Models (`assets/models/*.glb`)

This portfolio ships with a **self-hosted Three.js `GLTFLoader` + `RoomEnvironment` PBR pipeline** (`js/gltfStage.js`, `vendor/three/GLTFLoader.js`, `vendor/three/RoomEnvironment.js`) with zero external CDNs and automatic fallback to the 4K photorealistic worlds.

## How to Drop In Real Sculpted `.glb` Models

1. Export or place your binary glTF 2.0 (`.glb`) files in this folder (`assets/models/`), for example:
   - `studio_display.glb` (World 1 — `hero`)
   - `diploma_folio.glb` (World 5 — `education`)
   - `gpu_server.glb` (World 6 — `jobguard`)
   - `titanium_phone.glb` (World 7 — `expense`)
   - `biometric_safe.glb` (World 8 — `vault`)

2. Register them in `assets/models/manifest.json`:

```json
{
  "version": 1,
  "models": {
    "hero": {
      "file": "studio_display.glb",
      "scale": 1.0,
      "position": [0.44, -0.06, 1.38],
      "rotation": [0.02, -0.22, 0],
      "autoSpin": false
    },
    "jobguard": {
      "file": "gpu_server.glb",
      "scale": 1.0,
      "autoSpin": true
    },
    "expense": {
      "file": "titanium_phone.glb",
      "scale": 1.0
    },
    "vault": {
      "file": "biometric_safe.glb",
      "scale": 1.0
    }
  }
}
```

## Built-In Pipeline Features
- **PMREM `RoomEnvironment` IBL** + studio key/rim lighting + soft shadows (`PCFSoftShadowMap`, enabled lazily only when a `.glb` loads).
- **Auto-centering & scale normalization** to fit each world's camera framing.
- **glTF `AnimationMixer`** plays embedded animations automatically.
- **360° drag-to-rotate with inertia** (double-click to reset) when dragging on a loaded model.
- **Zero-404 automatic fallback**: any unmapped or unavailable `.glb` leaves the 4K photorealistic world completely unobstructed.
