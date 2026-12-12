# 🔊 Chladni Cymatics & Sound Geometry Sculptor

A high-performance, real-time **Chladni Cymatics & Sound Geometry Sculptor** built with Vite, WebGL (with HTML5 Canvas 2D fallback), Tailwind CSS, and the Web Audio API. It simulates up to 100,000 acoustic sand particles migrating away from high-vibration antinodes to form resonant nodal wave patterns on square and circular plates.

---

## 🌟 Architecture & System Flows

### 1. Engine & Render Loop Architecture
```mermaid
flowchart TD
    A["🎛️ UI Control Panel (controls.js)"] --> B["⚙️ Cymatics Renderer (renderer.js)"]

    subgraph "Audio Engine (audio-manager.js)"
        C1["🎙️ Live Microphone Stream"] --> C2["📊 Web Audio AnalyserNode (FFT)"]
        C2 --> C3["🎵 Dominant Pitch & Energy"]
        C4["🎹 Pure Tone Generator (OscillatorNode)"]
    end

    C3 -->|"Auto Pitch-to-Mode (m, n)"| B
    C3 -->|"Live Spectrum"| D["📈 FFT Canvas Overlay"]

    subgraph "Wave & Physics Core"
        B --> E["📐 Chladni Wave Math (chladni.js)"]
        E -->|"Square: sin(nπx)sin(mπy) / Circular: Bessel J_m(kr)"| F["⚡ Force Field -∇|N(x, y)|"]
        F --> G["🧪 Float32Array Particle Integration (Damping + Brownian Noise)"]
    end

    G --> H["✨ WebGL Point-Sprite Shaders (Canvas 2D Fallback)"]
    H --> I["📺 Fullscreen Canvas (#simCanvas)"]
    I --> J["📸 PNG Snapshot & 🎥 WebM Video Recorder"]
```

### 2. Particle Physics & Nodal Settling Flow
```mermaid
flowchart LR
    P1["Particle Position (x, y)"] --> P2{"Plate Geometry?"}
    P2 -- Square --> S1["N(x, y) = a·sin(nπx/2)sin(mπy/2) + b·sin(mπx/2)sin(nπy/2)"]
    P2 -- Circular --> C1["N(r, θ) = J_m(k·r) · (cos(mθ) + (a/b - 1)sin(mθ))"]
    S1 --> G1["Finite-Difference Gradient ∇|N(x, y)|"]
    C1 --> G1
    G1 --> F1["Accelerate: v = (v - ∇|N|·strength + noise) · damping"]
    F1 --> B1["Boundary Reflection & Nodal Intensity Coloring"]
```

---

## ✨ Key Features

1. **Chladni Wave Interference Math**:
   - **Square Plate**: Exact 2D standing-wave superposition with configurable harmonic modes $(m, n)$ and linear ratio $a / b$.
   - **Circular Plate**: Polar harmonic approximation using Bessel function $J_m(k r)$ and angular phase modulation.
2. **High-Performance Particle Physics Engine**:
   - Cache-friendly `Float32Array` buffers supporting **10,000 to 100,000 particles** at 60 FPS.
   - Real-time tuning for **Vibration Strength**, **Brownian Noise**, and **Damping Friction**.
3. **Web Audio API Integration**:
   - **Pure Tone Synthesizer**: Built-in sine wave oscillator (`20 Hz – 4000 Hz`) with resonant pitch presets (`100Hz`, `432Hz`, `528Hz`, `1kHz`).
   - **Live Microphone FFT**: Real-time spectrum analyzer with dominant frequency detection and optional auto-mapping to harmonic modes $(m, n)$.
4. **Visual Themes & Render Effects**:
   - 5 built-in themes: **Cosmic Gold**, **Cyber Electric**, **Bioluminescent Neon**, **Monochromatic Sand**, and **Deep Ocean**.
   - Adjustable particle point size, motion blur trail length, and core glow intensity.
5. **Glassmorphic UI & Media Export**:
   - Collapsible floating control panel with **Plate**, **Audio**, **Themes**, and **Export** tabs.
   - One-click **PNG Screenshot** capture and **WebM Video Recording** (`MediaRecorder` at 60 FPS).

---

## 📁 Directory Structure

```text
cymatics/
├── .github/workflows/
│   └── deploy.yml              # GitHub Pages deployment workflow
├── index.html                  # Main HTML viewport & glassmorphism UI layout
├── package.json                # Dependencies & Vite build scripts
├── vite.config.js              # Vite server & GitHub Pages base configuration
├── tailwind.config.js          # Tailwind CSS theme customization
├── postcss.config.js           # PostCSS setup
├── justfile                    # Just command runner recipes
├── test_cymatics.js            # Playwright end-to-end verification script
└── src/
    ├── main.js                 # Application entry point & animation loop
    ├── style.css               # Tailwind imports & custom glassmorphism styles
    ├── math/
    │   └── chladni.js          # Square & Circular Bessel Chladni wave equations
    ├── engine/
    │   └── renderer.js         # WebGL point-sprite renderer & particle physics
    ├── audio/
    │   └── audio-manager.js    # Pure tone oscillator & microphone FFT analyzer
    └── ui/
        ├── controls.js         # UI controls, tabs, FFT overlay, & exporters
        └── theme-presets.js    # Color theme presets
```

---

## 🚀 Quickstart & Usage (`just`)

This project uses [`just`](https://github.com/casey/just) command runner for common development and deployment tasks.

### 1. Install Dependencies
```bash
just install
```

### 2. Start Local Development Server
```bash
just dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 3. Build Production Bundle
```bash
just build
```
Generates minified assets inside the `dist/` directory.

### 4. Preview Production Build
```bash
just preview
```

### 5. Lint & Build Check
```bash
just lint
```

### 6. Deploy & Live Status
```bash
just deploy          # Trigger GitHub Pages workflow
just deploy-status   # Check recent workflow runs
just open-live       # Open deployed GitHub Pages site
```

### 7. Build, Commit & Push
```bash
just push msg="update cymatics"
```

### 8. Clean Build Artifacts
```bash
just clean
```

---

## 🛠️ Technical Stack

- **Framework / Bundler**: Vite 5
- **Language**: JavaScript (ES Modules)
- **Rendering Engine**: WebGL 1.0 Point-Sprite Shaders (with HTML5 Canvas 2D fallback)
- **Audio Processing**: Web Audio API (`AudioContext`, `OscillatorNode`, `AnalyserNode`)
- **Styling**: Tailwind CSS 3 & Glassmorphism UI
- **Command Runner**: `just`
