// Pure Web Audio API Chiptune Sound Synthesizer (No external sound files)

export type SoundEffect =
  | 'click'
  | 'coin'
  | 'flip'
  | 'match'
  | 'win'
  | 'lose'
  | 'yourTurn'
  | 'diceRoll'
  | 'explosion'
  | 'correct'
  | 'wrong'
  | 'selectBlip';

class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      try {
        const saved = window.localStorage.getItem('flipgame_sound_muted');
        this.isMuted = saved === 'true';
      } catch {
        this.isMuted = false;
      }
    }
  }

  private initContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      try {
        window.localStorage.setItem('flipgame_sound_muted', String(muted));
      } catch {
        // Safe catch
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  public play(sfx: SoundEffect): void {
    if (this.isMuted) return;
    const ctx = this.initContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      switch (sfx) {
        case 'click':
          this.playTone(ctx, 440, 'square', 0.04, 0.08, now);
          break;

        case 'coin':
          this.playTone(ctx, 988, 'square', 0.08, 0.1, now);
          this.playTone(ctx, 1319, 'square', 0.25, 0.12, now + 0.08);
          break;

        case 'flip':
          this.playFrequencySweep(ctx, 300, 700, 'triangle', 0.08, 0.08, now);
          break;

        case 'match':
          this.playTone(ctx, 523.25, 'triangle', 0.08, 0.1, now); // C5
          this.playTone(ctx, 659.25, 'triangle', 0.08, 0.1, now + 0.08); // E5
          this.playTone(ctx, 783.99, 'triangle', 0.15, 0.12, now + 0.16); // G5
          break;

        case 'win':
          // 8-bit fanfare arpeggio
          [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
            this.playTone(ctx, freq, 'square', 0.12, 0.1, now + i * 0.1);
          });
          this.playTone(ctx, 1318.51, 'square', 0.35, 0.15, now + 0.42);
          break;

        case 'lose':
          // descending sad 8-bit tone
          this.playFrequencySweep(ctx, 440, 180, 'sawtooth', 0.4, 0.12, now);
          break;

        case 'yourTurn':
          // crystal ping
          this.playTone(ctx, 880, 'sine', 0.08, 0.12, now);
          this.playTone(ctx, 1760, 'sine', 0.2, 0.15, now + 0.06);
          break;

        case 'selectBlip':
          this.playTone(ctx, 620, 'square', 0.05, 0.08, now);
          break;

        case 'correct':
          this.playTone(ctx, 880, 'triangle', 0.1, 0.1, now);
          this.playTone(ctx, 1174.66, 'triangle', 0.2, 0.12, now + 0.08);
          break;

        case 'wrong':
          this.playTone(ctx, 160, 'sawtooth', 0.25, 0.12, now);
          break;

        case 'diceRoll':
          this.playNoise(ctx, 0.15, 0.08, now);
          break;

        case 'explosion':
          this.playNoise(ctx, 0.4, 0.15, now, true);
          break;
      }
    } catch {
      // Audio autoplay policy or browser restriction safe catch
    }
  }

  private playTone(
    ctx: AudioContext,
    frequency: number,
    type: OscillatorType,
    duration: number,
    volume: number,
    startTime: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, startTime);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  private playFrequencySweep(
    ctx: AudioContext,
    fromFreq: number,
    toFreq: number,
    type: OscillatorType,
    duration: number,
    volume: number,
    startTime: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(fromFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(toFreq, startTime + duration);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  private playNoise(
    ctx: AudioContext,
    duration: number,
    volume: number,
    startTime: number,
    isLowPass = false
  ): void {
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    if (isLowPass) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, startTime);
      filter.frequency.linearRampToValueAtTime(100, startTime + duration);
      noise.connect(filter);
      filter.connect(gain);
    } else {
      noise.connect(gain);
    }

    gain.connect(ctx.destination);
    noise.start(startTime);
    noise.stop(startTime + duration);
  }
}

export const soundManager = new SoundManager();
