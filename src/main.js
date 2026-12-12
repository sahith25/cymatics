/**
 * Application Entry Point - Chladni Cymatics & Sound Geometry Sculptor
 */

import { CymaticsRenderer } from './engine/renderer.js';
import { AudioManager } from './audio/audio-manager.js';
import { UIControls } from './ui/controls.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('simCanvas');

  // Initialize Core Engines
  const renderer = new CymaticsRenderer(canvas);
  const audioManager = new AudioManager();
  const uiControls = new UIControls(renderer, audioManager);

  // Resize Handler
  const handleResize = () => {
    renderer.resize(window.innerWidth, window.innerHeight);
    const fftCanvas = document.getElementById('fftCanvas');
    if (fftCanvas) {
      fftCanvas.width = fftCanvas.clientWidth;
      fftCanvas.height = fftCanvas.clientHeight;
    }
  };

  window.addEventListener('resize', handleResize);
  handleResize();

  // FPS Counter Variables
  let lastTime = performance.now();
  let frameCount = 0;
  let fps = 60;

  // Main Render & Simulation Loop
  const animationLoop = (now) => {
    frameCount++;
    const delta = now - lastTime;
    if (delta >= 1000) {
      fps = (frameCount * 1000) / delta;
      uiControls.updateFPS(fps);
      frameCount = 0;
      lastTime = now;
    }

    // Process Audio FFT & Microphone input
    const audioData = audioManager.update();
    if (audioData) {
      uiControls.drawFFTSpectrum(audioData);
    }

    // Render Physics Frame
    renderer.render();

    requestAnimationFrame(animationLoop);
  };

  requestAnimationFrame(animationLoop);
});
