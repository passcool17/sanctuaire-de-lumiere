// Procedural 16-bit chiptune Web Audio SFX & gentle adventure BGM
export class RetroAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.bgmMode = 'courtyard'; // 'courtyard' | 'temple' | 'none'
    try {
      this.muted = localStorage.getItem('sol.muted') === '1';
    } catch (_) {}
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    return true;
  }

  setMuted(m) {
    this.muted = !!m;
    try { localStorage.setItem('sol.muted', this.muted ? '1' : '0'); } catch (_) {}
    if (this.muted) this.stopBgm();
    else if (this.unlocked && this.bgmMode !== 'none') this.startBgm(this.bgmMode);
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  tone(freq, dur, type = 'square', vol = 0.09, slideTo = null, delay = 0) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  noise(dur, vol = 0.08, delay = 0) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  }

  sfxSlash() {
    this.noise(0.07, 0.06);
    this.tone(540, 0.09, 'sawtooth', 0.07, 190);
  }
  sfxPotBreak() {
    this.noise(0.11, 0.1);
    this.tone(320, 0.06, 'triangle', 0.08, 120);
    this.tone(480, 0.05, 'square', 0.05, 220, 0.03);
  }
  sfxEnemyHit() {
    this.tone(260, 0.08, 'square', 0.09, 130);
    this.noise(0.05, 0.06);
  }
  sfxEnemyDefeat() {
    this.tone(330, 0.07, 'square', 0.08, 440, 0);
    this.tone(440, 0.07, 'square', 0.08, 660, 0.06);
    this.noise(0.12, 0.07, 0.05);
  }
  sfxHurt() {
    this.tone(190, 0.14, 'sawtooth', 0.11, 75);
    this.noise(0.09, 0.08);
  }
  sfxPickup() {
    this.tone(659, 0.07, 'triangle', 0.1, null, 0);
    this.tone(880, 0.12, 'triangle', 0.1, null, 0.06);
  }
  sfxSwitch() {
    // Classic secret chime!
    const notes = [523, 587, 659, 784, 988];
    notes.forEach((n, i) => this.tone(n, 0.11, 'triangle', 0.09, null, i * 0.065));
  }
  sfxChest() {
    const notes = [392, 440, 494, 523, 659, 784];
    notes.forEach((n, i) => this.tone(n, i === 5 ? 0.35 : 0.1, 'square', 0.08, null, i * 0.09));
  }
  sfxDoorUnlock() {
    this.tone(280, 0.08, 'square', 0.08, 350, 0);
    this.tone(523, 0.16, 'triangle', 0.1, 659, 0.08);
  }
  sfxVictory() {
    const melody = [
      [523, 0.12], [659, 0.12], [784, 0.12], [1046, 0.25],
      [880, 0.12], [988, 0.12], [1046, 0.45]
    ];
    let t = 0;
    for (const [f, d] of melody) {
      this.tone(f, d, 'triangle', 0.11, null, t);
      this.tone(f * 0.5, d, 'sine', 0.06, null, t);
      t += d + 0.02;
    }
  }
  sfxTalk() {
    this.tone(420 + Math.random() * 80, 0.04, 'triangle', 0.05);
  }

  startBgm(mode = 'courtyard') {
    this.bgmMode = mode;
    if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
    if (this.muted || mode === 'none') return;
    // Gentle medieval/adventure 16-bit arpeggio loop (low volume so SFX shine)
    const courtyardNotes = [262, 330, 392, 523, 440, 392, 330, 294, 349, 440, 523, 440, 392, 330, 294, 262];
    const templeNotes    = [220, 262, 330, 294, 220, 247, 294, 262, 196, 247, 294, 262, 220, 196, 165, 196];
    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const seq = this.bgmMode === 'temple' ? templeNotes : courtyardNotes;
      const n = seq[this.bgmStep % seq.length];
      this.tone(n, 0.22, 'triangle', 0.028);
      if (this.bgmStep % 4 === 0) this.tone(n * 0.5, 0.35, 'sine', 0.022);
      this.bgmStep++;
    }, 340);
  }

  stopBgm() {
    if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
  }
}
