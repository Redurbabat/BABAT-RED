// Geführte Touren: automatische Kamerafahrt von Station zu Station,
// Infopanel je Halt, optionale Erzählerstimme (Sprachausgabe).
(function () {
  "use strict";

  class TourPlayer {
    // deps: { globe, showStop(stop), narrate(), stopNarration(), onUpdate(state), onEnd() }
    constructor(deps) {
      this.deps = deps;
      this.tour = null;
      this.idx = 0;
      this.playing = false;
      this.voice = true;
      this._timer = null;
      this.stops = [];
    }

    load(tour) {
      const cityById = Object.fromEntries(window.CITIES.map(c => [c.id, c]));
      const poiById = Object.fromEntries(window.POIS.map(p => [p.id, p]));
      this.tour = tour;
      this.stops = tour.stops
        .map(s => ({ kind: s.kind, item: s.kind === "city" ? cityById[s.ref] : poiById[s.ref] }))
        .filter(s => s.item);
    }

    start(tour) {
      this.load(tour);
      this.idx = 0;
      this.playing = true;
      this._goto(0);
    }

    _goto(i) {
      clearTimeout(this._timer);
      this.deps.stopNarration();
      if (i < 0) i = 0;
      if (i >= this.stops.length) { this.stop(); return; }
      this.idx = i;
      const stop = this.stops[i];
      this.deps.globe.flyTo(stop.item.lat, stop.item.lon, 1.18, 2.2);
      this.deps.onUpdate(this.state());
      // Nach der Anflugphase Info anzeigen und ggf. vorlesen, dann automatisch weiter
      this._timer = setTimeout(() => {
        this.deps.showStop(stop);
        if (this.voice) this.deps.narrate();
        if (this.playing) {
          this._timer = setTimeout(() => { if (this.playing) this._goto(this.idx + 1); }, 11000);
        }
      }, 2400);
    }

    next() { this._goto(this.idx + 1); }
    prev() { this._goto(this.idx - 1); }

    togglePlay() {
      this.playing = !this.playing;
      if (this.playing) this._goto(this.idx);
      else { clearTimeout(this._timer); this.deps.stopNarration(); }
      this.deps.onUpdate(this.state());
    }

    setVoice(on) { this.voice = on; if (!on) this.deps.stopNarration(); }

    stop() {
      this.playing = false;
      clearTimeout(this._timer);
      this.deps.stopNarration();
      this.tour = null;
      this.deps.onEnd();
    }

    state() {
      return {
        active: !!this.tour,
        playing: this.playing,
        index: this.idx,
        total: this.stops.length
      };
    }
  }

  window.TourPlayer = TourPlayer;
})();
