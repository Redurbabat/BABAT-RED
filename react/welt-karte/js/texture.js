// Prozedurale Erzeugung der Globus-Texturen aus den eingebetteten Geodaten (kein externer Bilddienst nötig).
// Alle Texturen sind äquirektangular (Plate Carrée): x = (lon+180)/360 * w, y = (90-lat)/180 * h.
(function () {
  "use strict";

  const W = 4096, H = 2048;

  function xy(lon, lat, w, h) {
    return [(lon + 180) / 360 * w, (90 - lat) / 180 * h];
  }

  function tracePolygon(ctx, coords, w, h) {
    // coords: GeoJSON Polygon (Array von Ringen)
    for (const ring of coords) {
      ring.forEach(([lon, lat], i) => {
        const [x, y] = xy(lon, lat, w, h);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.closePath();
    }
  }

  function traceGeometry(ctx, geom, w, h) {
    if (geom.type === "Polygon") tracePolygon(ctx, geom.coordinates, w, h);
    else if (geom.type === "MultiPolygon") geom.coordinates.forEach(p => tracePolygon(ctx, p, w, h));
  }

  function traceLines(ctx, geom, w, h) {
    const lines = geom.type === "LineString" ? [geom.coordinates]
                : geom.type === "MultiLineString" ? geom.coordinates : [];
    for (const line of lines) {
      let prev = null;
      for (const [lon, lat] of line) {
        const [x, y] = xy(lon, lat, w, h);
        // Sprünge über die Datumsgrenze nicht als horizontale Striche zeichnen
        if (prev && Math.abs(x - prev[0]) > w / 2) prev = null;
        prev ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        prev = [x, y];
      }
    }
  }

  // Deterministisches Wertrauschen (fBm) für Wolken und Landstruktur
  function makeNoise(seed) {
    const rand = (x, y) => {
      const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
      return s - Math.floor(s);
    };
    function value(x, y) {
      const xi = Math.floor(x), yi = Math.floor(y);
      const xf = x - xi, yf = y - yi;
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      const a = rand(xi, yi), b = rand(xi + 1, yi), c = rand(xi, yi + 1), d = rand(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
    return function fbm(x, y, oct) {
      let sum = 0, amp = 0.5, f = 1;
      for (let i = 0; i < oct; i++) { sum += amp * value(x * f, y * f); amp *= 0.5; f *= 2; }
      return sum;
    };
  }

  function getWorld() {
    const topo = window.WORLD_TOPO;
    // topojson.feature liefert je nach Objekttyp ein Feature oder eine FeatureCollection
    const landFc = topojson.feature(topo, topo.objects.land);
    const landGeoms = landFc.type === "FeatureCollection"
      ? landFc.features.map(f => f.geometry)
      : [landFc.geometry];
    return {
      landGeoms,
      borders: topojson.mesh(topo, topo.objects.countries, (a, b) => a !== b)
    };
  }

  function createCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    return c;
  }

  // ---- Tagestextur: Ozean, Land mit Klimazonen-Farbverlauf, Grenzen ----
  function buildDayTexture(showBorders) {
    const c = createCanvas(W, H), ctx = c.getContext("2d");
    const world = getWorld();

    // Ozean mit leichtem Verlauf (heller am Äquator)
    const og = ctx.createLinearGradient(0, 0, 0, H);
    og.addColorStop(0.0, "#0a2f52");
    og.addColorStop(0.28, "#0e4d7d");
    og.addColorStop(0.5, "#12659c");
    og.addColorStop(0.72, "#0e4d7d");
    og.addColorStop(1.0, "#0a2f52");
    ctx.fillStyle = og;
    ctx.fillRect(0, 0, W, H);

    // Land: Breitengrad-abhängiger Farbverlauf (Eis, Tundra, Wald, Wüste, Tropen)
    const lg = ctx.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0.00, "#eef1f4"); // Arktis
    lg.addColorStop(0.10, "#c9cfc4"); // Tundra
    lg.addColorStop(0.20, "#5d7a4e"); // borealer Wald
    lg.addColorStop(0.30, "#6f8a52"); // gemäßigt
    lg.addColorStop(0.375, "#a99e66"); // Steppe
    lg.addColorStop(0.42, "#c9b078"); // Wüstengürtel Nord
    lg.addColorStop(0.47, "#7d9455"); // Sahel/Subtropen
    lg.addColorStop(0.50, "#3e6f3e"); // Tropen
    lg.addColorStop(0.56, "#4b7a46");
    lg.addColorStop(0.625, "#b3a06b"); // Wüstengürtel Süd
    lg.addColorStop(0.70, "#6f8a52");
    lg.addColorStop(0.78, "#8a9a78");
    lg.addColorStop(0.86, "#e8ecef"); // Antarktis
    lg.addColorStop(1.00, "#f4f6f8");
    ctx.beginPath();
    world.landGeoms.forEach(g => traceGeometry(ctx, g, W, H));
    ctx.fillStyle = lg;
    ctx.fill();

    // Feine Struktur auf Landflächen (Rauschen), auf das Land beschnitten
    ctx.save();
    ctx.clip();
    const fbm = makeNoise(7);
    const step = 8;
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        const n = fbm(x / 90, y / 90, 4);
        ctx.fillStyle = n > 0.55 ? "rgba(60,70,40,0.10)" : "rgba(255,255,250,0.05)";
        ctx.fillRect(x, y, step, step);
      }
    }
    ctx.restore();

    if (showBorders) {
      ctx.beginPath();
      traceLines(ctx, world.borders, W, H);
      ctx.strokeStyle = "rgba(25,32,40,0.45)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    return c;
  }

  // ---- Landmaske (weiß = Land) für den Ozean-Sonnenglanz im Globus-Shader ----
  function buildLandMask() {
    const w = 1024, h = 512;
    const c = createCanvas(w, h), ctx = c.getContext("2d");
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    const world = getWorld();
    ctx.beginPath();
    world.landGeoms.forEach(g => traceGeometry(ctx, g, w, h));
    ctx.fillStyle = "#fff";
    ctx.fill();
    return c;
  }

  // ---- Nachttextur: dunkle Erde mit Stadtlichtern ----
  function buildNightTexture(cities) {
    const w = 2048, h = 1024;
    const c = createCanvas(w, h), ctx = c.getContext("2d");
    ctx.fillStyle = "#02040c";
    ctx.fillRect(0, 0, w, h);

    const world = getWorld();
    ctx.beginPath();
    world.landGeoms.forEach(g => traceGeometry(ctx, g, w, h));
    ctx.fillStyle = "#0a0e18";
    ctx.fill();

    for (const city of cities) {
      const [x, y] = xy(city.lon, city.lat, w, h);
      const r = Math.max(2.5, Math.min(9, Math.sqrt(city.pop) / 350));
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
      g.addColorStop(0, "rgba(255,220,150,0.95)");
      g.addColorStop(0.35, "rgba(255,190,90,0.45)");
      g.addColorStop(1, "rgba(255,170,60,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  }

  // ---- Wolkentextur (transparent, fBm-Rauschen) ----
  function buildCloudTexture() {
    const w = 1024, h = 512;
    const c = createCanvas(w, h), ctx = c.getContext("2d");
    const img = ctx.createImageData(w, h);
    const fbm = makeNoise(3);
    for (let y = 0; y < h; y++) {
      const lat = 90 - (y / h) * 180;
      // weniger Wolken in den Wüstengürteln (~±25°), mehr am Äquator und in mittleren Breiten
      const belt = 0.75 + 0.25 * Math.cos((Math.abs(lat) - 50) / 90 * Math.PI);
      for (let x = 0; x < w; x++) {
        const n = fbm(x / 70, y / 70, 5);
        const a = Math.max(0, (n - 0.52) * 3.2) * belt;
        const i = (y * w + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
        img.data[i + 3] = Math.min(255, a * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  // ---- Overlay-Textur für Regionsebenen und Routen (wird bei Ebenenwechsel neu gezeichnet) ----
  function buildOverlayTexture(layers, routeSets) {
    const w = 4096, h = 2048;
    const c = createCanvas(w, h), ctx = c.getContext("2d");

    // Historische Routen: gestrichelte Linien mit Stationspunkten
    for (const set of routeSets || []) {
      ctx.strokeStyle = set.color;
      ctx.fillStyle = set.color;
      ctx.lineWidth = 5;
      ctx.setLineDash([16, 12]);
      for (const route of set.routes) {
        ctx.beginPath();
        route.points.forEach(([lon, lat], i) => {
          const [x, y] = xy(lon, lat, w, h);
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.stroke();
        for (const [lon, lat] of route.points) {
          const [x, y] = xy(lon, lat, w, h);
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.setLineDash([]);
    }

    for (const region of layers) {
      const ring = region.polygon.map(([lon, lat]) => xy(lon, lat, w, h));
      ctx.beginPath();
      ring.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();

      // halbtransparente Füllung + Schraffur macht deutlich: Kennzeichnung, keine Staatsfläche
      ctx.save();
      ctx.clip();
      ctx.fillStyle = region.color + "33";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = region.color + "55";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let d = -h; d < w; d += 18) {
        ctx.moveTo(d, 0);
        ctx.lineTo(d + h, h);
      }
      ctx.stroke();
      ctx.restore();

      // gestrichelte Umrisslinie: "ungefähr", keine harte Grenze
      ctx.beginPath();
      ring.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.setLineDash([14, 10]);
      ctx.strokeStyle = region.color;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    return c;
  }

  window.Textures = { buildDayTexture, buildNightTexture, buildCloudTexture, buildOverlayTexture, buildLandMask };
})();
