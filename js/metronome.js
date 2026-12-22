/**
 * Metronome rhythm engine.
 * Tracks BPM, continuous beat phase [0, 1), beat parity (odd/even),
 * pulse decay for visual feedback, and optional Web Audio tick sound.
 */
export class Metronome {
  constructor(bpm = 96, beatsPerMeasure = 4) {
    this.bpm = bpm;
    this.beatsPerMeasure = beatsPerMeasure;
    this.beatDuration = 60 / bpm;
    this.elapsed = 0;
    this.beatCount = 1; // 1-indexed so first beat is odd
    this.phase = 0;
    this.pulse = 1;
    this.muted = false;
    this.onBeatCallbacks = [];
    this.audioCtx = null;
  }

  configure(bpm, beatsPerMeasure = 4) {
    this.bpm = bpm;
    this.beatsPerMeasure = beatsPerMeasure;
    this.beatDuration = 60 / bpm;
    this.reset();
  }

  reset() {
    this.elapsed = 0;
    this.beatCount = 1;
    this.phase = 0;
    this.pulse = 1;
  }

  onBeat(callback) {
    this.onBeatCallbacks.push(callback);
  }

  unlockAudio() {
    if (this.audioCtx || typeof window === "undefined") return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      this.audioCtx = new AudioContextClass();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  isOddBeat() {
    return this.beatCount % 2 === 1;
  }

  isEvenBeat() {
    return this.beatCount % 2 === 0;
  }

  getBeatInMeasure() {
    return ((this.beatCount - 1) % this.beatsPerMeasure) + 1;
  }

  /**
   * Returns true if the current phase is close to a beat boundary.
   */
  isOnBeatWindow(tolerance = 0.14) {
    return this.phase <= tolerance || this.phase >= 1 - tolerance;
  }

  update(dt) {
    this.elapsed += dt;
    this.pulse = Math.max(0, this.pulse - dt * 3.8);

    while (this.elapsed >= this.beatDuration) {
      this.elapsed -= this.beatDuration;
      this.beatCount += 1;
      this.pulse = 1;
      this._playTick();
      for (const cb of this.onBeatCallbacks) {
        cb(this.beatCount, this.getBeatInMeasure());
      }
    }

    this.phase = this.elapsed / this.beatDuration;
  }

  _playTick() {
    if (this.muted || !this.audioCtx || this.audioCtx.state !== "running") return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    const isDownbeat = this.getBeatInMeasure() === 1;

    osc.type = "triangle";
    osc.frequency.setValueAtTime(isDownbeat ? 660 : 440, now);
    osc.frequency.exponentialRampToValueAtTime(isDownbeat ? 330 : 220, now + 0.055);

    gain.gain.setValueAtTime(isDownbeat ? 0.12 : 0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }
}
