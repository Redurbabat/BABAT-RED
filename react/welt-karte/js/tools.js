// Werkzeuge: Entfernungsmessung, Favoriten (localStorage), Teilen-Links,
// Foto-Export und Geografie-Quiz.
(function () {
  "use strict";

  const EARTH_KM = 6371;

  function haversineKm(a, b) {
    const rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    const s = Math.sin(dLat / 2) ** 2 +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * EARTH_KM * Math.asin(Math.sqrt(s));
  }

  function pathDistanceKm(points) {
    let sum = 0;
    for (let i = 1; i < points.length; i++) sum += haversineKm(points[i - 1], points[i]);
    return sum;
  }

  // ---- Favoriten mit Notizen, dauerhaft im Browser gespeichert ----
  class Favorites {
    constructor(key) {
      this.key = key;
      try { this.items = JSON.parse(localStorage.getItem(key)) || []; }
      catch (e) { this.items = []; }
      this.onChange = null;
    }
    _save() {
      localStorage.setItem(this.key, JSON.stringify(this.items));
      if (this.onChange) this.onChange(this.items);
    }
    add(item) { this.items.push(item); this._save(); }
    remove(index) { this.items.splice(index, 1); this._save(); }
    list() { return this.items; }
  }

  // ---- Teilen: Ansicht, Sprache, Ebenen und Zeit im URL-Hash kodieren ----
  function buildShareHash(state) {
    const parts = [
      "v=" + [state.lat.toFixed(3), state.lon.toFixed(3), state.dist.toFixed(3)].join(","),
      "l=" + state.lang,
      "L=" + state.layers.join(",")
    ];
    if (!state.autoTime) parts.push("t=" + state.time.toFixed(2));
    if (state.history && state.history !== "off") parts.push("h=" + state.history);
    return "#" + parts.join("&");
  }

  function parseShareHash(hash) {
    if (!hash || hash.length < 2) return null;
    const out = {};
    for (const part of hash.slice(1).split("&")) {
      const [k, v] = part.split("=");
      if (k === "v" && v) {
        const [lat, lon, dist] = v.split(",").map(Number);
        if ([lat, lon, dist].every(Number.isFinite)) out.view = { lat, lon, dist };
      }
      if (k === "l" && v) out.lang = v;
      if (k === "L" && v != null) out.layers = v ? v.split(",") : [];
      if (k === "t" && v) out.time = parseFloat(v);
      if (k === "h" && v) out.history = v;
    }
    return out;
  }

  // ---- Fotomodus: aktuellen Frame als PNG herunterladen ----
  function downloadCanvasPng(canvas, filename) {
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = filename;
    a.click();
  }

  // ---- Geografie-Quiz: Orte auf dem Globus finden ----
  class Quiz {
    constructor(cities, rounds) {
      this.rounds = rounds || 5;
      // Pool: bekannte Großstädte und alle kurdisch geprägten Städte
      const pool = cities.filter(c => c.pop > 400000 || c.ku);
      this.targets = [];
      const used = new Set();
      while (this.targets.length < this.rounds && used.size < pool.length) {
        const i = Math.floor(Math.random() * pool.length);
        if (used.has(i)) continue;
        used.add(i);
        this.targets.push(pool[i]);
      }
      this.round = 0;
      this.score = 0;
      this.done = false;
    }
    current() { return this.targets[this.round]; }
    // Punktevergabe: 1000 bei Volltreffer, linear fallend bis 0 bei >= 5000 km
    guess(ll) {
      const target = this.current();
      const distKm = haversineKm(ll, target);
      const points = Math.max(0, Math.round(1000 * (1 - distKm / 5000)));
      this.score += points;
      this.round++;
      if (this.round >= this.targets.length) this.done = true;
      return { target, distKm, points, score: this.score, done: this.done };
    }
  }

  // ---- Wissensquiz (Mehrfachauswahl); erste Antwort im Datensatz ist die richtige ----
  class MCQuiz {
    constructor(questions, count) {
      const pool = [...questions];
      const target = Math.min(count || 8, pool.length);
      this.items = [];
      while (this.items.length < target) {
        const i = Math.floor(Math.random() * pool.length);
        this.items.push(pool.splice(i, 1)[0]);
      }
      this.round = 0;
      this.score = 0;
      this.done = false;
      this._shuffle();
    }
    _shuffle() {
      const item = this.items[this.round];
      this.order = item.answers.map((_, i) => i);
      for (let i = this.order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.order[i], this.order[j]] = [this.order[j], this.order[i]];
      }
    }
    current() {
      const item = this.items[this.round];
      return { q: item.q, answers: this.order.map(i => item.answers[i]) };
    }
    // idx: Index in der gemischten Anzeige; richtig ist Original-Index 0
    answer(idx) {
      const correct = this.order[idx] === 0;
      const correctIdx = this.order.indexOf(0);
      if (correct) this.score++;
      this.round++;
      this.done = this.round >= this.items.length;
      if (!this.done) this._shuffle();
      return { correct, correctIdx, score: this.score, total: this.items.length, done: this.done };
    }
  }

  window.Tools = { haversineKm, pathDistanceKm, Favorites, buildShareHash, parseShareHash, downloadCanvasPng, Quiz, MCQuiz };
})();
