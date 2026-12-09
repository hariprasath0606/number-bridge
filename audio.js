// Procedural Web Audio API Sound Effects & Background Music Engine
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicPlaying = false;
    this.musicPaused = false;
    this.musicTimer = null;
    this.stepIndex = 0;

    // Upbeat cheerful puzzle melody (C major pentatonic / adventure motif)
    this.melody = [
      523.25, 659.25, 783.99, 659.25,
      880.00, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99,
      659.25, 587.33, 523.25, 0
    ];
    this.bass = [
      130.81, 0, 196.00, 0,
      174.61, 0, 130.81, 0,
      130.81, 0, 196.00, 0,
      146.83, 0, 130.81, 0
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration, type = "sine", volume = 0.14, delay = 0, slideTo = null) {
    if (this.muted || !freq) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(620, 0.06, "triangle", 0.09, 0, 780);
  }

  playPickup(variant = 0) {
    if (variant === 1) {
      this.playTone(587.33, 0.11, "triangle", 0.16);
      this.playTone(880.0, 0.16, "sine", 0.14, 0.06);
    } else {
      this.playTone(523.25, 0.11, "triangle", 0.16);
      this.playTone(783.99, 0.16, "sine", 0.14, 0.06);
    }
  }

  playCombo(streak = 2) {
    const base = 660 + Math.min(streak, 6) * 45;
    this.playTone(base, 0.09, "sine", 0.1, 0.04, base * 1.25);
  }

  playTargetMatched() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => this.playTone(n, 0.16, "triangle", 0.14, idx * 0.06));
  }

  playBridgeOpen() {
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => this.playTone(n, 0.22, "sine", 0.16, idx * 0.075));
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.09, 0.18, 0.27, 0.4, 0.52];
    notes.forEach((n, i) => {
      this.playTone(n, i === notes.length - 1 ? 0.42 : 0.14, "triangle", 0.16, times[i]);
    });
  }

  playError() {
    this.playTone(260, 0.16, "sawtooth", 0.12, 0, 190);
    this.playTone(185, 0.26, "sawtooth", 0.12, 0.14, 130);
  }

  playHit() {
    this.playTone(180, 0.15, "square", 0.13, 0, 75);
    this.playTone(120, 0.18, "sawtooth", 0.1, 0.05, 60);
  }

  playGameOver() {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((n, idx) => this.playTone(n, 0.24, "triangle", 0.14, idx * 0.14));
  }

  playTick() {
    this.playTone(980, 0.045, "sine", 0.06);
  }

  startMusic() {
    this.ensureContext();
    if (this.musicPlaying) return;
    this.musicPlaying = true;
    this.musicPaused = false;

    this.musicTimer = setInterval(() => {
      if (this.muted || !this.musicPlaying || this.musicPaused) return;
      const mel = this.melody[this.stepIndex % this.melody.length];
      const bas = this.bass[this.stepIndex % this.bass.length];

      if (mel > 0) {
        this.playTone(mel, 0.18, "triangle", 0.042);
      }
      if (bas > 0) {
        this.playTone(bas, 0.24, "sine", 0.048);
      }
      this.stepIndex = (this.stepIndex + 1) % this.melody.length;
    }, 240);
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  setPaused(paused) {
    this.musicPaused = paused;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}

window.soundEngine = new SoundEngine();
