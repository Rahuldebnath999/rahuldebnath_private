/**
 * Minimal, zero-dependency Web Audio API ambient harmonic pad.
 * Starts muted and only creates an AudioContext on user gesture.
 * Plays a whisper-soft, warm Fmaj9 atmospheric chord with gentle breath modulation.
 */
export class AmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscNodes: OscillatorNode[] = [];
  private lfoNodes: OscillatorNode[] = [];
  private playing = false;

  private ensureContext(): void {
    if (this.ctx) return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0;

    // Warm, velvety low-pass filter so the pad stays silky behind the visuals
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 540;
    filter.Q.value = 0.7;

    // Subtle filter breath LFO
    const filterLfo = ctx.createOscillator();
    const filterLfoGain = ctx.createGain();
    filterLfo.type = 'sine';
    filterLfo.frequency.value = 0.065;
    filterLfoGain.gain.value = 170;
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(filter.frequency);
    filterLfo.start();
    this.lfoNodes.push(filterLfo);

    filter.connect(master);
    master.connect(ctx.destination);

    // Gentle Fmaj9 voicing (F2, C3, E3, G3, A3) with slight warm chorus detuning
    const freqs = [87.31, 130.81, 164.81, 196.0, 220.0];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx % 2 === 0 ? -1 : 1) * (3 + idx * 1.2);
      voiceGain.gain.value = idx === 0 ? 0.22 : 0.075;

      // Soft independent swell per voice
      const ampLfo = ctx.createOscillator();
      const ampLfoGain = ctx.createGain();
      ampLfo.type = 'sine';
      ampLfo.frequency.value = 0.045 + idx * 0.017;
      ampLfoGain.gain.value = voiceGain.gain.value * 0.35;
      ampLfo.connect(ampLfoGain);
      ampLfoGain.connect(voiceGain.gain);
      ampLfo.start();
      this.lfoNodes.push(ampLfo);

      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start();
      this.oscNodes.push(osc);
    });

    this.ctx = ctx;
    this.masterGain = master;
  }

  public async setMuted(muted: boolean): Promise<boolean> {
    if (!muted) {
      this.ensureContext();
      if (!this.ctx || !this.masterGain) return true;
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.14, now + 1.8);
      this.playing = true;
      return false;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.9);
    }
    this.playing = false;
    return true;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public destroy(): void {
    this.oscNodes.forEach((o) => {
      try {
        o.stop();
      } catch {
        // already stopped
      }
    });
    this.lfoNodes.forEach((o) => {
      try {
        o.stop();
      } catch {
        // already stopped
      }
    });
    this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    this.masterGain = null;
    this.oscNodes = [];
    this.lfoNodes = [];
    this.playing = false;
  }
}
