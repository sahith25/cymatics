/**
 * UI Controls, Event Handling & Canvas Exporters
 */

import { THEMES } from './theme-presets.js';

export class UIControls {
  constructor(renderer, audioManager) {
    this.renderer = renderer;
    this.audioManager = audioManager;
    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.isRecording = false;

    this.initDOMReferences();
    this.bindTabNavigation();
    this.bindSlidersAndButtons();
    this.bindThemePresets();
    this.bindExporters();

    // FFT Canvas 2D context
    if (this.fftCanvas) {
      this.fftCtx = this.fftCanvas.getContext('2d');
    }
  }

  initDOMReferences() {
    this.simCanvas = document.getElementById('simCanvas');
    this.controlPanel = document.getElementById('controlPanel');
    this.togglePanelBtn = document.getElementById('togglePanelBtn');
    this.toggleIcon = document.getElementById('toggleIcon');

    // Badges & Displays
    this.modeDisplay = document.getElementById('modeDisplay');
    this.fpsDisplay = document.getElementById('fpsDisplay');
    this.particleBadge = document.getElementById('particleBadge');
    this.audioStatusBadge = document.getElementById('audioStatusBadge');
    this.pitchText = document.getElementById('pitchText');

    // Plate Controls
    this.geomSquareBtn = document.getElementById('geomSquareBtn');
    this.geomCircleBtn = document.getElementById('geomCircleBtn');
    this.mSlider = document.getElementById('mSlider');
    this.nSlider = document.getElementById('nSlider');
    this.ratioSlider = document.getElementById('ratioSlider');
    this.mVal = document.getElementById('mVal');
    this.nVal = document.getElementById('nVal');
    this.ratioVal = document.getElementById('ratioVal');
    this.mnValDisplay = document.getElementById('mnValDisplay');

    // Physics Controls
    this.particleSlider = document.getElementById('particleSlider');
    this.vibSlider = document.getElementById('vibSlider');
    this.noiseSlider = document.getElementById('noiseSlider');
    this.dampSlider = document.getElementById('dampSlider');
    this.particleVal = document.getElementById('particleVal');
    this.vibVal = document.getElementById('vibVal');
    this.noiseVal = document.getElementById('noiseVal');
    this.dampVal = document.getElementById('dampVal');

    // Audio Controls
    this.micToggleBtn = document.getElementById('micToggleBtn');
    this.systemAudioToggleBtn = document.getElementById('systemAudioToggleBtn');
    this.autoPitchToggle = document.getElementById('autoPitchToggle');
    this.synthToggleBtn = document.getElementById('synthToggleBtn');
    this.synthFreqSlider = document.getElementById('synthFreqSlider');
    this.synthFreqVal = document.getElementById('synthFreqVal');
    this.fftCanvas = document.getElementById('fftCanvas');

    // Theme & Render Controls
    this.pointSizeSlider = document.getElementById('pointSizeSlider');
    this.trailSlider = document.getElementById('trailSlider');
    this.glowSlider = document.getElementById('glowSlider');
    this.pointSizeVal = document.getElementById('pointSizeVal');
    this.trailVal = document.getElementById('trailVal');
    this.glowVal = document.getElementById('glowVal');

    // Exporters
    this.screenshotBtn = document.getElementById('screenshotBtn');
    this.recordBtn = document.getElementById('recordBtn');
    this.recordDot = document.getElementById('recordDot');
    this.recordText = document.getElementById('recordText');
  }

