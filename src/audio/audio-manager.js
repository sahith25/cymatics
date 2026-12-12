/**
 * Web Audio API Module - Pure Tone Synthesizer & Microphone FFT Pitch Detection
 */

export class AudioManager {
  constructor() {
    this.audioCtx = null;
    this.oscillator = null;
    this.synthGain = null;
    this.isSynthPlaying = false;
    this.synthFrequency = 440; // Default A4 note

    // Mic & Analyser
    this.micStream = null;
    this.micSource = null;
    this.analyser = null;
    this.isMicActive = false;
    this.autoPitchMapping = false;

    // FFT Data Array
    this.fftBuffer = null;
    this.freqData = null;

    // Callbacks
    this.onPitchDetected = null;
  }

  async initAudioContext() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      await this.audioCtx.resume();
    }
  }

  // --- Pure Tone Generator ---
  async startSynth() {
    await this.initAudioContext();
    if (this.isSynthPlaying) return;

    this.oscillator = this.audioCtx.createOscillator();
    this.synthGain = this.audioCtx.createGain();

    this.oscillator.type = 'sine';
    this.oscillator.frequency.setValueAtTime(this.synthFrequency, this.audioCtx.currentTime);

    // Soft fade in to prevent clicks
    this.synthGain.gain.setValueAtTime(0.001, this.audioCtx.currentTime);
    this.synthGain.gain.exponentialRampToValueAtTime(0.2, this.audioCtx.currentTime + 0.05);

    this.oscillator.connect(this.synthGain);
    this.synthGain.connect(this.audioCtx.destination);

    this.oscillator.start();
    this.isSynthPlaying = true;
  }

  stopSynth() {
    if (!this.isSynthPlaying || !this.oscillator) return;

    // Soft fade out
    this.synthGain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.05);
    setTimeout(() => {
      if (this.oscillator) {
        this.oscillator.stop();
        this.oscillator.disconnect();
        this.oscillator = null;
      }
      this.isSynthPlaying = false;
    }, 60);
  }

  setSynthFrequency(freq) {
    this.synthFrequency = Math.min(Math.max(20, freq), 4000);
    if (this.oscillator && this.audioCtx) {
      this.oscillator.frequency.setTargetAtTime(this.synthFrequency, this.audioCtx.currentTime, 0.02);
    }
  }

  setSynthVolume(volume) {
    if (this.synthGain && this.audioCtx) {
      const targetGain = Math.max(0.0001, volume * 0.4);
      this.synthGain.gain.setTargetAtTime(targetGain, this.audioCtx.currentTime, 0.02);
    }
  }

  // --- Microphone & FFT Analysis ---
  async toggleMicrophone() {
    if (this.isMicActive) {
      this.stopMicrophone();
      return false;
    } else {
      return await this.startMicrophone();
    }
  }

  async startMicrophone() {
    await this.initAudioContext();
    try {
      this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      this.micSource = this.audioCtx.createMediaStreamSource(this.micStream);

      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.8;

      this.micSource.connect(this.analyser);

      const bufferLength = this.analyser.frequencyBinCount;
      this.fftBuffer = new Float32Array(bufferLength);
      this.freqData = new Uint8Array(bufferLength);

      this.isMicActive = true;
      return true;
    } catch (err) {
      console.error("Microphone access error:", err);
      this.isMicActive = false;
      return false;
    }
  }

  stopMicrophone() {
    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
      this.micStream = null;
    }
    if (this.micSource) {
      this.micSource.disconnect();
      this.micSource = null;
    }
    this.analyser = null;
    this.isMicActive = false;
  }

  // Process FFT & Detect Peak Pitch
  update() {
    if (!this.isMicActive || !this.analyser) return null;

    this.analyser.getByteFrequencyData(this.freqData);
    this.analyser.getFloatTimeDomainData(this.fftBuffer);

    // Find dominant frequency peak
    let maxBin = -1;
    let maxValue = 0;

    for (let i = 2; i < this.freqData.length / 2; i++) {
      if (this.freqData[i] > maxValue) {
        maxValue = this.freqData[i];
        maxBin = i;
      }
    }

    const nyquist = this.audioCtx.sampleRate / 2;
    const dominantFreq = maxBin >= 0 ? (maxBin / (this.analyser.fftSize / 2)) * nyquist : 0;
    const energy = maxValue / 255.0;

    // Pitch to Chladni Mode (m, n) mapper
    if (this.autoPitchMapping && energy > 0.15 && dominantFreq > 50) {
      // Map frequency range [100 Hz, 2400 Hz] into harmonic integers m [1..10], n [1..12]
      const normalizedPitch = Math.min(Math.max((dominantFreq - 80) / 2000, 0), 1);
      const mVal = 1 + Math.floor(normalizedPitch * 7);
      const nVal = mVal + 1 + Math.floor((normalizedPitch * 5) % 4);

      if (this.onPitchDetected) {
        this.onPitchDetected({
          frequency: Math.round(dominantFreq),
          energy,
          m: mVal,
          n: nVal
        });
      }
    }

    return {
      dominantFreq,
      energy,
      freqData: this.freqData
    };
  }
}
