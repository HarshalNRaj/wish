// Gentle synthesized Web Audio ambient music box / midnight pad loop (zero external audio dependencies)
class AmbientMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private playing = false;
  private step = 0;

  // Warm reflective New Year chord progression (Hz)
  private readonly chords: number[][] = [
    [220.0, 277.18, 329.63, 440.0], // A major / soft emerald warmth
    [185.0, 220.0, 277.18, 369.99], // F#m7
    [146.83, 220.0, 277.18, 329.63], // Dmaj7
    [164.81, 246.94, 293.66, 369.99], // E6sus
  ];

  private readonly melodyNotes: number[] = [
    659.25, 554.37, 493.88, 554.37, 659.25, 739.99, 659.25, 440.0,
  ];

  start(): void {
    if (this.playing) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.playing = true;
    const now = this.ctx.currentTime;
    this.masterGain?.gain.cancelScheduledValues(now);
    this.masterGain?.gain.linearRampToValueAtTime(0.18, now + 0.9);

    this.playTick();
    this.timer = window.setInterval(() => this.playTick(), 1900);
  }

  stop(): void {
    if (!this.playing) return;
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  private playTick(): void {
    if (!this.ctx || !this.masterGain || !this.playing) return;
    const now = this.ctx.currentTime;

    // Soft sustained pad chord every 2 steps
    if (this.step % 2 === 0) {
      const chord = this.chords[(this.step / 2) % this.chords.length];
      chord.forEach((freq) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 0.7);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 3.9);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + 4.1);
      });
    }

    // Delicate music-box bell note
    const note = this.melodyNotes[this.step % this.melodyNotes.length];
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(note, now + 0.15);

    gain.gain.setValueAtTime(0.0001, now + 0.15);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.19);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 1.85);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now + 0.15);
    osc.stop(now + 2.0);

    this.step += 1;
  }
}

export const ambientMusic = new AmbientMusicPlayer();
