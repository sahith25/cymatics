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

  /**
   * Map an audible frequency (Hz) to Chladni harmonic integers (m, n).
   */
  mapFrequencyToMode(freq) {
    const clamped = Math.min(Math.max(freq, 20), 4000);
    // Log-like spread across [20 Hz, 4000 Hz] so low/mid/high tones all produce distinct modes
    const normalized = Math.min(Math.max(Math.log2(clamped / 20) / Math.log2(4000 / 20), 0), 1);
    const mVal = 1 + Math.floor(normalized * 9); // 1..10
    const nVal = Math.min(12, mVal + 1 + (Math.floor(normalized * 17) % 4));
    return { m: mVal, n: nVal };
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
      const { m: mVal, n: nVal } = this.mapFrequencyToMode(dominantFreq);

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
