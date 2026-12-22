/**
 * Lightweight Web Audio synthesizer for G1437: Coral Metronome.
 * Handles autoplay unlock, ambient underwater drone, and game SFX.
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientStarted = false;
    this.ambientGain = null;
  }

  unlock(sharedCtx = null) {
    if (!this.ctx) {
      if (sharedCtx) {
        this.ctx = sharedCtx;
      } else if (typeof window !== "undefined") {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.ambientStarted) {
      this._startAmbient();
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(muted ? 0 : 0.03, this.ctx.currentTime, 0.08);
    }
  }

  _startAmbient() {
    if (!this.ctx) return;
    this.ambientStarted = true;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.value = 65.4; // Deep C2 underwater hum
    osc2.type = "triangle";
    osc2.frequency.value = 98.0; // G2 fifth

    filter.type = "lowpass";
    filter.frequency.value = 240;

    gain.gain.value = this.muted ? 0 : 0.03;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start();
    osc2.start();
    this.ambientGain = gain;
  }

  _tone(freqStart, freqEnd, duration, type = "sine", volume = 0.08) {
    if (this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playJump(onBeat = false) {
    this._tone(onBeat ? 360 : 280, onBeat ? 560 : 420, 0.11, "sine", 0.07);
  }

  playPearl() {
    this._tone(660, 990, 0.12, "triangle", 0.09);
  }

  playFail() {
    this._tone(220, 88, 0.28, "sawtooth", 0.09);
  }

  playLevelComplete() {
    this._tone(523.25, 659.25, 0.14, "triangle", 0.09);
    setTimeout(() => this._tone(659.25, 783.99, 0.18, "triangle", 0.09), 110);
  }

  playVictory() {
    this._tone(523.25, 523.25, 0.12, "triangle", 0.09);
    setTimeout(() => this._tone(659.25, 659.25, 0.12, "triangle", 0.09), 120);
    setTimeout(() => this._tone(783.99, 1046.5, 0.32, "triangle", 0.1), 240);
  }
}
