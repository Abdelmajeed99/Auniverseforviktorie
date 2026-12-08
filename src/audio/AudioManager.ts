import type { AreaId } from '../config/gardenStory';

/**
 * Self-contained procedural Web Audio synthesizer & ambient botanical soundscape.
 * Generates gentle felt piano / harp arpeggios, warm pastoral pads, birdsong,
 * rustling wind, flowing pond/fountain water, footsteps, and tactile SFX.
 * Respects browser autoplay rules: AudioContext initializes strictly after user interaction.
 */
class GardenAudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private windGain: GainNode | null = null;
  private waterGain: GainNode | null = null;

  private masterVolume = 0.72;
  private musicMuted = false;
  private sfxMuted = false;
  private quietMoment = false;
  private currentArea: AreaId = 'entrance';
  private waterProximity = 0;

  private schedulerTimer: number | null = null;
  private chordIndex = 0;
  private arpStep = 0;
  private started = false;

  public unlockAndStart(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.setupGraph();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.started) {
      this.started = true;
      this.startAmbientLayers();
      this.startMusicLoop();
    }
  }

  private setupGraph(): void {
    if (!this.ctx) return;
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.masterVolume;

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicMuted ? 0 : 0.42;

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxMuted ? 0 : 0.65;

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = this.sfxMuted ? 0 : 0.48;

    this.reverbNode = this.createImpulseReverb(2.8, 2.2);

    const reverbWet = this.ctx.createGain();
    reverbWet.gain.value = 0.34;

    this.musicGain.connect(this.masterGain);
    this.musicGain.connect(this.reverbNode);
    this.reverbNode.connect(reverbWet);
    reverbWet.connect(this.masterGain);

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
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  private createPinkNoiseBuffer(seconds: number): AudioBuffer {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private startAmbientLayers(): void {
    if (!this.ctx || !this.ambientGain) return;
    const noiseBuffer = this.createPinkNoiseBuffer(4.0);

    // Gentle countryside breeze
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = noiseBuffer;
    windSrc.loop = true;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 340;
    windFilter.Q.value = 0.85;

    const windLfo = this.ctx.createOscillator();
    windLfo.frequency.value = 0.09;
    const windLfoGain = this.ctx.createGain();
    windLfoGain.gain.value = 140;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.14;

    windSrc.connect(windFilter);
    windFilter.connect(this.windGain);
    this.windGain.connect(this.ambientGain);
    windSrc.start();
    windLfo.start();

    // Flowing water murmur near fountain & pond
    const waterSrc = this.ctx.createBufferSource();
    waterSrc.buffer = noiseBuffer;
    waterSrc.loop = true;

    const waterFilter = this.ctx.createBiquadFilter();
    waterFilter.type = 'bandpass';
    waterFilter.frequency.value = 1150;
    waterFilter.Q.value = 1.4;

    this.waterGain = this.ctx.createGain();
    this.waterGain.gain.value = 0.02;

    waterSrc.connect(waterFilter);
    waterFilter.connect(this.waterGain);
    this.waterGain.connect(this.ambientGain);
    waterSrc.start();
  }

  private startMusicLoop(): void {
    if (this.schedulerTimer !== null) return;

    // Gentle romantic progressions per area (Hz frequencies)
    const palettes: Record<AreaId, number[][]> = {
      entrance: [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0], // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 392.0], // G6
      ],
      meadow: [
        [293.66, 369.99, 440.0, 554.37], // Dmaj7
        [246.94, 293.66, 369.99, 440.0], // Bm7
        [196.0, 246.94, 293.66, 369.99], // Gmaj7
        [220.0, 277.18, 329.63, 440.0], // A6
      ],
      'wishing-tree': [
        [261.63, 311.13, 392.0, 466.16], // Cm7 mystical
        [207.65, 261.63, 311.13, 392.0], // Abmaj7
        [233.08, 293.66, 349.23, 440.0], // Bbmaj7
        [196.0, 261.63, 293.66, 392.0], // Gsus4
      ],
      pond: [
        [246.94, 311.13, 369.99, 440.0], // B/E gentle water
        [220.0, 277.18, 329.63, 415.3], // Amaj7
        [185.0, 220.0, 277.18, 329.63], // F#m7
        [196.0, 246.94, 293.66, 392.0], // G6
      ],
      letterbox: [
        [220.0, 261.63, 329.63, 415.3], // Am(maj7) nostalgic
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [196.0, 246.94, 329.63, 392.0], // G6
      ],
      sunset: [
        [174.61, 220.0, 261.63, 329.63], // Fmaj7 golden warmth
        [196.0, 246.94, 293.66, 392.0], // G6
        [220.0, 261.63, 329.63, 493.88], // Am9
        [261.63, 329.63, 392.0, 523.25], // Cmaj
      ],
    };

    const tick = () => {
      if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
      const chords = palettes[this.currentArea] ?? palettes.entrance;
      const chord = chords[this.chordIndex % chords.length];

      if (!this.musicMuted && !this.quietMoment) {
        if (this.arpStep === 0) {
          // Warm sustained string/pad beneath the chord
          this.playSoftPad(chord[0] * 0.5, 4.4);
          this.playSoftPad(chord[1], 4.2);
        }

        const noteFreq = chord[this.arpStep % chord.length];
        const octaveMult = this.arpStep === 3 ? 2 : 1;
        this.playFeltPianoNote(noteFreq * octaveMult, 2.3, 0.12);

        // Occasional tender upper melody sparkle
        if (this.arpStep === 2 && Math.random() < 0.72) {
          this.playFeltPianoNote(chord[2] * 2, 2.6, 0.065);
        }
      }

      // Occasional distant birdsong chirp (less frequent in sunset)
      if (!this.sfxMuted && !this.quietMoment && Math.random() < (this.currentArea === 'sunset' ? 0.14 : 0.36)) {
        this.playBirdChirp();
      }

      this.arpStep = (this.arpStep + 1) % 4;
      if (this.arpStep === 0) {
        this.chordIndex = (this.chordIndex + 1) % chords.length;
      }
    };

    tick();
    this.schedulerTimer = window.setInterval(tick, 1150);
  }

  private playFeltPianoNote(freq: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const oscWarm = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    oscWarm.type = 'sine';
    oscWarm.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.25;

    osc.connect(filter);
    oscWarm.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    osc.start(now);
    oscWarm.start(now);
    osc.stop(now + duration + 0.05);
    oscWarm.stop(now + duration + 0.05);
  }

  private playSoftPad(freq: number, duration: number): void {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.value = 520;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.045, now + 1.2);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private playBirdChirp(): void {
    if (!this.ctx || !this.ambientGain || this.sfxMuted) return;
    const now = this.ctx.currentTime + Math.random() * 0.4;
    const chirps = 2 + Math.floor(Math.random() * 3);
    const baseFreq = 2100 + Math.random() * 950;

    for (let i = 0; i < chirps; i++) {
      const t = now + i * 0.13;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * (1.22 + Math.random() * 0.2), t + 0.065);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.95, t + 0.11);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.035, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

      osc.connect(env);
      env.connect(this.ambientGain);
      osc.start(t);
      osc.stop(t + 0.12);
    }
  }

  public setArea(area: AreaId): void {
    this.currentArea = area;
  }

  public setWaterProximity(amount01: number): void {
    this.waterProximity = Math.max(0, Math.min(1, amount01));
    if (this.waterGain && this.ctx) {
      const target = this.quietMoment ? 0.01 : 0.015 + this.waterProximity * 0.24;
      this.waterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.35);
    }
  }

  public setQuietMoment(quiet: boolean): void {
    this.quietMoment = quiet;
    if (!this.ctx) return;
    if (this.musicGain && !this.musicMuted) {
      this.musicGain.gain.setTargetAtTime(quiet ? 0.09 : 0.42, this.ctx.currentTime, 0.5);
    }
    if (this.windGain) {
      this.windGain.gain.setTargetAtTime(quiet ? 0.03 : 0.14, this.ctx.currentTime, 0.5);
    }
  }

  public updateSettings(settings: {
    masterVolume: number;
    musicMuted: boolean;
    sfxMuted: boolean;
  }): void {
    this.masterVolume = settings.masterVolume;
    this.musicMuted = settings.musicMuted;
    this.sfxMuted = settings.sfxMuted;
    if (!this.ctx) return;

    this.masterGain?.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.06);
    this.musicGain?.gain.setTargetAtTime(
      this.musicMuted ? 0 : this.quietMoment ? 0.09 : 0.42,
      this.ctx.currentTime,
      0.08,
    );
    this.sfxGain?.gain.setTargetAtTime(this.sfxMuted ? 0 : 0.65, this.ctx.currentTime, 0.08);
    this.ambientGain?.gain.setTargetAtTime(this.sfxMuted ? 0 : 0.48, this.ctx.currentTime, 0.08);
  }

  public playFootstep(onStone: boolean, running: boolean): void {
    if (!this.ctx || !this.sfxGain || this.sfxMuted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = onStone ? 'triangle' : 'sine';
    const base = onStone ? 145 + Math.random() * 35 : 88 + Math.random() * 20;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.075);

    const amp = (running ? 0.08 : 0.048) * (onStone ? 1.15 : 0.8);
    env.gain.setValueAtTime(amp, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playPetalPluck(isPositive: boolean): void {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    const now = this.ctx.currentTime;
    const freqs = isPositive ? [523.25, 659.25] : [440.0, 523.25];
    freqs.forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const env = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      env.gain.setValueAtTime(0.0001, now + idx * 0.06);
      env.gain.linearRampToValueAtTime(0.09, now + idx * 0.06 + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.55);
      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.6);
    });
  }

  public playMagicBloom(): void {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    const notes = [392.0, 493.88, 587.33, 659.25, 783.99, 987.77];
    const now = this.ctx.currentTime;
    notes.forEach((freq, i) => {
      const t = now + i * 0.14;
      const osc = this.ctx!.createOscillator();
      const env = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.11, t + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 1.85);
    });
  }

  public playWaterRipple(): void {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.45);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.12, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  public playCoinSplash(): void {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    const now = this.ctx.currentTime;
    // Metallic coin ping then water splash
    const ping = this.ctx.createOscillator();
    const pingEnv = this.ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(2400, now);
    ping.frequency.exponentialRampToValueAtTime(1850, now + 0.18);
    pingEnv.gain.setValueAtTime(0.08, now);
    pingEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    ping.connect(pingEnv);
    pingEnv.connect(this.sfxGain);
    ping.start(now);
    ping.stop(now + 0.28);

    window.setTimeout(() => this.playWaterRipple(), 340);
  }

  public playPaperRustle(): void {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    const now = this.ctx.currentTime;
    const buf = this.createPinkNoiseBuffer(0.35);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.18, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    src.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.3);
  }

  public playMailboxSound(): void {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.linearRampToValueAtTime(255, now + 0.18);
    env.gain.setValueAtTime(0.09, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  public playDiscoverChime(): void {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, idx) => {
      const t = now + idx * 0.075;
      const osc = this.ctx!.createOscillator();
      const env = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.09, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.72);
    });
  }
}

export const audioManager = new GardenAudioManager();
