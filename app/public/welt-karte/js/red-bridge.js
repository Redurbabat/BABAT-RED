/* ============================================================
 * 🔗 RED-Bridge — verbindet die eingebettete Welt-Karte mit der BABAT-RED-Shell.
 *
 * Nicht-invasiv: verändert KEINEN Bestandscode der Welt-Karte. Die Sprache wird
 * über das vorhandene #langSelect-Dropdown + das bereits registrierte
 * "change"-Event gesetzt (app.js reagiert darauf mit applyI18n inkl. RTL).
 *
 * Kommunikation ausschließlich same-origin (Parent liegt unter derselben Origin
 * wie diese eingebettete Kopie: /react/welt-karte/…). event.origin wird geprüft.
 *
 * Nachrichten vom Parent → hier:
 *   { type: "red:setLang", lang: "de" | "kmr" | "ckb" | "en" | "ar" | "tr" | "fa" }
 *   { type: "red:setTheme", theme: "dark" | "light" }
 *   { type: "red:suche", q } | { type: "red:tour" } | { type: "red:layer", layer, on }
 *   { type: "red:history", periode }
 *   { type: "red:aktion", id }   → vorhandenen Knopf klicken (Whitelist ERLAUBTE_BTN)
 *   { type: "red:schalter", id, on } → Checkbox setzen (ERLAUBTE_CB)
 *   { type: "red:wahl", id, wert }   → <select> setzen (ERLAUBTE_SELECT)
 *   { type: "red:regler", id, wert } → Schieberegler setzen (ERLAUBTE_RANGE)
 *   { type: "red:ping" }
 * Nachrichten hier → Parent:
 *   { source: "welt-karte", type: "red:ready" }
 *   { source: "welt-karte", type: "red:pong" }
 * ============================================================ */
(function () {
  "use strict";

  // Nur im eingebetteten Zustand aktiv — als Vollseite tut die Brücke nichts.
  if (window.top === window.self) return;

  var pendingLang = null;

  // Whitelists: RED darf NUR diese bereits vorhandenen Bedienelemente auslösen.
  var ERLAUBTE_BTN = {
    reset: "btnReset", walk: "btnWalk", exitwalk: "btnExitWalk",
    boat: "btnBoat", vehicle: "btnVehicle", drone: "btnDrone",
    measure: "btnMeasure", readaloud: "btnReadAloud", culturequiz: "btnCultureQuiz",
    route: "btnRoute", sources: "btnSources", photo: "btnPhoto", third: "btnThird",
  };
  var ERLAUBTE_CB = {
    weather: "liveWeatherCb", contrast: "contrastCb", sound: "soundCb",
    timeauto: "timeAuto", online: "onlineCb",
  };
  var ERLAUBTE_SELECT = { season: "seasonSelect", quality: "qualitySelect" };
  var ERLAUBTE_RANGE = { time: "timeSlider", font: "fontRange" };

  function post(type, extra) {
    try {
      var msg = { source: "welt-karte", type: type };
      if (extra) { for (var k in extra) { if (Object.prototype.hasOwnProperty.call(extra, k)) msg[k] = extra[k]; } }
      window.parent.postMessage(msg, location.origin);
    } catch (e) { /* Parent evtl. nicht erreichbar — ignorieren */ }
  }

  function applyLang(code) {
    var sel = document.getElementById("langSelect");
    if (!sel || !sel.options || sel.options.length === 0) { pendingLang = code; return false; }
    var supported = Array.prototype.some.call(sel.options, function (o) { return o.value === code; });
    if (!supported) { pendingLang = null; return false; }
    pendingLang = null;
    if (sel.value === code) return true;
    sel.value = code;
    sel.dispatchEvent(new Event("change"));
    return true;
  }

  window.addEventListener("message", function (ev) {
    // Sicherheit: nur Nachrichten von derselben Origin akzeptieren.
    if (ev.origin !== location.origin) return;
    var d = ev.data;
    if (!d || typeof d !== "object") return;
    if (d.type === "red:setLang" && typeof d.lang === "string") {
      applyLang(d.lang);
    } else if (d.type === "red:setTheme" && typeof d.theme === "string") {
      // Best-effort-Haken: die Welt-Karte hat eine eigene, kohärente dunkle
      // Optik; das Attribut steht für optionale Feinabstimmung bereit.
      document.documentElement.setAttribute("data-red-theme", d.theme);
    } else if (d.type === "red:suche" && typeof d.q === "string") {
      // Orts-Sprung: die vorhandene Suche füttern + ersten Treffer wählen.
      var inp = document.getElementById("searchInput");
      var res = document.getElementById("searchResults");
      if (inp) {
        inp.value = d.q;
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        setTimeout(function () {
          var first = res && res.querySelector(".result");
          if (first) first.click();
        }, 90);
      }
    } else if (d.type === "red:tour") {
      // Geführte Tour „Kurdistan" starten.
      var bt = document.getElementById("btnTour");
      if (bt) bt.click();
    } else if (d.type === "red:layer" && typeof d.layer === "string") {
      // Karten-Ebene an/aus schalten.
      var cb = document.getElementById("layer-" + d.layer);
      if (cb) { cb.checked = d.on !== false; cb.dispatchEvent(new Event("change", { bubbles: true })); }
    } else if (d.type === "red:history" && typeof d.periode === "string") {
      // Zeitreise-Ebene setzen (off / medes / principalities / mahabad / kri-today).
      var hs = document.getElementById("historySelect");
      if (hs) { hs.value = d.periode; hs.dispatchEvent(new Event("change", { bubbles: true })); }
    } else if (d.type === "red:aktion" && typeof d.id === "string") {
      // Vorhandenen Knopf auslösen (nur Whitelist — keine beliebigen Klicks).
      var btnId = ERLAUBTE_BTN[d.id];
      if (btnId) { var b = document.getElementById(btnId); if (b) b.click(); }
    } else if (d.type === "red:schalter" && typeof d.id === "string") {
      // Vorhandene Checkbox setzen (Whitelist).
      var cbId = ERLAUBTE_CB[d.id];
      if (cbId) { var e2 = document.getElementById(cbId); if (e2) { e2.checked = d.on !== false; e2.dispatchEvent(new Event("change", { bubbles: true })); } }
    } else if (d.type === "red:wahl" && typeof d.id === "string") {
      // Vorhandenes <select> setzen (Whitelist).
      var selId = ERLAUBTE_SELECT[d.id];
      if (selId) { var s2 = document.getElementById(selId); if (s2) { s2.value = String(d.wert); s2.dispatchEvent(new Event("change", { bubbles: true })); } }
    } else if (d.type === "red:regler" && typeof d.id === "string") {
      // Vorhandenen Schieberegler setzen (Whitelist) — z. B. Tageszeit (0–24).
      var rngId = ERLAUBTE_RANGE[d.id];
      if (rngId) { var r2 = document.getElementById(rngId); if (r2) { r2.value = String(d.wert); r2.dispatchEvent(new Event("input", { bubbles: true })); } }
    } else if (d.type === "red:ping") {
      post("red:pong");
    }
  });

  function announceReady() {
    if (pendingLang) applyLang(pendingLang);
    post("red:ready");
  }

  if (document.readyState === "complete") announceReady();
  else window.addEventListener("load", announceReady);
})();
