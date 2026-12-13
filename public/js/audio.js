// Procedural Web Audio API Horror Sound Engine (zero external asset dependencies)

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.humGain = null;
    this.humOsc1 = null;
    this.humOsc2 = null;
    this.blenderNodes = null;
    this.lastHeartbeat = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.7;
    this.master.connect(this.ctx.destination);

    this._startFluorescentHum();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.04);
    }
  }

  _startFluorescentHum() {
    const t = this.ctx.currentTime;
    this.humGain = this.ctx.createGain();
    this.humGain.gain.setValueAtTime(0.032, t);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;

    this.humOsc1 = this.ctx.createOscillator();
    this.humOsc1.type = 'sawtooth';
    this.humOsc1.frequency.value = 60;

    this.humOsc2 = this.ctx.createOscillator();
    this.humOsc2.type = 'triangle';
    this.humOsc2.frequency.value = 120.5;

    this.humOsc1.connect(filter);
    this.humOsc2.connect(filter);
    filter.connect(this.humGain);
    this.humGain.connect(this.master);

    this.humOsc1.start();
    this.humOsc2.start();
  }

  setPowerHum(on) {
    if (!this.humGain || !this.ctx) return;
    this.humGain.gain.setTargetAtTime(on ? 0.032 : 0.002, this.ctx.currentTime, 0.08);
  }

  _createNoiseBuffer(duration = 1.0) {
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  playClick() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(160, t + 0.05);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  playPour() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._createNoiseBuffer(0.55);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(700, t);
    filter.frequency.linearRampToValueAtTime(1500, t + 0.5);
    filter.Q.value = 3.5;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.52);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  playTopping(type) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (type === 'ice') {
      [1800, 2400, 2100].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.055);
        g.gain.setValueAtTime(0.12, t + idx * 0.055);
        g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.055 + 0.09);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t + idx * 0.055);
        osc.stop(t + idx * 0.055 + 0.1);
      });
    } else if (type === 'salt') {
      const src = this.ctx.createBufferSource();
      src.buffer = this._createNoiseBuffer(0.22);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 3500;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      src.start(t);
    } else {
      // pearls plop
      [260, 320, 290].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.06);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.6, t + idx * 0.06 + 0.06);
        g.gain.setValueAtTime(0.15, t + idx * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.06 + 0.08);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t + idx * 0.06);
        osc.stop(t + idx * 0.06 + 0.09);
      });
    }
  }

  startBlender(quietLevel = 0) {
    if (!this.ctx || this.blenderNodes) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, t);
    osc.frequency.linearRampToValueAtTime(165, t + 0.25);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer(2.0);
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 1.4;

    const g = this.ctx.createGain();
    const vol = Math.max(0.09, 0.25 - quietLevel * 0.05);
    g.gain.setValueAtTime(0.01, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.15);

    osc.connect(filter);
    noise.connect(filter);
    filter.connect(g);
    g.connect(this.master);

    osc.start(t);
    noise.start(t);
    this.blenderNodes = { osc, noise, g };
  }

  stopBlender() {
    if (!this.ctx || !this.blenderNodes) return;
    const t = this.ctx.currentTime;
    const { osc, noise, g } = this.blenderNodes;
    g.gain.setTargetAtTime(0.0001, t, 0.05);
    setTimeout(() => {
      try {
        osc.stop();
        noise.stop();
      } catch {
        // ignore already stopped
      }
    }, 180);
    this.blenderNodes = null;
  }

  playBell() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [1318, 2637].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(i === 0 ? 0.18 : 0.07, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.9);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  }

  playShutter() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._createNoiseBuffer(0.42);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(360, t);
    filter.frequency.linearRampToValueAtTime(140, t + 0.38);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  playBreaker(on) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(on ? 140 : 95, t);
    osc.frequency.exponentialRampToValueAtTime(on ? 380 : 40, t + 0.12);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.16);
    this.setPowerHum(on);
  }

  playKnock() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [0, 0.22, 0.42].forEach((offset) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, t + offset);
      osc.frequency.exponentialRampToValueAtTime(42, t + offset + 0.11);
      g.gain.setValueAtTime(0.45, t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.13);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + offset);
      osc.stop(t + offset + 0.14);
    });
  }

  playHorrorSting() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Dissonant tritone + sub drop
    [62, 131, 185, 466].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.linearRampToValueAtTime(freq * (idx % 2 === 0 ? 0.85 : 1.07), t + 0.9);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1100;
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.0);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 1.05);
    });
  }

  playCustomerArrive(isAnomaly) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (!isAnomaly) {
      this.playBell();
      return;
    }
    // Slightly detuned creepy bell + low drone
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1244, t);
    osc.frequency.linearRampToValueAtTime(1180, t + 0.7);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.9);

    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(52, t);
    sg.gain.setValueAtTime(0.16, t);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
    sub.connect(sg);
    sg.connect(this.master);
    sub.start(t);
    sub.stop(t + 1.15);
  }

  playCash() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [880, 1174].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + i * 0.08);
      g.gain.setValueAtTime(0.16, t + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.25);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + i * 0.08);
      osc.stop(t + i * 0.08 + 0.28);
    });
  }

  playTrash() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._createNoiseBuffer(0.2);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 600;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  tickHeartbeat(nowMs, sanity) {
    if (!this.ctx || sanity > 45) return;
    const interval = 520 + (sanity / 45) * 650;
    if (nowMs - this.lastHeartbeat < interval) return;
    this.lastHeartbeat = nowMs;

    const t = this.ctx.currentTime;
    const vol = Math.min(0.32, (50 - sanity) / 140);
    [0, 0.18].forEach((offset, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 58 : 48, t + offset);
      osc.frequency.exponentialRampToValueAtTime(28, t + offset + 0.12);
      g.gain.setValueAtTime(vol, t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.14);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + offset);
      osc.stop(t + offset + 0.15);
    });
  }
}
