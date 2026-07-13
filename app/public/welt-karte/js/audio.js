// Prozedurale Umgebungsgeräusche über die Web Audio API – keine Audiodateien nötig.
// Wind = gefiltertes Rauschen, Regen = hochpassgefiltertes Rauschen,
// Vögel = kurze Sinus-Chirps, Donner = tieffrequente Rauschimpulse.
(function () {
  "use strict";

  class AmbientAudio {
    constructor() {
      this.ctx = null;
      this.enabled = false;
      this.weather = "clear";
      this.daytime = true;
      this.profile = "nature"; // nature | city
      this._timers = [];
    }

    _ensureCtx() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();

      // 4 s weißes Rauschen als gemeinsame Quelle
      const len = this.ctx.sampleRate * 4;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.0;
      this.master.connect(this.ctx.destination);

      // Wind: Rauschen -> Tiefpass, langsam schwankende Lautstärke
      this.windGain = this._noiseChain("lowpass", 420, 0.9);
      // Regen: Rauschen -> Hochpass
      this.rainGain = this._noiseChain("highpass", 1400, 0.5);
      // Stadt: tiefes Verkehrsbrummen
      this.cityGain = this._noiseChain("lowpass", 140, 1.4);
      // Fortbewegung: Zugrattern (Bandpass-Rauschen) und Flugzeugbrummen (Sägezahn)
      this.trainGain = this._noiseChain("bandpass", 320, 2.5);
      const planeOsc = this.ctx.createOscillator();
      planeOsc.type = "sawtooth";
      planeOsc.frequency.value = 68;
      this.planeGain = this.ctx.createGain();
      this.planeGain.gain.value = 0;
      planeOsc.connect(this.planeGain).connect(this.master);
      planeOsc.start();
      this.motion = null;
    }

    // Fortbewegungsgeräusch: 'train' | 'plane' | null
    setMotion(kind) {
      this.motion = kind;
      if (!this.ctx || !this.enabled) return;
      const t = this.ctx.currentTime;
      this.planeGain.gain.setTargetAtTime(kind === "plane" ? 0.25 : 0, t, 0.6);
      if (kind !== "train") this.trainGain.gain.setTargetAtTime(0, t, 0.4);
      if (kind === "train" && !this._trainTimer) this._scheduleTrainClack();
    }

    _scheduleTrainClack() {
      if (!this.enabled || this.motion !== "train") { this._trainTimer = null; return; }
      // Doppelschlag ("da-dumm") wie Räder über Schienenstöße
      const t = this.ctx.currentTime;
      for (const off of [0, 0.14]) {
        this.trainGain.gain.setTargetAtTime(0.5, t + off, 0.015);
        this.trainGain.gain.setTargetAtTime(0.04, t + off + 0.05, 0.05);
      }
      this._trainTimer = setTimeout(() => this._scheduleTrainClack(), 620);
      this._timers.push(this._trainTimer);
    }

    _noiseChain(type, freq, q) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = this.ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter).connect(gain).connect(this.master);
      src.start();
      return gain;
    }

    start() {
      this._ensureCtx();
      if (this.ctx.state === "suspended") this.ctx.resume();
      this.enabled = true;
      this.master.gain.setTargetAtTime(0.22, this.ctx.currentTime, 0.5);
      this._applyWeather();
      this._scheduleBirds();
      this._scheduleThunder();
      this._scheduleWindLfo();
      this._scheduleHorns();
    }

    stop() {
      this.enabled = false;
      if (!this.ctx) return;
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
      this._timers.forEach(clearTimeout);
      this._timers = [];
      this._trainTimer = null;
    }

    setEnvironment(weather, daytime, profile) {
      this.weather = weather;
      this.daytime = daytime;
      if (profile) this.profile = profile;
      if (this.enabled && this.ctx) this._applyWeather();
    }

    _applyWeather() {
      const t = this.ctx.currentTime;
      const windLevel = { clear: 0.25, rain: 0.4, snow: 0.35, fog: 0.2, storm: 0.85 }[this.weather] || 0.25;
      const rainLevel = { clear: 0, rain: 0.5, snow: 0.06, fog: 0, storm: 0.7 }[this.weather] || 0;
      this.windGain.gain.setTargetAtTime(windLevel, t, 1.2);
      this.rainGain.gain.setTargetAtTime(rainLevel, t, 1.2);
      this.cityGain.gain.setTargetAtTime(this.profile === "city" ? 0.5 : 0, t, 1.2);
    }

    // Stadtprofil: gelegentliches Hupen (kurze Rechteck-Töne)
    _scheduleHorns() {
      if (!this.enabled) return;
      if (this.profile === "city" && this.daytime) {
        const t0 = this.ctx.currentTime + Math.random() * 2;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "square";
        osc.frequency.value = 320 + Math.random() * 220;
        const dur = 0.15 + Math.random() * 0.25;
        gain.gain.setValueAtTime(0, t0);
        gain.gain.linearRampToValueAtTime(0.035, t0 + 0.02);
        gain.gain.setValueAtTime(0.035, t0 + dur);
        gain.gain.linearRampToValueAtTime(0, t0 + dur + 0.04);
        osc.connect(gain).connect(this.master);
        osc.start(t0);
        osc.stop(t0 + dur + 0.1);
      }
      this._later(() => this._scheduleHorns(), 4000 + Math.random() * 9000);
    }

    _later(fn, ms) {
      const id = setTimeout(() => { if (this.enabled) fn(); }, ms);
      this._timers.push(id);
    }

    _scheduleWindLfo() {
      if (!this.enabled) return;
      // Böen: Zielwert der Windlautstärke zufällig variieren
      const base = { clear: 0.25, rain: 0.4, snow: 0.35, fog: 0.2, storm: 0.85 }[this.weather] || 0.25;
      this.windGain.gain.setTargetAtTime(base * (0.6 + Math.random() * 0.8), this.ctx.currentTime, 1.5);
      this._later(() => this._scheduleWindLfo(), 2500 + Math.random() * 3500);
    }

    _scheduleBirds() {
      if (!this.enabled) return;
      if (this.profile === "nature" && this.daytime && (this.weather === "clear" || this.weather === "fog")) this._chirp();
      this._later(() => this._scheduleBirds(), 1800 + Math.random() * 4500);
    }

    _chirp() {
      const t0 = this.ctx.currentTime + Math.random() * 0.4;
      const notes = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < notes; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const start = t0 + i * (0.09 + Math.random() * 0.07);
        const f = 2200 + Math.random() * 1800;
        osc.frequency.setValueAtTime(f, start);
        osc.frequency.exponentialRampToValueAtTime(f * (1.2 + Math.random() * 0.4), start + 0.06);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.045, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
        osc.connect(gain).connect(this.master);
        osc.start(start);
        osc.stop(start + 0.12);
      }
    }

    _scheduleThunder() {
      if (!this.enabled) return;
      if (this.weather === "storm") this._thunder();
      this._later(() => this._scheduleThunder(), 6000 + Math.random() * 12000);
    }

    _thunder() {
      const t = this.ctx.currentTime + Math.random();
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(220, t);
      filter.frequency.exponentialRampToValueAtTime(60, t + 2.5);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.9, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 3.2);
      src.connect(filter).connect(gain).connect(this.master);
      src.start(t);
      src.stop(t + 3.5);
      if (this.onThunder) this.onThunder();
    }
  }

  window.AmbientAudio = AmbientAudio;
})();