  bindTabNavigation() {
    // Toggle Control Panel Visibility
    let isPanelOpen = true;
    this.togglePanelBtn.addEventListener('click', () => {
      isPanelOpen = !isPanelOpen;
      if (isPanelOpen) {
        this.controlPanel.classList.remove('translate-x-[110%]');
        this.toggleIcon.classList.remove('rotate-180');
      } else {
        this.controlPanel.classList.add('translate-x-[110%]');
        this.toggleIcon.classList.add('rotate-180');
      }
    });

    // Tab Switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');

        tabBtns.forEach(b => b.classList.remove('active', 'text-cyan-300'));
        btn.classList.add('active', 'text-cyan-300');

        tabContents.forEach(content => {
          if (content.id === targetTab) {
            content.classList.remove('hidden');
          } else {
            content.classList.add('hidden');
          }
        });
      });
    });
  }

  bindSlidersAndButtons() {
    // Plate Geometry
    this.geomSquareBtn.addEventListener('click', () => {
      this.renderer.plateGeometry = 'square';
      this.geomSquareBtn.classList.add('active');
      this.geomCircleBtn.classList.remove('active');
      this.updateModeDisplay();
    });

    this.geomCircleBtn.addEventListener('click', () => {
      this.renderer.plateGeometry = 'circle';
      this.geomCircleBtn.classList.add('active');
      this.geomSquareBtn.classList.remove('active');
      this.updateModeDisplay();
    });

    // Harmonic Modes (m, n)
    this.mSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      this.renderer.m = val;
      this.mVal.textContent = val;
      this.updateModeDisplay();
    });

    this.nSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      this.renderer.n = val;
      this.nVal.textContent = val;
      this.updateModeDisplay();
    });

    this.ratioSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      this.renderer.a = val;
      this.ratioVal.textContent = val.toFixed(1);
    });

    // Physics Sliders
    this.particleSlider.addEventListener('input', (e) => {
      const count = parseInt(e.target.value);
      this.renderer.setParticleCount(count);
      this.particleVal.textContent = count.toLocaleString();
      this.particleBadge.textContent = `${count.toLocaleString()} Particles`;
    });

    this.vibSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      this.renderer.vibrationStrength = val;
      this.vibVal.textContent = val.toFixed(3);
    });

    this.noiseSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      this.renderer.brownianNoise = val;
      this.noiseVal.textContent = val.toFixed(4);
    });

    this.dampSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      this.renderer.damping = val;
      this.dampVal.textContent = val.toFixed(2);
    });

    // Audio Mic, System Audio & Synth
    const resetAudioButtons = () => {
      this.micToggleBtn.textContent = 'Enable Mic';
      this.micToggleBtn.classList.remove('bg-emerald-500/30', 'border-emerald-400');
      this.systemAudioToggleBtn.textContent = 'System Audio';
      this.systemAudioToggleBtn.classList.remove('bg-cyan-500/30', 'border-cyan-400');
      this.audioStatusBadge.classList.add('hidden');
    };

    this.micToggleBtn.addEventListener('click', async () => {
      const active = await this.audioManager.toggleMicrophone();
      resetAudioButtons();
      if (active) {
        this.micToggleBtn.textContent = 'Disable Mic';
        this.micToggleBtn.classList.add('bg-emerald-500/30', 'border-emerald-400');
        this.audioStatusBadge.classList.remove('hidden');
      }
    });

    this.systemAudioToggleBtn.addEventListener('click', async () => {
      const active = await this.audioManager.toggleSystemAudio();
      resetAudioButtons();
      if (active) {
        this.systemAudioToggleBtn.textContent = 'Stop System';
        this.systemAudioToggleBtn.classList.add('bg-cyan-500/30', 'border-cyan-400');
        this.audioStatusBadge.classList.remove('hidden');
      }
    });

    this.audioManager.onSystemAudioEnded = () => {
      resetAudioButtons();
    };

    this.autoPitchToggle.addEventListener('change', (e) => {
      this.audioManager.autoPitchMapping = e.target.checked;
    });

    this.audioManager.onPitchDetected = (data) => {
      this.pitchText.textContent = `Dominant: ${data.frequency} Hz (m:${data.m}, n:${data.n})`;
      this.applyHarmonicMode(data.m, data.n);
    };

    // Pure Tone Synth
    this.synthToggleBtn.addEventListener('click', async () => {
      if (this.audioManager.isSynthPlaying) {
        this.audioManager.stopSynth();
        this.synthToggleBtn.textContent = 'Play Tone';
        this.synthToggleBtn.classList.remove('bg-amber-500/30', 'border-amber-400');
      } else {
        await this.audioManager.startSynth();
        this.synthToggleBtn.textContent = 'Stop Tone';
        this.synthToggleBtn.classList.add('bg-amber-500/30', 'border-amber-400');
        const { m, n } = this.audioManager.mapFrequencyToMode(this.audioManager.synthFrequency);
        this.applyHarmonicMode(m, n);
      }
    });

    this.synthFreqSlider.addEventListener('input', (e) => {
      const freq = parseInt(e.target.value);
      this.synthFreqVal.textContent = `${freq} Hz`;
      this.audioManager.setSynthFrequency(freq);
      if (this.audioManager.isSynthPlaying) {
        const { m, n } = this.audioManager.mapFrequencyToMode(freq);
        this.applyHarmonicMode(m, n);
      }
    });

    // Pitch Presets
    document.querySelectorAll('.pitch-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const freq = parseInt(btn.getAttribute('data-freq'));
        this.synthFreqSlider.value = freq;
        this.synthFreqVal.textContent = `${freq} Hz`;
        this.audioManager.setSynthFrequency(freq);
        if (!this.audioManager.isSynthPlaying) {
          this.audioManager.startSynth();
          this.synthToggleBtn.textContent = 'Stop Tone';
          this.synthToggleBtn.classList.add('bg-amber-500/30', 'border-amber-400');
        }
        const { m, n } = this.audioManager.mapFrequencyToMode(freq);
        this.applyHarmonicMode(m, n);
      });
    });

    // Render Effect Sliders
    this.pointSizeSlider.addEventListener('input', (e) => {
      const size = parseFloat(e.target.value);
      this.renderer.particleSize = size;
      this.pointSizeVal.textContent = `${size.toFixed(1)} px`;
    });

    this.trailSlider.addEventListener('input', (e) => {
      const blur = parseFloat(e.target.value);
      this.renderer.motionBlur = blur;
      let label = 'Medium';
      if (blur <= 0.1) label = 'Long Trails';
      else if (blur >= 0.4) label = 'Short / Clear';
      this.trailVal.textContent = label;
    });

    this.glowSlider.addEventListener('input', (e) => {
      const glow = parseFloat(e.target.value);
      this.renderer.theme.glow = glow;
      this.glowVal.textContent = glow.toFixed(1);
    });
  }

  bindThemePresets() {
    const themeCards = document.querySelectorAll('.theme-card-btn');
    themeCards.forEach(card => {
      card.addEventListener('click', () => {
        const themeId = card.getAttribute('data-theme');
        const theme = THEMES[themeId];
        if (theme) {
          this.renderer.setTheme(theme);
          themeCards.forEach(c => c.classList.remove('active', 'border-cyan-400'));
          card.classList.add('active', 'border-cyan-400');
        }
      });
    });
  }

  bindExporters() {
    // PNG Screenshot
    this.screenshotBtn.addEventListener('click', () => {
      const dataURL = this.simCanvas.toDataURL('image/png');
      const link = document.createElement('a');
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      link.download = `cymatics-chladni-m${this.renderer.m}-n${this.renderer.n}-${timestamp}.png`;
      link.href = dataURL;
      link.click();
    });

    // WebM Video Recording
    this.recordBtn.addEventListener('click', () => {
      if (this.isRecording) {
        this.stopVideoRecording();
      } else {
        this.startVideoRecording();
      }
    });
  }

  startVideoRecording() {
    const stream = this.simCanvas.captureStream(60);
    this.recordedChunks = [];
    
    try {
      this.mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });
    } catch (e) {
      this.mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    }

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        this.recordedChunks.push(event.data);
      }
    };

    this.mediaRecorder.onstop = () => {
      const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      link.download = `cymatics-chladni-${timestamp}.webm`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    };

    this.mediaRecorder.start();
    this.isRecording = true;
    this.recordDot.classList.add('animate-ping', 'bg-red-500');
    this.recordDot.classList.remove('bg-purple-400');
    this.recordText.textContent = 'Stop Recording';
    this.recordBtn.classList.add('bg-red-500/20', 'border-red-400');
  }

  stopVideoRecording() {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop();
      this.isRecording = false;
      this.recordDot.classList.remove('animate-ping', 'bg-red-500');
      this.recordDot.classList.add('bg-purple-400');
      this.recordText.textContent = 'Start Recording';
      this.recordBtn.classList.remove('bg-red-500/20', 'border-red-400');
    }
  }

  applyHarmonicMode(m, n) {
    this.mSlider.value = m;
    this.nSlider.value = n;
    this.mVal.textContent = m;
    this.nVal.textContent = n;
    this.renderer.m = m;
    this.renderer.n = n;
    this.updateModeDisplay();
  }

  updateModeDisplay() {
    const shape = this.renderer.plateGeometry === 'circle' ? 'Circular' : 'Square';
    const text = `${shape} Mode (m:${this.renderer.m}, n:${this.renderer.n})`;
    this.modeDisplay.textContent = text;
    this.mnValDisplay.textContent = `m: ${this.renderer.m} | n: ${this.renderer.n}`;
  }

  drawFFTSpectrum(audioData) {
    if (!this.fftCtx || !audioData || !audioData.freqData) return;

    const ctx = this.fftCtx;
    const w = this.fftCanvas.width;
    const h = this.fftCanvas.height;
    const data = audioData.freqData;
    const bufferLength = data.length / 2;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(0, 0, w, h);

    const barWidth = (w / bufferLength) * 2.5;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      const barHeight = (data[i] / 255) * h;
      ctx.fillStyle = `hsl(${180 + i * 2}, 100%, 50%)`;
      ctx.fillRect(x, h - barHeight, barWidth, barHeight);
      x += barWidth + 1;
    }
  }

  updateFPS(fps) {
    this.fpsDisplay.textContent = `${Math.round(fps)} FPS`;
  }
}
