// Optionale Online-Geodaten (alle Quellen frei nutzbar, kein API-Schlüssel nötig):
// - Reale Höhendaten:  Terrain Tiles on AWS (Mapzen/Amazon Open Data, Terrarium-Kodierung)
// - Reale Gebäude:     OpenStreetMap über die Overpass API (© OSM contributors, ODbL)
// - Live-Wetter:       Open-Meteo (CC-BY 4.0)
// - Straßen-Routing:   OSRM-Demoserver (OSM-Daten)
// Jede Funktion hat ein Timeout und wirft bei Fehlern – die App fällt dann auf
// prozedurale Daten zurück und bleibt voll offline-fähig.
(function () {
  "use strict";

  function fetchWithTimeout(url, options, ms) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms || 9000);
    return fetch(url, Object.assign({}, options, { signal: ctrl.signal }))
      .finally(() => clearTimeout(timer));
  }

  // ---- Reale Höhen: 2x2 Terrarium-Kacheln (Zoom 12) um den Punkt laden ----
  // Rückgabe: sample(x, z) in Metern (x = Meter nach Osten, z = Meter nach Süden)
  async function loadElevation(lat, lon) {
    const z = 12, n = 2 ** z;
    const xt = (lon + 180) / 360 * n;
    const latR = lat * Math.PI / 180;
    const yt = (1 - Math.log(Math.tan(latR) + 1 / Math.cos(latR)) / Math.PI) / 2 * n;
    // Kachelblock so wählen, dass der Punkt im Zentrum des 2x2-Blocks liegt
    const x0 = Math.round(xt) - 1, y0 = Math.round(yt) - 1;

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext("2d");
    await Promise.all([0, 1, 2, 3].map(async i => {
      const tx = x0 + (i % 2), ty = y0 + (i / 2 | 0);
      const res = await fetchWithTimeout(
        `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${((tx % n) + n) % n}/${ty}.png`, {}, 9000);
      if (!res.ok) throw new Error("tile " + res.status);
      const img = await createImageBitmap(await res.blob());
      ctx.drawImage(img, (i % 2) * 256, (i / 2 | 0) * 256);
    }));
    const data = ctx.getImageData(0, 0, 512, 512).data;

    const heightAtPixel = (px, py) => {
      px = Math.min(511, Math.max(0, px));
      py = Math.min(511, Math.max(0, py));
      const i = (py * 512 + px) * 4;
      return (data[i] * 256 + data[i + 1] + data[i + 2] / 256) - 32768;
    };

    // Metrik am Standort: Meter je Grad, Grad je Kachelpixel (Web Mercator)
    const mPerDegLat = 111320;
    const mPerDegLon = 111320 * Math.cos(latR);
    const degPerTileLon = 360 / n;

    return function sample(xMeters, zMeters) {
      const lonP = lon + xMeters / mPerDegLon;
      const latP = lat - zMeters / mPerDegLat;
      const xtP = (lonP + 180) / 360 * n;
      const latPR = latP * Math.PI / 180;
      const ytP = (1 - Math.log(Math.tan(latPR) + 1 / Math.cos(latPR)) / Math.PI) / 2 * n;
      const fx = (xtP - x0) * 256, fy = (ytP - y0) * 256;
      const ix = Math.floor(fx), iy = Math.floor(fy);
      const u = fx - ix, v = fy - iy;
      // bilineare Interpolation
      const a = heightAtPixel(ix, iy), b = heightAtPixel(ix + 1, iy);
      const c = heightAtPixel(ix, iy + 1), d = heightAtPixel(ix + 1, iy + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
  }

  // ---- Reale Stadt-Daten (OSM/Overpass): Gebäudegrundrisse UND Straßen in einer Abfrage ----
  // Rückgabe in lokalen Meterkoordinaten (x = Osten, z = Süden)
  const STREET_WIDTHS = {
    motorway: 12, trunk: 11, primary: 9.5, secondary: 8, tertiary: 7,
    residential: 5.5, unclassified: 5, living_street: 5, service: 4, pedestrian: 3.5
  };

  // Overpass-Instanzen antworten unter Last sporadisch mit 406/504 –
  // deshalb mehrere Versuche über zwei öffentliche Endpunkte.
  const OVERPASS_ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter"
  ];

  async function overpassQuery(query) {
    let lastErr;
    // Der Hauptendpunkt liefert unter Last sporadisch 406/504 – mehrfach versuchen,
    // zwischendurch auf den Zweitendpunkt ausweichen.
    const order = [0, 0, 1, 0, 1, 0];
    for (let attempt = 0; attempt < order.length; attempt++) {
      const endpoint = OVERPASS_ENDPOINTS[order[attempt]];
      try {
        const res = await fetchWithTimeout(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: "data=" + encodeURIComponent(query)
        }, 16000);
        if (!res.ok) throw new Error("overpass " + res.status);
        return await res.json();
      } catch (e) {
        lastErr = e;
        await new Promise(done => setTimeout(done, 500 + attempt * 300));
      }
    }
    throw lastErr;
  }

  const WATERWAY_WIDTHS = { river: 28, canal: 12, stream: 4 };

  function parseOsmElements(json, lat, lon) {
    const mPerDegLat = 111320;
    const mPerDegLon = 111320 * Math.cos(lat * Math.PI / 180);
    const toLocal = g => [(g.lon - lon) * mPerDegLon, (g.lat - lat) * -mPerDegLat];

    const buildings = [], streets = [], waterAreas = [], waterways = [], railways = [];
    for (const el of json.elements || []) {
      if (el.type !== "way" || !el.geometry) continue;
      const tags = el.tags || {};
      if (tags.railway === "rail" && el.geometry.length >= 2 && railways.length < 40) {
        railways.push({ pts: el.geometry.map(toLocal) });
      } else if (tags.building && el.geometry.length >= 4 && buildings.length < 350) {
        const levels = parseFloat(tags["building:levels"]) || 0;
        const height = parseFloat(tags.height) || (levels ? levels * 3.2 : 4 + Math.random() * 6);
        buildings.push({ outline: el.geometry.map(toLocal), height });
      } else if (tags.highway && el.geometry.length >= 2 && streets.length < 250) {
        streets.push({
          pts: el.geometry.map(toLocal),
          width: STREET_WIDTHS[tags.highway] || 5,
          drivable: !["pedestrian", "service"].includes(tags.highway)
        });
      } else if (tags.natural === "water" && el.geometry.length >= 4 && waterAreas.length < 40) {
        waterAreas.push({ outline: el.geometry.map(toLocal) });
      } else if (tags.waterway && el.geometry.length >= 2 && waterways.length < 60) {
        waterways.push({
          pts: el.geometry.map(toLocal),
          width: parseFloat(tags.width) || WATERWAY_WIDTHS[tags.waterway] || 8
        });
      }
    }
    return { buildings, streets, waterAreas, waterways, railways };
  }

  async function fetchCityData(lat, lon, radius) {
    const r = radius || 400;
    const query = `[out:json][timeout:14];(
      way["building"](around:${r},${lat},${lon});
      way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street|service|pedestrian)$"](around:${r + 80},${lat},${lon});
      way["natural"="water"](around:${r + 250},${lat},${lon});
      way["waterway"~"^(river|canal|stream)$"](around:${r + 250},${lat},${lon});
      way["railway"="rail"](around:${r + 200},${lat},${lon});
    );out geom 800;`;
    return parseOsmElements(await overpassQuery(query), lat, lon);
  }

  // Gewässer & Bahnstrecken für Natur-Spaziergänge (ohne Gebäude/Straßen – leichtere Abfrage)
  async function fetchWaterData(lat, lon, radius) {
    const r = radius || 650;
    const query = `[out:json][timeout:12];(
      way["natural"="water"](around:${r},${lat},${lon});
      way["waterway"~"^(river|canal|stream)$"](around:${r},${lat},${lon});
      way["railway"="rail"](around:${r},${lat},${lon});
    );out geom 200;`;
    return parseOsmElements(await overpassQuery(query), lat, lon);
  }

  // Großgewässer (Multipolygon-Relationen wie der Vansee sind zu groß für 'out geom'):
  // Punktproben mit is_in – liegt eine Probe im Wasser, liefert das DEM den Wasserspiegel.
  async function findWaterSample(lat, lon) {
    const mPerDegLat = 111320;
    const mPerDegLon = 111320 * Math.cos(lat * Math.PI / 180);
    const offsets = [[0, 0], [330, 0], [-330, 0], [0, 330], [0, -330]]; // Meter (Ost, Süd)
    for (const [x, z] of offsets) {
      const pLat = lat - z / mPerDegLat;
      const pLon = lon + x / mPerDegLon;
      const query = `[out:json][timeout:8];is_in(${pLat.toFixed(5)},${pLon.toFixed(5)})->.a;rel(pivot.a)["natural"="water"];out ids 1;`;
      try {
        // bewusst nur je ein Versuch pro Probe – die Funktion soll schnell bleiben
        const res = await fetchWithTimeout(OVERPASS_ENDPOINTS[0], {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: "data=" + encodeURIComponent(query)
        }, 7000);
        if (!res.ok) continue;
        const json = await res.json();
        if ((json.elements || []).length) return { x, z };
      } catch (e) { /* nächste Probe */ }
    }
    return null;
  }

  // ---- Live-Wetter (Open-Meteo); WMO-Code auf die Wetterprofile der App abbilden ----
  async function fetchWeather(lat, lon) {
    const res = await fetchWithTimeout(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&current=temperature_2m,weather_code,wind_speed_10m`, {}, 8000);
    if (!res.ok) throw new Error("open-meteo " + res.status);
    const json = await res.json();
    const cur = json.current || {};
    const code = cur.weather_code;
    let mapped = "clear";
    if (code >= 95) mapped = "storm";
    else if ((code >= 71 && code <= 77) || code === 85 || code === 86) mapped = "snow";
    else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) mapped = "rain";
    else if (code === 45 || code === 48) mapped = "fog";
    return { tempC: cur.temperature_2m, windKmh: cur.wind_speed_10m, code, mapped };
  }

  // ---- Straßenroute (OSRM-Demoserver): a/b = {lat, lon} ----
  async function fetchRoute(a, b) {
    const res = await fetchWithTimeout(
      `https://router.project-osrm.org/route/v1/driving/${a.lon.toFixed(5)},${a.lat.toFixed(5)};${b.lon.toFixed(5)},${b.lat.toFixed(5)}?overview=full&geometries=geojson`, {}, 12000);
    if (!res.ok) throw new Error("osrm " + res.status);
    const json = await res.json();
    if (json.code !== "Ok" || !json.routes || !json.routes.length) throw new Error("no route");
    const route = json.routes[0];
    return {
      coords: route.geometry.coordinates,       // [[lon, lat], ...]
      distanceKm: route.distance / 1000,
      durationMin: route.duration / 60
    };
  }

  window.Geodata = { loadElevation, fetchCityData, fetchWaterData, findWaterSample, fetchWeather, fetchRoute };
})();
