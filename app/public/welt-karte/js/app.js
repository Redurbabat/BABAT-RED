// Anwendungslogik: UI, Mehrsprachigkeit, Suche, Ebenen, Zeit/Jahreszeit/Wetter,
// Werkzeuge (Messen, Favoriten, Teilen, Foto, Quiz), historische Ebenen,
// Spazier-/Flugmodus, Audio, Barrierefreiheit und Offline-Registrierung.
(function () {
  "use strict";

  const $ = sel => document.querySelector(sel);
  let lang = localStorage.getItem("wk-lang") || (navigator.language || "de").slice(0, 2);
  if (!window.I18N.languages.some(l => l.code === lang)) lang = "de";

  const t = key => {
    const entry = window.I18N.strings[key];
    return (entry && (entry[lang] || entry.en || entry.de)) || key;
  };
  // Beschreibungstexte liegen auf Deutsch und Englisch vor; andere Sprachen erhalten Englisch als Fallback.
  const pickDesc = obj => obj ? (obj[lang] || (lang === "de" ? obj.de : obj.en) || obj.en || obj.de) : "";
  const pickLabel = obj => obj ? (obj[lang] || obj.en || obj.de) : "";

  let globe, walk, audio, favorites, quiz = null, tour = null, recorder = null;
  let walkActive = false;
  let clickMode = "select";           // select | measure | quiz
  let measurePoints = [];
  let historyPeriod = "off";
  let weather = "clear";
  let seasonId = "auto";
  let soundOn = false;
  let lastSelection = null;

  // ---------- Mehrsprachigkeit ----------
  function applyI18n() {
    document.documentElement.lang = lang;
    const meta = window.I18N.languages.find(l => l.code === lang);
    document.documentElement.dir = meta && meta.rtl ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll("[data-i18n-title]").forEach(el => { el.title = t(el.dataset.i18nTitle); });
    document.title = t("appTitle");
    fillHistorySelect();
    fillEnumSelects();
    renderLegend();
    renderFavorites();
    renderRoutes();
  }

  function initLanguageSelect() {
    const sel = $("#langSelect");
    for (const l of window.I18N.languages) {
      const opt = document.createElement("option");
      opt.value = l.code;
      opt.textContent = l.label;
      sel.appendChild(opt);
    }
    sel.value = lang;
    sel.addEventListener("change", () => {
      lang = sel.value;
      localStorage.setItem("wk-lang", lang);
      applyI18n();
      if (lastSelection) showInfo(lastSelection.ll, lastSelection.item, lastSelection.kind);
    });
  }

  function fillEnumSelects() {
    const season = $("#seasonSelect");
    season.innerHTML = "";
    [["auto", t("timeAuto")], ["spring", t("seasonSpring")], ["summer", t("seasonSummer")],
     ["autumn", t("seasonAutumn")], ["winter", t("seasonWinter")]].forEach(([v, label]) => {
      const o = document.createElement("option");
      o.value = v; o.textContent = label;
      season.appendChild(o);
    });
    season.value = seasonId;

    const wSel = $("#weatherSelect");
    wSel.innerHTML = "";
    [["clear", t("weatherClear")], ["rain", t("weatherRain")], ["snow", t("weatherSnow")],
     ["fog", t("weatherFog")], ["storm", t("weatherStorm")]].forEach(([v, label]) => {
      const o = document.createElement("option");
      o.value = v; o.textContent = label;
      wSel.appendChild(o);
    });
    wSel.value = weather;

    const qSel = $("#qualitySelect");
    qSel.innerHTML = "";
    [["low", t("qualityLow")], ["medium", t("qualityMedium")], ["high", t("qualityHigh")]].forEach(([v, label]) => {
      const o = document.createElement("option");
      o.value = v; o.textContent = label;
      qSel.appendChild(o);
    });
    qSel.value = localStorage.getItem("wk-quality") || "high";
  }

  function fillHistorySelect() {
    const sel = $("#historySelect");
    sel.innerHTML = "";
    const off = document.createElement("option");
    off.value = "off"; off.textContent = t("historyOff");
    sel.appendChild(off);
    for (const p of window.HISTORY.periods) {
      const o = document.createElement("option");
      o.value = p.id;
      o.textContent = `${pickLabel(p.label)} (${p.years})`;
      sel.appendChild(o);
    }
    sel.value = historyPeriod;
  }

  // ---------- Namen je Sprache ----------
  function cityDisplayName(city) {
    if (city.ku && (lang === "kmr" || lang === "ckb")) return city[lang] || city.kmr || city.name;
    if (lang === "ar" && city.ar) return city.ar;
    if (lang === "fa" && city.fa_name) return city.fa_name;
    return city.name;
  }
  function poiDisplayName(poi) {
    if (lang === "kmr" && poi.kmr) return poi.kmr;
    if (lang === "ckb" && poi.ckb) return poi.ckb;
    if (lang !== "de" && poi.en) return poi.en;
    return poi.name;
  }

  // ---------- Suche ----------
  function citySearchNames(city) {
    return [city.name, city.kmr, city.ckb, city.ar, city.fa_name, city.tr_name].filter(Boolean);
  }

  function initSearch() {
    const input = $("#searchInput"), results = $("#searchResults");
    const countryNames = topojson.feature(window.WORLD_TOPO, window.WORLD_TOPO.objects.countries)
      .features.map(f => ({ name: f.properties.name, feature: f }));

    function centroidOf(feature) {
      let ring = [];
      const geom = feature.geometry;
      if (geom.type === "Polygon") ring = geom.coordinates[0];
      else for (const p of geom.coordinates) if (p[0].length > ring.length) ring = p[0];
      let minLon = 180, maxLon = -180, minLat = 90, maxLat = -90;
      for (const [lonV, latV] of ring) {
        minLon = Math.min(minLon, lonV); maxLon = Math.max(maxLon, lonV);
        minLat = Math.min(minLat, latV); maxLat = Math.max(maxLat, latV);
      }
      return { lat: (minLat + maxLat) / 2, lon: (minLon + maxLon) / 2 };
    }

    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      results.innerHTML = "";
      results.hidden = !q;
      if (!q) return;

      const items = [];
      for (const city of window.CITIES) {
        if (citySearchNames(city).some(n => n.toLowerCase().includes(q))) {
          items.push({
            label: cityDisplayName(city) + (city.ku && city.kmr && lang !== "kmr" && lang !== "ckb" ? ` (${city.kmr})` : ""),
            sub: city.cc,
            go: () => { globe.flyTo(city.lat, city.lon, 1.25); showInfo({ lat: city.lat, lon: city.lon }, city, "city"); }
          });
        }
      }
      for (const poi of window.POIS) {
        if ([poi.name, poi.en, poi.kmr, poi.ckb].filter(Boolean).some(n => n.toLowerCase().includes(q))) {
          items.push({
            label: poiDisplayName(poi), sub: "★",
            go: () => {
              $("#layer-pois").checked = true;
              updateLayers();
              globe.flyTo(poi.lat, poi.lon, 1.15);
              showInfo({ lat: poi.lat, lon: poi.lon }, poi, "poi");
            }
          });
        }
      }
      for (const c of countryNames) {
        if (c.name.toLowerCase().includes(q)) {
          const ll = centroidOf(c.feature);
          items.push({ label: c.name, sub: "", go: () => globe.flyTo(ll.lat, ll.lon, 2.2) });
        }
      }
      for (const key of Object.keys(window.REGIONS)) {
        const region = window.REGIONS[key];
        const label = pickLabel(region.label);
        if (label.toLowerCase().includes(q) || "kurdistan".includes(q)) {
          items.push({
            label, sub: "•",
            go: () => {
              $("#layer-" + region.id).checked = true;
              updateLayers();
              globe.flyTo(region.labelAnchor.lat, region.labelAnchor.lon, 1.9);
              showRegionInfo(region);
            }
          });
        }
      }

      for (const item of items.slice(0, 9)) {
        const div = document.createElement("div");
        div.className = "result";
        div.innerHTML = `<span>${item.label}</span><small>${item.sub}</small>`;
        div.addEventListener("click", () => {
          results.hidden = true;
          input.value = "";
          item.go();
        });
        results.appendChild(div);
      }
    });
    document.addEventListener("click", e => {
      if (!e.target.closest(".search")) results.hidden = true;
    });
  }

  // ---------- Ebenen (Gegenwart + Geschichte) ----------
  function activeRegionLayers() {
    const layers = [];
    if ($("#layer-kurdistanCultural").checked) layers.push(window.REGIONS.kurdistanCultural);
    if ($("#layer-kri").checked) layers.push(window.REGIONS.kri);
    return layers;
  }

  function activeHistory() {
    return historyPeriod === "off" ? null
      : window.HISTORY.periods.find(p => p.id === historyPeriod) || null;
  }

  function updateLayers() {
    const overlay = [...activeRegionLayers()];
    if ($("#layer-languages").checked) {
      for (const zone of window.LANG_ZONES.zones) overlay.push({ polygon: zone.polygon, color: zone.color });
    }
    const hist = activeHistory();
    if (hist) for (const r of hist.regions) overlay.push({ polygon: r.polygon, color: r.color });
    const routeSets = $("#layer-traderoutes").checked ? [window.TRADE_ROUTES] : [];
    globe.setOverlayLayers(overlay, routeSets);
    globe.setBorders($("#layer-borders").checked);
    globe.setCities($("#layer-cities").checked);
    globe.setClouds($("#layer-clouds").checked);
    globe.setPois($("#layer-pois").checked);
    globe.setFlights($("#layer-flights").checked);
    renderLegend();
  }

  function renderLegend() {
    const box = $("#legend");
    if (!globe) { box.hidden = true; return; }
    const layers = activeRegionLayers();
    const hist = activeHistory();
    box.hidden = layers.length === 0 && !hist;
    box.innerHTML = "";
    for (const region of layers) {
      const row = document.createElement("div");
      row.className = "legend-row";
      row.innerHTML = `<span class="swatch" style="background:${region.color}"></span>
        <span>${pickLabel(region.label)} · <em>${region.dataDate}</em></span>`;
      row.addEventListener("click", () => showRegionInfo(region));
      box.appendChild(row);
    }
    if (hist) {
      const row = document.createElement("div");
      row.className = "legend-row";
      row.innerHTML = `<span class="swatch" style="background:${hist.color}"></span>
        <span>${pickLabel(hist.label)} · <em>${hist.years}</em></span>`;
      row.addEventListener("click", () => showHistoryInfo(hist));
      box.appendChild(row);
    }
    if ($("#layer-languages").checked) {
      for (const zone of window.LANG_ZONES.zones) {
        const row = document.createElement("div");
        row.className = "legend-row";
        row.innerHTML = `<span class="swatch" style="background:${zone.color}"></span><span>${zone.name}</span>`;
        row.addEventListener("click", () => showRegionInfo(window.LANG_ZONES));
        box.appendChild(row);
      }
      box.hidden = false;
    }
    if ($("#layer-traderoutes") && $("#layer-traderoutes").checked) {
      const tr = window.TRADE_ROUTES;
      const row = document.createElement("div");
      row.className = "legend-row";
      row.innerHTML = `<span class="swatch" style="background:${tr.color}"></span>
        <span>${pickLabel(tr.label)} · <em>${tr.dataDate}</em></span>`;
      row.addEventListener("click", () => showRegionInfo(tr));
      box.appendChild(row);
      box.hidden = false;
    }
    const note = document.createElement("div");
    note.className = "legend-note";
    note.textContent = hist ? t("historyDisclaimer") : t("neutralityNote");
    box.appendChild(note);
  }

  // ---------- Infopanel ----------
  function fmtCoord(ll) {
    const east = lang === "de" ? "O" : "E";
    return `${Math.abs(ll.lat).toFixed(3)}° ${ll.lat >= 0 ? "N" : "S"}, ${Math.abs(ll.lon).toFixed(3)}° ${ll.lon >= 0 ? east : "W"}`;
  }

  const POI_ICONS = { unesco: "🏛", archaeology: "⛏", religious: "🕊", memorial: "🕯", festival: "🎉", heritage: "🏘" };

  function actionButtons(ll, name) {
    return `<div class="actions">
      <button id="btnFlyTo">${t("flyTo")}</button>
      <button id="btnWalkHere">${t("walkHere")}</button>
      <button id="btnAddFav" title="${t("addFavorite")}">☆ ${t("favorites")}</button>
    </div>`;
  }

  function wireActionButtons(ll, name, profile) {
    $("#btnFlyTo").addEventListener("click", () => globe.flyTo(ll.lat, ll.lon, 1.12));
    $("#btnWalkHere").addEventListener("click", () => enterWalk(ll.lat, ll.lon, name, profile));
    $("#btnAddFav").addEventListener("click", () => {
      const note = prompt(t("favNotePrompt")) || "";
      favorites.add({ name, lat: ll.lat, lon: ll.lon, note });
      toast("★ " + name);
    });
  }

  function showInfo(ll, item, kind) {
    lastSelection = { ll, item, kind };
    const panel = $("#infoPanel"), body = $("#infoBody");
    panel.hidden = false;
    stopReading();

    if (kind === "city" && item) {
      const city = item;
      $("#infoTitle").textContent = cityDisplayName(city);
      let html = "";
      if (city.ku && city.kmr) {
        html += `<div class="kv"><span>${t("kurdishName")}</span><b>${city.kmr}${city.ckb ? " · " + city.ckb : ""}</b></div>`;
        html += `<div class="kv"><span>${t("officialName")}</span><b>${city.name}</b></div>`;
      }
      html += `<div class="kv"><span>${t("country")}</span><b>${city.cc}</b></div>`;
      html += `<div class="kv"><span>${t("population")}</span><b>${city.pop.toLocaleString(lang)}</b></div>`;
      html += `<div class="kv"><span>${t("coordinates")}</span><b>${fmtCoord(city)}</b></div>`;
      if (city.disputed) html += `<div class="disputed">⚠ ${t("disputedNote")}</div>`;
      const d = pickDesc(city.desc);
      if (d) html += `<p>${d}</p>`;
      html += actionButtons(city, cityDisplayName(city));
      body.innerHTML = html;
      wireActionButtons(city, cityDisplayName(city), "city");
    } else if (kind === "poi" && item) {
      const poi = item;
      $("#infoTitle").textContent = `${POI_ICONS[poi.type] || "★"} ${poiDisplayName(poi)}`;
      let html = "";
      if (poi.kmr) html += `<div class="kv"><span>${t("kurdishName")}</span><b>${poi.kmr}${poi.ckb ? " · " + poi.ckb : ""}</b></div>`;
      html += `<div class="kv"><span>${t("coordinates")}</span><b>${fmtCoord(poi)}</b></div>`;
      html += `<p>${pickDesc(poi.desc)}</p>`;
      html += `<div class="sources"><b>${t("sources")}:</b><ul><li>${poi.source}</li></ul></div>`;
      html += actionButtons(poi, poiDisplayName(poi));
      body.innerHTML = html;
      wireActionButtons(poi, poiDisplayName(poi));
    } else {
      $("#infoTitle").textContent = fmtCoord(ll);
      body.innerHTML = `<div class="kv"><span>${t("coordinates")}</span><b>${fmtCoord(ll)}</b></div>` +
        actionButtons(ll, fmtCoord(ll));
      wireActionButtons(ll, fmtCoord(ll));
    }
  }

  function showRegionInfo(region) {
    lastSelection = null;
    $("#infoPanel").hidden = false;
    stopReading();
    $("#infoTitle").textContent = pickLabel(region.label);
    $("#infoBody").innerHTML = `
      <p class="definition">${pickDesc(region.definition)}</p>
      <p>${pickDesc(region.info)}</p>
      <div class="kv"><span>Stand / Date</span><b>${region.dataDate}</b></div>
      <div class="sources"><b>${t("sources")}:</b><ul>${region.sources.map(s => `<li>${s}</li>`).join("")}</ul></div>`;
  }

  function showHistoryInfo(period) {
    lastSelection = null;
    $("#infoPanel").hidden = false;
    stopReading();
    $("#infoTitle").textContent = pickLabel(period.label);
    let pointsHtml = "";
    if (period.points.length) {
      pointsHtml = "<ul>" + period.points.map(p =>
        `<li><b>${p.name}</b> – ${pickDesc(p.note)}</li>`).join("") + "</ul>";
    }
    $("#infoBody").innerHTML = `
      <div class="kv"><span>${t("periodLabel")}</span><b>${period.years}</b></div>
      <p class="definition">${pickDesc(period.definition)}</p>
      ${pointsHtml}
      <div class="disputed">${t("historyDisclaimer")}</div>
      <div class="sources"><b>${t("sources")}:</b><ul>${period.sources.map(s => `<li>${s}</li>`).join("")}</ul></div>`;
  }

  // ---------- Vorlesen (Text-to-Speech) ----------
  const TTS_LANGS = { de: "de-DE", en: "en-US", kmr: "ku", ckb: "ku", ar: "ar", tr: "tr-TR", fa: "fa-IR" };
  let reading = false;
  function stopReading() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    reading = false;
    const btn = $("#btnReadAloud");
    if (btn) btn.textContent = "🔈";
  }
  function toggleReading() {
    if (!window.speechSynthesis) return;
    if (reading) { stopReading(); return; }
    const text = $("#infoTitle").textContent + ". " + $("#infoBody").textContent;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = TTS_LANGS[lang] || "en-US";
    utter.onend = () => stopReading();
    window.speechSynthesis.speak(utter);
    reading = true;
    $("#btnReadAloud").textContent = "⏹";
  }

  // ---------- Favoriten ----------
  function renderFavorites() {
    const box = $("#favList");
    if (!box || !favorites) return;
    const items = favorites.list();
    box.innerHTML = "";
    if (!items.length) {
      box.innerHTML = `<div class="legend-note">${t("noFavorites")}</div>`;
      return;
    }
    items.forEach((f, i) => {
      const row = document.createElement("div");
      row.className = "fav-row";
      row.innerHTML = `<span class="fav-name">♥ ${f.name}</span>
        ${f.note ? `<small>${f.note}</small>` : ""}<button class="icon" aria-label="×">×</button>`;
      row.querySelector(".fav-name").addEventListener("click", () => {
        globe.flyTo(f.lat, f.lon, 1.25);
      });
      row.querySelector("button").addEventListener("click", () => favorites.remove(i));
      box.appendChild(row);
    });
  }

  // ---------- Messen ----------
  function setMeasureMode(on) {
    clickMode = on ? "measure" : "select";
    $("#btnMeasure").classList.toggle("active", on);
    $("#measureInfo").hidden = !on;
    if (on) {
      measurePoints = [];
      globe.updateMeasure(measurePoints);
      $("#measureInfo").innerHTML = `<div class="legend-note">${t("measureHint")}</div>`;
    }
  }

  function addMeasurePoint(ll) {
    measurePoints.push({ lat: ll.lat, lon: ll.lon });
    globe.updateMeasure(measurePoints);
    const km = window.Tools.pathDistanceKm(measurePoints);
    $("#measureInfo").innerHTML =
      `<b>${t("totalDistance")}:</b> ${km.toLocaleString(lang, { maximumFractionDigits: 1 })} km
       <button id="btnClearMeasure2" class="mini">${t("clearMeasure")}</button>
       ${measurePoints.length >= 2 ? `<button id="btnSaveRoute" class="mini">${t("saveRoute")}</button>` : ""}`;
    $("#btnClearMeasure2").addEventListener("click", () => {
      measurePoints = [];
      globe.updateMeasure(measurePoints);
      $("#measureInfo").innerHTML = `<div class="legend-note">${t("measureHint")}</div>`;
    });
    const saveBtn = $("#btnSaveRoute");
    if (saveBtn) saveBtn.addEventListener("click", () => {
      const name = prompt(t("routeNamePrompt")) || `${km.toFixed(0)} km`;
      routes.add({ name, points: [...measurePoints] });
      toast("🛤 " + name);
    });
  }

  // ---------- Gespeicherte Reiserouten: Liste + Kamerafahrt entlang der Punkte ----------
  let routeFlight = null;
  function flyRoute(route) {
    clearTimeout(routeFlight);
    let i = 0;
    globe.updateMeasure(route.points);
    const step = () => {
      if (i >= route.points.length) {
        routeFlight = setTimeout(() => globe.updateMeasure(measurePoints), 2000);
        return;
      }
      const p = route.points[i++];
      globe.flyTo(p.lat, p.lon, 1.3, 2.2);
      routeFlight = setTimeout(step, 2600);
    };
    step();
  }

  function renderRoutes() {
    const box = $("#routeList");
    if (!box || !routes) return;
    const items = routes.list();
    box.innerHTML = "";
    items.forEach((route, i) => {
      const km = window.Tools.pathDistanceKm(route.points);
      const row = document.createElement("div");
      row.className = "fav-row";
      row.innerHTML = `<span class="fav-name">🛤 ${route.name}</span>
        <small>${km.toLocaleString(lang, { maximumFractionDigits: 0 })} km</small>
        <button class="icon" aria-label="▶">▶</button><button class="icon" aria-label="×">×</button>`;
      const [playBtn, delBtn] = row.querySelectorAll("button");
      row.querySelector(".fav-name").addEventListener("click", () => flyRoute(route));
      playBtn.addEventListener("click", () => flyRoute(route));
      delBtn.addEventListener("click", () => routes.remove(i));
      box.appendChild(row);
    });
  }

  // ---------- Straßen-Routenplanung (OSRM) ----------
  let routePlan = [];
  function setRouteMode(on) {
    clickMode = on ? "route" : "select";
    routePlan = [];
    $("#btnRoute").classList.toggle("active", on);
    $("#routeInfo").hidden = !on;
    if (on) $("#routeInfo").innerHTML = `<div class="legend-note">${t("routeStartHint")}</div>`;
    else globe.updateRoadRoute([]);
  }

  async function addRoutePoint(ll) {
    routePlan.push({ lat: ll.lat, lon: ll.lon });
    if (routePlan.length === 1) {
      $("#routeInfo").innerHTML = `<div class="legend-note">${t("routeEndHint")}</div>`;
      return;
    }
    const [a, b] = routePlan;
    routePlan = [];
    $("#routeInfo").innerHTML = "…";
    try {
      const r = await window.Geodata.fetchRoute(a, b);
      globe.updateRoadRoute(r.coords);
      const km = r.distanceKm.toLocaleString(lang, { maximumFractionDigits: 1 });
      const min = Math.round(r.durationMin).toLocaleString(lang);
      $("#routeInfo").innerHTML =
        `🚗 <b>${km} km</b> · ~${min} min
         <button id="btnClearRoute" class="mini">${t("clearRoute")}</button>`;
      $("#btnClearRoute").addEventListener("click", () => setRouteMode(false));
    } catch (e) {
      $("#routeInfo").innerHTML = `<div class="legend-note">${t("noRoute")}</div>`;
    }
  }

  // ---------- Quiz ----------
  let mcQuiz = null;

  function startQuiz() {
    mcQuiz = null;
    quiz = new window.Tools.Quiz(window.CITIES, 5);
    clickMode = "quiz";
    $("#quizPanel").hidden = false;
    $("#infoPanel").hidden = true;
    globe.updateMeasure([]);
    renderQuizPrompt();
  }

  // Wissensquiz (Mehrfachauswahl) im selben Panel
  function startCultureQuiz() {
    quiz = null;
    clickMode = "select";
    mcQuiz = new window.Tools.MCQuiz(window.CULTURE_QUIZ, 8);
    $("#quizPanel").hidden = false;
    $("#infoPanel").hidden = true;
    renderMCQuestion();
  }

  function renderMCQuestion() {
    const cur = mcQuiz.current();
    $("#quizPrompt").innerHTML =
      `<b>${t("quizRound")} ${mcQuiz.round + 1}/${mcQuiz.items.length}</b> · ${t("quizScore")}: ${mcQuiz.score}<br>
       <span class="quiz-question">${pickDesc(cur.q)}</span>`;
    const box = $("#quizResult");
    box.innerHTML = "";
    cur.answers.forEach((answer, i) => {
      const btn = document.createElement("button");
      btn.className = "quiz-answer";
      btn.textContent = pickDesc(answer);
      btn.addEventListener("click", () => {
        const res = mcQuiz.answer(i);
        [...box.children].forEach((el, j) => {
          el.disabled = true;
          if (j === res.correctIdx) el.classList.add("right");
          else if (j === i && !res.correct) el.classList.add("wrong");
        });
        setTimeout(() => {
          if (!mcQuiz) return;
          if (res.done) {
            $("#quizPrompt").innerHTML = `<b>${t("quizDone")} ${res.score}/${res.total}</b>`;
            box.innerHTML = `<button id="btnMCAgain" class="mini">${t("playAgain")}</button>`;
            $("#btnMCAgain").addEventListener("click", startCultureQuiz);
          } else {
            renderMCQuestion();
          }
        }, 1400);
      });
      box.appendChild(btn);
    });
  }

  function renderQuizPrompt() {
    const target = quiz.current();
    $("#quizPrompt").innerHTML =
      `<b>${t("quizRound")} ${quiz.round + 1}/${quiz.targets.length}</b> · ${t("quizScore")}: ${quiz.score}<br>
       ${t("quizFind")} <b class="quiz-target">${cityDisplayName(target)}</b> <small>(${target.cc})</small>`;
    $("#quizResult").innerHTML = "";
  }

  function quizGuess(ll) {
    if (!quiz || quiz.done) return;
    const res = quiz.guess(ll);
    globe.updateMeasure([{ lat: ll.lat, lon: ll.lon }, { lat: res.target.lat, lon: res.target.lon }]);
    const km = res.distKm.toLocaleString(lang, { maximumFractionDigits: 0 });
    if (res.done) {
      $("#quizPrompt").innerHTML = `<b>${t("quizDone")} ${res.score}</b>`;
      $("#quizResult").innerHTML =
        `${cityDisplayName(res.target)}: ${km} km ${t("quizOff")} · +${res.points}<br>
         <button id="btnQuizAgain" class="mini">${t("playAgain")}</button>`;
      $("#btnQuizAgain").addEventListener("click", startQuiz);
    } else {
      $("#quizResult").innerHTML = `${cityDisplayName(res.target)}: ${km} km ${t("quizOff")} · +${res.points}`;
      setTimeout(() => { if (quiz && !quiz.done) { globe.updateMeasure([]); renderQuizPrompt(); } }, 2200);
    }
  }

  function closeQuiz() {
    quiz = null;
    mcQuiz = null;
    clickMode = "select";
    $("#quizPanel").hidden = true;
    globe.updateMeasure(measurePoints.length ? measurePoints : []);
  }

  // ---------- Geführte Tour ----------
  function startTour() {
    closeQuiz();
    setMeasureMode(false);
    $("#tourPanel").hidden = false;
    tour.start(window.TOURS[0]);
  }

  function renderTourState(state) {
    if (!state.active) return;
    $("#tourTitle").textContent = pickLabel(window.TOURS[0].title);
    $("#tourStatus").textContent = `${t("tourStop")} ${state.index + 1}/${state.total}`;
    $("#btnTourPlay").textContent = state.playing ? "⏸" : "▶";
  }

  // ---------- Videoaufnahme (Kamerafahrten) ----------
  function toggleRecording() {
    if (recorder) {
      recorder.stop();
      return;
    }
    const canvas = globe.renderer.domElement;
    if (!canvas.captureStream || !window.MediaRecorder) {
      toast(t("recordUnsupported"));
      return;
    }
    const stream = canvas.captureStream(30);
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
      .find(m => MediaRecorder.isTypeSupported(m)) || "";
    const chunks = [];
    recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "welt-karte-3d.webm";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      recorder = null;
      $("#btnRecord").classList.remove("active");
      $("#btnRecord").textContent = t("recordVideo");
    };
    recorder.start();
    $("#btnRecord").classList.add("active");
    $("#btnRecord").textContent = "⏺ " + t("stopRecording");
  }

  // ---------- Sprachsuche ----------
  function initVoiceSearch() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const btn = $("#btnMic");
    if (!SR) { btn.hidden = true; return; }
    btn.addEventListener("click", () => {
      const rec = new SR();
      rec.lang = TTS_LANGS[lang] || "en-US";
      rec.interimResults = false;
      btn.classList.add("active");
      const input = $("#searchInput");
      const oldPh = input.placeholder;
      input.placeholder = t("listening");
      rec.onresult = e => {
        input.value = e.results[0][0].transcript;
        input.dispatchEvent(new Event("input"));
      };
      rec.onend = () => { btn.classList.remove("active"); input.placeholder = oldPh; };
      rec.onerror = () => { btn.classList.remove("active"); input.placeholder = oldPh; };
      rec.start();
    });
  }

  // ---------- Teilen ----------
  const LAYER_IDS = ["borders", "kurdistanCultural", "kri", "cities", "clouds", "pois", "flights", "traderoutes", "languages"];
  function currentLayerIds() {
    return LAYER_IDS.filter(id => $("#layer-" + id).checked);
  }

  function shareLink() {
    const v = globe.getView();
    const hash = window.Tools.buildShareHash({
      lat: v.lat, lon: v.lon, dist: v.dist, lang,
      layers: currentLayerIds(),
      autoTime: $("#timeAuto").checked, time: globe.timeOfDay,
      history: historyPeriod
    });
    const url = location.href.split("#")[0] + hash;
    history.replaceState(null, "", hash);
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject())
      .then(() => toast(t("linkCopied")))
      .catch(() => { prompt("URL:", url); });
  }

  function applyShareHash() {
    const s = window.Tools.parseShareHash(location.hash);
    if (!s) return;
    if (s.lang && window.I18N.languages.some(l => l.code === s.lang)) {
      lang = s.lang;
      $("#langSelect").value = lang;
      localStorage.setItem("wk-lang", lang);
    }
    if (s.layers) {
      LAYER_IDS.forEach(id => { $("#layer-" + id).checked = s.layers.includes(id); });
    }
    if (s.history && (s.history === "off" || window.HISTORY.periods.some(p => p.id === s.history))) {
      historyPeriod = s.history;
    }
    if (s.time != null && Number.isFinite(s.time)) {
      $("#timeAuto").checked = false;
      $("#timeSlider").value = s.time;
      globe.setTime(s.time, false);
    }
    if (s.view) {
      globe.view.lat = THREE.MathUtils.clamp(s.view.lat, -85, 85);
      globe.view.lon = s.view.lon;
      globe.view.dist = THREE.MathUtils.clamp(s.view.dist, globe.minDist, globe.maxDist);
    }
  }

  // ---------- Spazier-/Flugmodus ----------
  function resolvedSeason() {
    if (seasonId !== "auto") return seasonId;
    const m = new Date().getMonth() + 1;
    return m <= 2 || m === 12 ? "winter" : m <= 5 ? "spring" : m <= 8 ? "summer" : "autumn";
  }

  let walkProfile = "nature";
  async function enterWalk(lat, lon, placeName, profile) {
    walkProfile = profile || "nature";
    // Optionale Online-Daten: reale Höhen, echte Gebäude & Straßen, Live-Wetter (mit Fallback)
    let realHeight = null, city = null, live = null;
    if ($("#onlineCb").checked && navigator.onLine !== false) {
      toast(t("loadingGeodata"));
      // Obergrenzen je Datenquelle, damit der Einstieg nie unbegrenzt wartet
      const raceNull = (p, ms) => Promise.race([
        p.catch(() => null),
        new Promise(resolve => setTimeout(() => resolve(null), ms))
      ]);
      [realHeight, city, live] = await Promise.all([
        raceNull(window.Geodata.loadElevation(lat, lon), 12000),
        walkProfile === "city"
          ? raceNull(window.Geodata.fetchCityData(lat, lon, 400), 22000)
          : raceNull(window.Geodata.fetchWaterData(lat, lon, 650), 20000), // Natur: Flüsse/Seen/Bahnstrecken
        $("#liveWeatherCb").checked ? raceNull(window.Geodata.fetchWeather(lat, lon), 8000) : Promise.resolve(null)
      ]);
    }
    if (live && live.mapped) {
      weather = live.mapped;
      $("#weatherSelect").value = weather;
    }
    // Großgewässer (Multipolygon-Seen wie der Vansee): Punktprobe + Wasserspiegel aus dem DEM
    let bigWaterLevel = null;
    if (realHeight && (!city || !(city.waterAreas || []).length) && $("#onlineCb").checked) {
      const sample = await Promise.race([
        window.Geodata.findWaterSample(lat, lon).catch(() => null),
        new Promise(resolve => setTimeout(() => resolve(null), 10000))
      ]);
      if (sample) bigWaterLevel = realHeight(sample.x, sample.z) + 0.4;
    }
    walkActive = true;
    walk.enter(lat, lon, {
      time: globe.timeOfDay, weather, season: resolvedSeason(), profile: walkProfile,
      realHeight,
      tempC: live && live.tempC,
      buildings: city && city.buildings,
      streets: city && city.streets,
      waterAreas: city && city.waterAreas,
      waterways: city && city.waterways,
      railways: city && city.railways,
      bigWaterLevel,
      shadows: ($("#qualitySelect").value || "high") === "high"
    });
    $("#btnTrain").hidden = !walk.hasRailway();
    walk._resize();
    $("#walkHud").hidden = false;
    $("#walkPlace").textContent = placeName + (realHeight ? " · DEM" : "");
    $("#walkTemp").textContent = live && live.tempC != null ? ` · ${Math.round(live.tempC)} °C` : "";
    $("#infoPanel").hidden = true;
    document.body.classList.add("walking");
    updateWalkHint();
    if (soundOn) startAudio();
  }

  function exitWalk() {
    walkActive = false;
    walk.exit();
    $("#walkHud").hidden = true;
    document.body.classList.remove("walking");
    audio.stop();
  }

  function updateWalkHint() {
    $("#walkHint").textContent = walk.flying ? t("droneHint") : t("walkHint");
    // Fortbewegungsgeräusch an den aktiven Modus koppeln
    if (soundOn) audio.setMotion(walk.ridingTrain ? "train" : walk.flying ? "plane" : null);
    $("#btnDrone").classList.toggle("active", walk.flying);
    $("#btnVehicle").classList.toggle("active", walk.driving);
    $("#btnBoat").classList.toggle("active", !!walk.boating);
    $("#btnTrain").classList.toggle("active", !!walk.ridingTrain);
    $("#btnThird").classList.toggle("active", walk.thirdPerson);
  }

  function startAudio() {
    audio.setEnvironment(weather, globe.timeOfDay > 6 && globe.timeOfDay < 19, walkProfile);
    audio.start();
  }

  // ---------- Labels (Städte, Kulturstätten, historische Punkte, Favoriten) ----------
  const labelPool = [];
  function labelEntries() {
    const entries = [];
    const alt = globe.getView().alt;
    if ($("#layer-cities").checked) {
      const minPop = alt > 2 ? 5e6 : alt > 1 ? 1e6 : alt > 0.4 ? 3e5 : 0;
      for (const city of window.CITIES) {
        if (city.pop < minPop && !(city.ku && alt < 1.4)) continue;
        entries.push({
          lat: city.lat, lon: city.lon, cls: city.ku ? "ku" : "",
          text: cityDisplayName(city),
          onClick: () => showInfo({ lat: city.lat, lon: city.lon }, city, "city")
        });
      }
    }
    if ($("#layer-pois").checked && alt < 2.2) {
      for (const poi of window.POIS) {
        entries.push({
          lat: poi.lat, lon: poi.lon, cls: "poi",
          text: `${POI_ICONS[poi.type] || "★"} ${poiDisplayName(poi)}`,
          onClick: () => showInfo({ lat: poi.lat, lon: poi.lon }, poi, "poi")
        });
      }
    }
    const hist = activeHistory();
    if (hist) {
      for (const p of hist.points) {
        entries.push({
          lat: p.lat, lon: p.lon, cls: "hist",
          text: `🏰 ${p.name}`,
          onClick: () => showHistoryInfo(hist)
        });
      }
    }
    for (const f of favorites.list()) {
      entries.push({
        lat: f.lat, lon: f.lon, cls: "fav", text: `♥ ${f.name}`,
        onClick: () => globe.flyTo(f.lat, f.lon, 1.25)
      });
    }
    return entries;
  }

  function updateLabels() {
    const layer = $("#labels");
    if (walkActive) { layer.innerHTML = ""; labelPool.length = 0; return; }
    // Im Mess- und Quiz-Modus gehen Klicks immer an den Globus, nicht an Labels
    layer.classList.toggle("no-click", clickMode !== "select");
    const entries = labelEntries();
    let i = 0;
    for (const entry of entries) {
      const p = globe.projectLatLon(entry.lat, entry.lon);
      if (!p) continue;
      let el = labelPool[i];
      if (!el) {
        el = document.createElement("div");
        layer.appendChild(el);
        labelPool[i] = el;
      }
      el.className = "city-label " + entry.cls;
      el.textContent = entry.text;
      el.onclick = entry.onClick;
      el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -130%)`;
      el.style.display = "block";
      i++;
    }
    for (let j = i; j < labelPool.length; j++) labelPool[j].style.display = "none";
  }

  // ---------- Toast ----------
  let toastTimer = null;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  // ---------- Tastatursteuerung des Globus ----------
  function initKeyboard() {
    window.addEventListener("keydown", e => {
      if (walkActive) return;
      const target = document.activeElement;
      if (target && (target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA")) return;
      const step = 0.35;
      switch (e.key) {
        case "ArrowUp": globe.nudgeView(step, 0); e.preventDefault(); break;
        case "ArrowDown": globe.nudgeView(-step, 0); e.preventDefault(); break;
        case "ArrowLeft": globe.nudgeView(0, -step); e.preventDefault(); break;
        case "ArrowRight": globe.nudgeView(0, step); e.preventDefault(); break;
        case "+": case "=": globe.zoomBy(-0.12); break;
        case "-": globe.zoomBy(0.12); break;
      }
    });
  }

  // ---------- Fehleranzeige statt endlosem Ladebildschirm ----------
  function showFatalError(msg) {
    const box = document.getElementById("loading");
    if (!box) { alert(msg); return; }
    box.classList.remove("done");
    box.innerHTML =
      '<div style="max-width:520px;padding:0 24px;text-align:center;color:#e8eef6;font-size:15px;line-height:1.6">' +
      '<div style="font-size:40px;margin-bottom:14px">🌍⚠️</div>' +
      msg.replace(/\n/g, "<br>") + "</div>";
  }

  // ---------- Start ----------
  let routes = null;
  window.addEventListener("DOMContentLoaded", () => {
   try {
    favorites = new window.Tools.Favorites("wk-favs");
    favorites.onChange = renderFavorites;
    routes = new window.Tools.Favorites("wk-routes");
    routes.onChange = renderRoutes;

    initLanguageSelect();
    applyI18n();

    // 3D-Grafik (WebGL) prüfen – sonst dreht der Ladebildschirm sonst endlos
    try {
      const test = document.createElement("canvas");
      const gl = test.getContext("webgl") || test.getContext("experimental-webgl");
      if (!gl) throw new Error("no-webgl");
    } catch (e) {
      showFatalError(t("noWebgl"));
      return;
    }

    try {
      globe = new Globe($("#globeContainer"));
    } catch (e) {
      showFatalError(t("noWebgl") + "\n\n" + (e && e.message ? e.message : ""));
      return;
    }
    walk = new WalkMode(globe.renderer);
    audio = new window.AmbientAudio();
    audio.onThunder = () => { if (walkActive) walk.flash(); };
    walk.onViewChange = () => updateWalkHint();

    globe.onSelect = (ll, item, kind) => {
      if (walkActive) return;
      if (clickMode === "measure") { addMeasurePoint(ll); return; }
      if (clickMode === "quiz") { quizGuess(ll); return; }
      if (clickMode === "route") { addRoutePoint(ll); return; }
      showInfo(ll, item, kind);
    };
    let elevFrame = 0;
    const drawElevProfile = () => {
      const c = $("#elevCanvas"), ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);
      const log = walk.elevLog;
      if (!log || log.length < 2) return;
      const min = Math.min(...log), max = Math.max(...log);
      const span = Math.max(max - min, 4);
      ctx.strokeStyle = "#4fc3f7";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      log.forEach((hgt, i) => {
        const x = i / (log.length - 1) * c.width;
        const y = c.height - 4 - (hgt - min) / span * (c.height - 8);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.stroke();
    };

    globe.onFrame = dt => {
      if (walkActive) {
        walk.frame(dt);
        const h = walk.getHeading();
        $("#compass").textContent = `🧭 ${h.label} ${Math.round(h.deg)}°`;
        const elev = walk.heightAt(walk.posX, walk.posZ);
        $("#walkAlt").textContent = walk.flying
          ? ` · ↑ ${walk.getAltitude().toFixed(0)} m`
          : ` · ▲ ${Math.max(0, elev).toFixed(0)} m`;
        if (++elevFrame % 20 === 0) drawElevProfile();
        return;
      }
      updateLabels();
      const v = globe.getView();
      $("#status").textContent = `${fmtCoord(v)} · ~${Math.round(v.alt * 6371).toLocaleString(lang)} km`;
    };
    const origRender = globe.renderer.render.bind(globe.renderer);
    globe.renderer.render = (scene, camera) => {
      if (walkActive && scene === globe.scene) return;
      origRender(scene, camera);
    };
    window.addEventListener("resize", () => walk._resize());

    initSearch();
    initKeyboard();

    LAYER_IDS.forEach(id =>
      $("#layer-" + id).addEventListener("change", updateLayers));

    $("#historySelect").addEventListener("change", () => {
      historyPeriod = $("#historySelect").value;
      updateLayers();
      const hist = activeHistory();
      if (hist) {
        showHistoryInfo(hist);
        if (hist.regions.length || hist.points.length) {
          const anchor = hist.points[0] || { lat: 36, lon: 44 };
          globe.flyTo(anchor.lat, anchor.lon, 2.0);
        }
      }
    });

    // Stufenloser Jahresregler: aktiviert die zum Jahr passende historische Ebene
    const yearSlider = $("#yearSlider");
    const fmtYear = y => y < 0 ? `${-y} ${t("yearBC")}` : String(y);
    yearSlider.addEventListener("input", () => {
      const y = parseInt(yearSlider.value, 10);
      $("#yearValue").textContent = `${t("year")}: ${fmtYear(y)}`;
      const match = window.HISTORY.periods.find(p => p.yearRange && y >= p.yearRange[0] && y <= p.yearRange[1]);
      const id = match ? match.id : "off";
      if (id !== historyPeriod) {
        historyPeriod = id;
        $("#historySelect").value = id;
        updateLayers();
        if (match) showHistoryInfo(match);
        else $("#infoPanel").hidden = true;
      }
    });

    // Zeit, Jahreszeit, Wetter
    const slider = $("#timeSlider"), autoCb = $("#timeAuto");
    slider.addEventListener("input", () => {
      autoCb.checked = false;
      globe.setTime(parseFloat(slider.value), false);
      $("#timeValue").textContent = `${String(Math.floor(slider.value)).padStart(2, "0")}:${String(Math.round(slider.value % 1 * 60)).padStart(2, "0")} UTC`;
    });
    autoCb.addEventListener("change", () => {
      globe.setTime(0, autoCb.checked);
      if (autoCb.checked) $("#timeValue").textContent = "";
    });
    $("#seasonSelect").addEventListener("change", () => {
      seasonId = $("#seasonSelect").value;
      globe.setSeason(seasonId === "auto" ? null : window.WALK_SEASONS[seasonId].decl);
    });
    $("#weatherSelect").addEventListener("change", () => {
      weather = $("#weatherSelect").value;
      if (walkActive) {
        walk.setWeather(weather);
        audio.setEnvironment(weather, globe.timeOfDay > 6 && globe.timeOfDay < 19);
      }
    });

    // Geführte Tour
    tour = new window.TourPlayer({
      globe,
      showStop: stop => showInfo({ lat: stop.item.lat, lon: stop.item.lon }, stop.item, stop.kind),
      narrate: () => { if (!reading) toggleReading(); },
      stopNarration: stopReading,
      onUpdate: renderTourState,
      onEnd: () => { $("#tourPanel").hidden = true; }
    });

    // Werkzeuge
    $("#btnMeasure").addEventListener("click", () => setMeasureMode(clickMode !== "measure"));
    $("#btnRoute").addEventListener("click", () => setRouteMode(clickMode !== "route"));
    $("#btnPhoto").addEventListener("click", () =>
      window.Tools.downloadCanvasPng(globe.renderer.domElement, "welt-karte-3d.png"));
    $("#btnShare").addEventListener("click", shareLink);
    $("#btnQuiz").addEventListener("click", startQuiz);
    $("#btnCultureQuiz").addEventListener("click", startCultureQuiz);
    $("#btnQuizClose").addEventListener("click", closeQuiz);
    $("#btnTour").addEventListener("click", startTour);
    $("#btnTourPlay").addEventListener("click", () => tour.togglePlay());
    $("#btnTourPrev").addEventListener("click", () => tour.prev());
    $("#btnTourNext").addEventListener("click", () => tour.next());
    $("#btnTourClose").addEventListener("click", () => tour.stop());
    $("#tourVoiceCb").addEventListener("change", () => tour.setVoice($("#tourVoiceCb").checked));
    $("#btnRecord").addEventListener("click", toggleRecording);
    initVoiceSearch();

    // Einstellungen & Barrierefreiheit
    $("#fontRange").addEventListener("input", () => {
      document.documentElement.style.fontSize = (15 * $("#fontRange").value / 100) + "px";
    });
    $("#contrastCb").addEventListener("change", () => {
      document.body.classList.toggle("high-contrast", $("#contrastCb").checked);
    });
    $("#qualitySelect").addEventListener("change", () => {
      localStorage.setItem("wk-quality", $("#qualitySelect").value);
      globe.setQuality($("#qualitySelect").value);
    });
    globe.setQuality(localStorage.getItem("wk-quality") || "high");
    $("#soundCb").addEventListener("change", () => {
      soundOn = $("#soundCb").checked;
      if (walkActive) soundOn ? startAudio() : audio.stop();
    });

    // Spazier-/Flugmodus-HUD
    $("#btnReset").addEventListener("click", () => globe.resetView());
    $("#btnWalk").addEventListener("click", () => {
      const v = globe.getView();
      enterWalk(v.lat, v.lon, fmtCoord(v));
    });
    $("#btnExitWalk").addEventListener("click", exitWalk);
    $("#btnDrone").addEventListener("click", () => { walk.setFlying(!walk.flying); updateWalkHint(); });
    $("#btnVehicle").addEventListener("click", () => { walk.setDriving(!walk.driving); updateWalkHint(); });
    $("#btnBoat").addEventListener("click", () => {
      if (!walk.setBoating(!walk.boating)) toast(t("boatNeedsWater"));
      updateWalkHint();
    });
    $("#btnTrain").addEventListener("click", () => {
      walk.setRiding(!walk.ridingTrain);
      updateWalkHint();
    });
    $("#btnThird").addEventListener("click", () => walk.setThirdPerson(!walk.thirdPerson));
    $("#btnSoundHud").addEventListener("click", () => {
      soundOn = !soundOn;
      $("#soundCb").checked = soundOn;
      soundOn ? startAudio() : audio.stop();
      $("#btnSoundHud").textContent = soundOn ? "🔊" : "🔇";
    });
    $("#btnWalkPhoto").addEventListener("click", () =>
      window.Tools.downloadCanvasPng(globe.renderer.domElement, "welt-karte-3d.png"));

    // Auf kleinen Bildschirmen: Seitenleiste standardmäßig eingeklappt, ☰ schaltet um
    if (window.innerWidth <= 760) document.body.classList.add("nosidebar");
    $("#btnMenu").addEventListener("click", () => document.body.classList.toggle("nosidebar"));

    $("#btnCloseInfo").addEventListener("click", () => { $("#infoPanel").hidden = true; stopReading(); });
    $("#btnReadAloud").addEventListener("click", toggleReading);
    $("#btnSources").addEventListener("click", () => { $("#sourcesModal").hidden = false; });
    $("#btnCloseModal").addEventListener("click", () => { $("#sourcesModal").hidden = true; });

    // Geteilten Link anwenden, Ebenen initialisieren
    applyShareHash();
    applyI18n();
    updateLayers();
    renderFavorites();

    // Offline-Fähigkeit (Service Worker) – nur über http(s) möglich
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("sw.js").then(reg => {
        reg.addEventListener("updatefound", () => {
          const wkr = reg.installing;
          wkr && wkr.addEventListener("statechange", () => {
            if (wkr.state === "activated" && !navigator.serviceWorker.controller) toast(t("offlineReady"));
          });
        });
      }).catch(() => {});
    }

    // Entwickler-Schnittstelle (Funktion 98): Zugriff auf Kernobjekte für Erweiterungen/Tests
    window.WeltKarte = { globe, walk, tour, favorites, version: "0.3" };

    $("#loading").classList.add("done");
    setTimeout(() => { const l = $("#loading"); if (l) l.remove(); }, 700);
   } catch (err) {
     // Jeder unerwartete Startfehler: klare Meldung statt endlosem Ladebildschirm
     showFatalError((window.I18N ? t("startError") : "Fehler beim Start") +
       "\n\n" + (err && err.message ? err.message : err));
     if (window.console) console.error(err);
   }
  });
})();
