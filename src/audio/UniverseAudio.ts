import type { FlowerSoundProfile, MusicThemePreset } from '../config/universeConfig';
import { loadMediaDataUrl } from '../utils/mediaStorage';

class UniverseAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;

  private musicEnabled = false;
  private sfxEnabled = true;
  private masterVolume = 0.72;
  private themePreset: MusicThemePreset = 'midnight-nocturne';
  private customAudioUrl: string | null = null;
  private customAudioEl: HTMLAudioElement | null = null;
  private ambientRainLevel = 0.35;

  private loopTimer: number | null = null;
  private ambientTimer: number | null = null;
  private stepIdx = 0;
  private chordIdx = 0;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.setupGraph();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private setupGraph(): void {
    if (!this.ctx) return;
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.masterVolume;

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicEnabled ? 0.45 : 0;

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxEnabled ? 0.65 : 0;

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = this.musicEnabled ? 0.35 : 0;

    this.reverbNode = this.createImpulseReverb(3.4, 2.4);
    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.42;

    this.musicGain.connect(this.masterGain);
    this.musicGain.connect(this.reverbNode);
    this.reverbNode.connect(wetGain);
    wetGain.connect(this.masterGain);

    this.sfxGain.connect(this.masterGain);
    this.sfxGain.connect(this.reverbNode);
    this.ambientGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
  }

  private createImpulseReverb(duration: number, decay: number): ConvolverNode {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    const conv = ctx.createConvolver();
    conv.buffer = impulse;
    return conv;
  }

  private createNightNoiseBuffer(seconds: number): AudioBuffer {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const out = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.028 * white) / 1.028;
      out[i] = last * 1.4;
    }
    return buffer;
  }

  private startNightAmbient(): void {
    if (!this.ctx || !this.ambientGain || this.noiseSource) return;

    const buffer = this.createNightNoiseBuffer(4.0);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = this.themePreset === 'prague-rain' ? 920 : 440;
    filter.Q.value = this.themePreset === 'prague-rain' ? 0.55 : 0.9;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.07 + this.ambientRainLevel * 0.12;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);
    src.start();

    this.noiseSource = src;
    this.noiseFilter = filter;

    // Gentle nighttime cricket/chime whisper periodically
    if (this.ambientTimer === null) {
      this.ambientTimer = window.setInterval(() => {
        if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
        if (Math.random() > 0.45) {
          this.playSoftCricketChirp();
        }
      }, 3600);
    }
  }

  private playSoftCricketChirp(): void {
    if (!this.ctx || !this.ambientGain || !this.musicEnabled) return;
    const now = this.ctx.currentTime;
    const baseFreq = 3650 + Math.random() * 550;
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = baseFreq;
      const t = now + i * 0.065;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.011, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      osc.connect(gain);
      gain.connect(this.ambientGain);
      osc.start(t);
      osc.stop(t + 0.055);
    }
  }

  public async setAudioConfig(opts: {
    themePreset: MusicThemePreset;
    customAudioDataId?: string;
    customAudioUrl?: string;
    ambientRainLevel?: number;
  }): Promise<void> {
    this.themePreset = opts.themePreset;
    if (typeof opts.ambientRainLevel === 'number') {
      this.ambientRainLevel = opts.ambientRainLevel;
    }
    if (this.noiseFilter) {
      this.noiseFilter.frequency.value = this.themePreset === 'prague-rain' ? 920 : 440;
    }

    let resolvedUrl: string | null = null;
    if (opts.themePreset === 'custom') {
      if (opts.customAudioDataId) {
        resolvedUrl = await loadMediaDataUrl(opts.customAudioDataId);
      }
      if (!resolvedUrl && opts.customAudioUrl) {
        resolvedUrl = opts.customAudioUrl;
      }
    }

    if (resolvedUrl !== this.customAudioUrl) {
      this.customAudioUrl = resolvedUrl;
      if (this.customAudioEl) {
        this.customAudioEl.pause();
        this.customAudioEl = null;
      }
      if (resolvedUrl && typeof Audio !== 'undefined') {
        const el = new Audio(resolvedUrl);
        el.loop = true;
        el.volume = this.masterVolume * 0.68;
        this.customAudioEl = el;
        if (this.musicEnabled) {
          void el.play().catch(() => {});
        }
      }
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    const ctx = this.ensureContext();
    if (enabled && ctx) {
      this.startNightAmbient();
      this.startMusicScheduler();
    }

    if (this.ctx && this.musicGain && this.ambientGain) {
      const now = this.ctx.currentTime;
      const useSynth = !(this.themePreset === 'custom' && this.customAudioEl);
      this.musicGain.gain.setTargetAtTime(enabled && useSynth ? 0.45 : 0, now, 0.45);
      this.ambientGain.gain.setTargetAtTime(enabled ? 0.35 : 0, now, 0.5);
    }

    if (this.customAudioEl) {
      if (enabled && this.themePreset === 'custom') {
        this.customAudioEl.volume = this.masterVolume * 0.68;
        void this.customAudioEl.play().catch(() => {});
      } else {
        this.customAudioEl.pause();
      }
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    if (this.ctx && this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.65 : 0, this.ctx.currentTime, 0.08);
    }
  }

  public setMasterVolume(vol: number): void {
    this.masterVolume = Math.min(1, Math.max(0, vol));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.08);
    }
    if (this.customAudioEl) {
      this.customAudioEl.volume = this.masterVolume * 0.68;
    }
  }

  private startMusicScheduler(): void {
    if (this.loopTimer !== null) return;

    // Romantic D minor / F major / Bb major / A7sus4 progressions
    const nocturneChords = [
      [146.83, 220.0, 261.63, 329.63, 440.0], // Dm9
      [116.54, 174.61, 220.0, 293.66, 349.23], // Bbmaj7
      [174.61, 261.63, 329.63, 392.0, 523.25], // Fmaj9
      [130.81, 196.0, 246.94, 329.63, 392.0], // Cmaj7/9
    ];

    const boxChords = [
      [293.66, 349.23, 440.0, 523.25, 659.25],
      [233.08, 293.66, 349.23, 440.0, 587.33],
      [261.63, 329.63, 392.0, 493.88, 659.25],
      [220.0, 277.18, 329.63, 440.0, 554.37],
    ];

    this.loopTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || !this.musicGain || this.ctx.state !== 'running') {
        return;
      }
      if (this.themePreset === 'custom' && this.customAudioEl) return;

      const palette = this.themePreset === 'starlight-box' ? boxChords : nocturneChords;
      const chord = palette[this.chordIdx % palette.length];

      // Gentle orchestral strings pad on beat 0
      if (this.stepIdx % 8 === 0) {
        this.playStringPad(chord.slice(0, 3), 4.2);
      }

      // Soft felt piano arpeggio
      const pattern = [0, 2, 3, 4, 2, 3, 1, 4];
      const noteFreq = chord[pattern[this.stepIdx % pattern.length] % chord.length];
      if (this.themePreset === 'starlight-box') {
        this.playCelestaBell(noteFreq * 1.5, 0.08);
      } else {
        this.playFeltPianoNote(noteFreq, 0.14, 2.3);
      }

      // Occasional shimmering high harmonic
      if (this.stepIdx % 6 === 3 && Math.random() > 0.35) {
        this.playCelestaBell(chord[chord.length - 1] * 2, 0.045);
      }

      this.stepIdx++;
      if (this.stepIdx % 8 === 0) {
        this.chordIdx++;
      }
    }, 640);
  }

  private playFeltPianoNote(freq: number, volume: number, duration: number): void {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);

    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(volume, now + 0.032);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(volume * 0.18, now + 0.02);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(g1);
    osc2.connect(g2);
    g1.connect(this.musicGain);
    g2.connect(this.musicGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  private playStringPad(freqs: number[], duration: number): void {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;

    for (const f of freqs) {
      for (const detune of [-4, 4]) {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = f;
        osc.detune.value = detune;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 620;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.026, now + 1.3);
        gain.gain.linearRampToValueAtTime(0.02, now + duration - 1.1);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + duration + 0.1);
      }
    }
  }

  private playCelestaBell(freq: number, volume: number, destination?: AudioNode): void {
    if (!this.ctx) return;
    const target = destination ?? this.musicGain;
    if (!target) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const overtone = this.ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.value = freq * 2.005;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(volume * 0.25, now);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(target);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 1.8);
    overtone.stop(now + 0.5);
  }

  private playSfxTone(freq: number, delaySec: number, type: OscillatorType, vol: number, dur: number): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime + delaySec;

    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2400;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  public playEnvelopeOpen(): void {
    this.playPaperTurn();
    [392.0, 493.88, 587.33, 783.99].forEach((f, idx) => {
      this.playSfxTone(f, idx * 0.09, 'sine', 0.14, 1.4);
    });
  }

  public playPaperTurn(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const buf = this.createNightNoiseBuffer(0.32);
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(820, ctx.currentTime + 0.25);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start();
  }

  public playFlowerBloom(profile: FlowerSoundProfile): void {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    switch (profile) {
      case 'harp-ripple':
        [293.66, 349.23, 440.0, 523.25, 659.25].forEach((f, i) =>
          this.playSfxTone(f, i * 0.075, 'triangle', 0.15, 1.45),
        );
        break;
      case 'celesta-bloom':
        [523.25, 659.25, 783.99, 987.77].forEach((f, i) =>
          this.playSfxTone(f, i * 0.1, 'sine', 0.12, 1.6),
        );
        break;
      case 'music-box':
        [587.33, 698.46, 880.0, 783.99, 1046.5].forEach((f, i) =>
          this.playSfxTone(f, i * 0.085, 'sine', 0.11, 1.15),
        );
        break;
      case 'distance-chime':
        [220.0, 329.63, 440.0, 659.25, 880.0].forEach((f, i) =>
          this.playSfxTone(f, i * 0.13, 'triangle', 0.14, 2.2),
        );
        break;
      case 'crystal-wish':
        [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
          this.playSfxTone(f, i * 0.08, 'sine', 0.11, 1.9),
        );
        break;
    }
  }

  public playStarChime(index: number, isCompletion = false): void {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const f = scale[index % scale.length];
    this.playSfxTone(f, 0, 'sine', 0.14, 1.5);
    this.playSfxTone(f * 1.5, 0.06, 'sine', 0.06, 1.2);

    if (isCompletion) {
      [293.66, 440.0, 587.33, 659.25, 880.0, 1174.66].forEach((note, i) => {
        this.playSfxTone(note, 0.18 + i * 0.09, 'sine', 0.13, 2.6);
      });
    }
  }

  public playPetalPluck(isFinal = false): void {
    if (isFinal) {
      [293.66, 369.99, 440.0, 587.33, 739.99].forEach((f, i) =>
        this.playSfxTone(f, i * 0.11, 'triangle', 0.14, 2.2),
      );
    } else {
      const pitch = 440 + Math.random() * 190;
      this.playSfxTone(pitch, 0, 'triangle', 0.11, 0.65);
      this.playSfxTone(pitch * 1.5, 0.04, 'sine', 0.06, 0.8);
    }
  }

  public playSecretFinale(): void {
    const chord = [146.83, 220.0, 293.66, 349.23, 440.0, 523.25, 659.25, 880.0, 1046.5];
    chord.forEach((f, i) => {
      this.playSfxTone(f, i * 0.095, i % 2 === 0 ? 'triangle' : 'sine', 0.12, 3.4);
    });
  }
}

export const universeAudio = new UniverseAudioEngine();
