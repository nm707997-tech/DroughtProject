import type { SoundLevels } from '../types';

/**
 * Pure Web Audio API ambient study sound desk.
 * Synthesizes soft rain, warm brown noise, distant wind, quiet clock ticks,
 * and a gentle brass desk bell completion chime with zero external audio assets.
 */
class SoundDeskEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private brownGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private tickInterval: number | null = null;
  private tickVolume = 0;
  private windLfoStarted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);
      this.setupNoiseLayers();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore autoplay restrictions before user gesture
      });
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'pink' | 'brown' | 'white'): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const output = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < length; i += 1) {
        output[i] = Math.random() * 2 - 1;
      }
    } else if (type === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.8;
      }
    } else {
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  private setupNoiseLayers(): void {
    if (!this.ctx || !this.masterGain) return;

    // Soft rain (filtered pink noise)
    const rainSource = this.ctx.createBufferSource();
    rainSource.buffer = this.createNoiseBuffer(this.ctx, 'pink');
    rainSource.loop = true;
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1200;
    rainFilter.Q.value = 0.6;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;
    rainSource.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    rainSource.start();

    // Warm brown noise (low-pass)
    const brownSource = this.ctx.createBufferSource();
    brownSource.buffer = this.createNoiseBuffer(this.ctx, 'brown');
    brownSource.loop = true;
    const brownFilter = this.ctx.createBiquadFilter();
    brownFilter.type = 'lowpass';
    brownFilter.frequency.value = 320;
    this.brownGain = this.ctx.createGain();
    this.brownGain.gain.value = 0;
    brownSource.connect(brownFilter);
    brownFilter.connect(this.brownGain);
    this.brownGain.connect(this.masterGain);
    brownSource.start();

    // Distant wind (slowly modulated bandpass noise)
    const windSource = this.ctx.createBufferSource();
    windSource.buffer = this.createNoiseBuffer(this.ctx, 'pink');
    windSource.loop = true;
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 420;
    windFilter.Q.value = 2.4;
    if (!this.windLfoStarted) {
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.09;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(windFilter.frequency);
      lfo.start();
      this.windLfoStarted = true;
    }
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0;
    windSource.connect(windFilter);
    windFilter.connect(this.windGain);
    this.windGain.connect(this.masterGain);
    windSource.start();
  }

  private playSingleTick(volume: number): void {
    if (!this.ctx || !this.masterGain || volume <= 0.01) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.025);
    gain.gain.setValueAtTime(0.06 * volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  applyLevels(levels: SoundLevels, userInteracted = false): void {
    const anyActive =
      !levels.muted &&
      (levels.rain > 0 || levels.brownNoise > 0 || levels.wind > 0 || levels.clockTick > 0);

    if (!anyActive) {
      if (this.ctx && this.rainGain && this.brownGain && this.windGain) {
        const now = this.ctx.currentTime;
        this.rainGain.gain.setTargetAtTime(0, now, 0.08);
        this.brownGain.gain.setTargetAtTime(0, now, 0.08);
        this.windGain.gain.setTargetAtTime(0, now, 0.08);
      }
      this.tickVolume = 0;
      if (this.tickInterval !== null) {
        window.clearInterval(this.tickInterval);
        this.tickInterval = null;
      }
      return;
    }

    if (!userInteracted && !this.ctx) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.rainGain || !this.brownGain || !this.windGain) return;

    const now = ctx.currentTime;
    this.rainGain.gain.setTargetAtTime(levels.rain * 0.45, now, 0.12);
    this.brownGain.gain.setTargetAtTime(levels.brownNoise * 0.42, now, 0.12);
    this.windGain.gain.setTargetAtTime(levels.wind * 0.35, now, 0.12);

    this.tickVolume = levels.clockTick;
    if (this.tickVolume > 0 && this.tickInterval === null) {
      this.tickInterval = window.setInterval(() => {
        this.playSingleTick(this.tickVolume);
      }, 1000);
    } else if (this.tickVolume <= 0 && this.tickInterval !== null) {
      window.clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
  }

  playChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [528, 792];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.9);
    });
  }
}

export const soundDesk = new SoundDeskEngine();
