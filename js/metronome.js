/**
 * Single atoll-current metronome node with a sliding pendulum weight.
 * Lower weight (0.0) = faster tempo; higher weight (1.0) = slower tempo.
 */
export class MetronomeNode {
  constructor(id, label, color, { minBpm = 60, maxBpm = 140, weight = 0.5, phaseOffset = 0 } = {}) {
    this.id = id;
    this.label = label;
    this.color = color;
    this.minBpm = minBpm;
    this.maxBpm = maxBpm;
    this.weight = Math.max(0, Math.min(1, weight));
    this.elapsed = 0;
    this.beatCount = 1;
    this.phase = phaseOffset % 1;
    this.pulse = 1;
    this.swingAngle = 0;
  }

  get bpm() {
    // Sliding the weight down (toward 1.0) slows the pendulum down
    return Math.round(this.maxBpm - this.weight * (this.maxBpm - this.minBpm));
  }

  get beatDuration() {
    return 60 / this.bpm;
  }

  setWeight(value) {
    this.weight = Math.max(0, Math.min(1, value));
  }

  nudgeWeight(delta) {
    this.setWeight(this.weight + delta);
  }

  reset({ weight = this.weight, phaseOffset = 0 } = {}) {
    this.weight = Math.max(0, Math.min(1, weight));
    this.elapsed = 0;
    this.beatCount = 1;
    this.phase = phaseOffset % 1;
    this.pulse = 1;
    this.swingAngle = 0;
  }

  isActiveBeat() {
    // Active (solid) during the first half of each 2-beat cycle
    return this.beatCount % 2 === 1;
  }

  isOnBeatWindow(tolerance = 0.14) {
    return this.phase <= tolerance || this.phase >= 1 - tolerance;
  }

  update(dt, onTick) {
    const dur = this.beatDuration;
    this.elapsed += dt;
    this.pulse = Math.max(0, this.pulse - dt * 3.6);

    while (this.elapsed >= dur) {
      this.elapsed -= dur;
      this.beatCount += 1;
      this.pulse = 1;
      if (onTick) onTick(this);
    }

    this.phase = this.elapsed / dur;
    // Continuous pendulum swing synced to beat phase
    const direction = this.beatCount % 2 === 1 ? 1 : -1;
    this.swingAngle = direction * Math.cos(this.phase * Math.PI) * 0.58;
  }
}

/**
 * Two-node atoll-current metronome controller.
 * Coordinates Node A (Coral Red current) and Node B (Tide Blue current).
 */
export class Metronome {
  constructor() {
    this.nodeA = new MetronomeNode("A", "Node A", "#ff6b6b", { minBpm: 60, maxBpm: 140, weight: 0.45 });
    this.nodeB = new MetronomeNode("B", "Node B", "#4cc9f0", { minBpm: 60, maxBpm: 140, weight: 0.55, phaseOffset: 0.5 });
    this.nodeC = new MetronomeNode("C", "Node C", "#c77dff", { minBpm: 60, maxBpm: 140, weight: 0.5, phaseOffset: 0.25 });
    this.nodeCEnabled = false;
    this.muted = false;
    this.audioCtx = null;
  }

  get bpm() {
    return this.nodeA.bpm;
  }

  get pulse() {
    const base = Math.max(this.nodeA.pulse, this.nodeB.pulse);
    return this.nodeCEnabled ? Math.max(base, this.nodeC.pulse) : base;
  }

  configure(levelConfig) {
    const cfgA = levelConfig?.nodeA || { weight: 0.45, minBpm: 60, maxBpm: 140, phaseOffset: 0 };
    const cfgB = levelConfig?.nodeB || { weight: 0.55, minBpm: 60, maxBpm: 140, phaseOffset: 0.5 };
    this.nodeA.minBpm = cfgA.minBpm ?? 60;
    this.nodeA.maxBpm = cfgA.maxBpm ?? 140;
    this.nodeA.reset({ weight: cfgA.weight ?? 0.45, phaseOffset: cfgA.phaseOffset ?? 0 });

    this.nodeB.minBpm = cfgB.minBpm ?? 60;
    this.nodeB.maxBpm = cfgB.maxBpm ?? 140;
    this.nodeB.reset({ weight: cfgB.weight ?? 0.55, phaseOffset: cfgB.phaseOffset ?? 0.5 });

    if (levelConfig?.nodeC) {
      this.nodeCEnabled = true;
      const cfgC = levelConfig.nodeC;
      this.nodeC.minBpm = cfgC.minBpm ?? 60;
      this.nodeC.maxBpm = cfgC.maxBpm ?? 140;
      this.nodeC.reset({ weight: cfgC.weight ?? 0.5, phaseOffset: cfgC.phaseOffset ?? 0.25 });
    } else {
      this.nodeCEnabled = false;
    }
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
    return this.nodeA.isActiveBeat();
  }

  isEvenBeat() {
    return this.nodeB.isActiveBeat();
  }

  isNodeCBeat() {
    return this.nodeCEnabled && this.nodeC.isActiveBeat();
  }

  isOnBeatWindow(tolerance = 0.14) {
    return (
      this.nodeA.isOnBeatWindow(tolerance) ||
      this.nodeB.isOnBeatWindow(tolerance) ||
      (this.nodeCEnabled && this.nodeC.isOnBeatWindow(tolerance))
    );
  }

  update(dt) {
    this.nodeA.update(dt, () => this._playTick(520, 260, 0.09));
    this.nodeB.update(dt, () => this._playTick(390, 195, 0.07));
    if (this.nodeCEnabled) {
      this.nodeC.update(dt, () => this._playTick(660, 330, 0.06));
    }
  }

  _playTick(startFreq, endFreq, volume) {
    if (this.muted || !this.audioCtx || this.audioCtx.state !== "running") return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.055);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }
}
