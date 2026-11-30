class StudioSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Audio playback gracefully ignored if blocked
    }
  }

  public playColorSelect(colorIndex = 0) {
    const pentatonic = [
      392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 880.0,
    ];
    const freq = pentatonic[colorIndex % pentatonic.length];
    this.playTone(freq, 0.16, 'triangle', 0.1);
    this.playTone(freq * 1.5, 0.1, 'sine', 0.04, 0.02);
  }

  public playToolSelect() {
    this.playTone(520, 0.08, 'sine', 0.06);
  }

  public playUndoRedo(isUndo: boolean) {
    this.playTone(isUndo ? 420 : 540, 0.09, 'triangle', 0.06);
  }

  public playClearCanvas() {
    this.playTone(523.25, 0.1, 'sine', 0.06, 0);
    this.playTone(392.0, 0.14, 'sine', 0.05, 0.06);
  }

  public playPauseToggle(paused: boolean) {
    if (paused) {
      this.playTone(440, 0.1, 'sine', 0.07, 0);
      this.playTone(349.23, 0.12, 'sine', 0.06, 0.08);
    } else {
      this.playTone(349.23, 0.09, 'sine', 0.06, 0);
      this.playTone(440, 0.12, 'sine', 0.07, 0.07);
    }
  }

  public playTickWarning() {
    this.playTone(310, 0.06, 'sine', 0.04);
  }

  public playChallengeComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.3, 'triangle', 0.11, idx * 0.08);
    });
  }

  public playGrandVictory() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.36, 'triangle', 0.12, idx * 0.09);
    });
  }

  public playLifeLost() {
    this.playTone(349.23, 0.18, 'sawtooth', 0.05, 0);
    this.playTone(293.66, 0.22, 'sawtooth', 0.05, 0.14);
    this.playTone(220.0, 0.32, 'triangle', 0.08, 0.28);
  }
}

export const soundEngine = new StudioSoundEngine();
