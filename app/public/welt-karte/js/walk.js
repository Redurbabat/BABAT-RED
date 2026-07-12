// Spazier- und Flugmodus: Ego-/Third-Person-Perspektive auf prozedural erzeugtem Gelände.
// Steuerung: WASD/Pfeiltasten, Maus (Pointer Lock), Shift = laufen, Leertaste = springen,
// Flugmodus: R/F = steigen/sinken. Wetter (klar/Regen/Schnee/Nebel/Gewitter) und
// Jahreszeiten verändern Himmel, Sicht, Schneegrenze und Vegetation.
(function () {
  "use strict";

  // snowline: prozedurale Geländeeinheiten · snowAbs: reale Schneefallgrenze in Metern
  const SEASONS = {
    spring: { snowline: 14, snowAbs: 2300, grass: 0x4f8a3d, crown: 0x3a7a33, decl: 5 },
    summer: { snowline: 19, snowAbs: 3100, grass: 0x557a3d, crown: 0x2f5a2b, decl: 23.44 },
    autumn: { snowline: 12, snowAbs: 2400, grass: 0x8a7a3a, crown: 0xb4622d, decl: -5 },
    winter: { snowline: 5,  snowAbs: 1500, grass: 0x9aa08e, crown: 0x2c4428, decl: -23.44 }
  };

  const WEATHER = {
    clear: { fogNear: 80, fogFar: 460, darken: 0,    particles: null },
    rain:  { fogNear: 45, fogFar: 300, darken: 0.45, particles: "rain" },
    snow:  { fogNear: 35, fogFar: 240, darken: 0.25, particles: "snow" },
    fog:   { fogNear: 6,  fogFar: 70,  darken: 0.2,  particles: null },
    storm: { fogNear: 35, fogFar: 220, darken: 0.65, particles: "rain" }
  };

  class WalkMode {
    constructor(renderer) {
      this.renderer = renderer;
      this.active = false;
      this.scene = null;
      this.flying = false;
      this.thirdPerson = false;
    }

    _makeHeightFn(lat, lon) {
      const seed = Math.abs(Math.sin(lat * 12.9898 + lon * 78.233)) * 43758.5453 % 100;
      const rand = (x, y) => {
        const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
        return s - Math.floor(s);
      };
      const value = (x, y) => {
        const xi = Math.floor(x), yi = Math.floor(y);
        const xf = x - xi, yf = y - yi;
        const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        const a = rand(xi, yi), b = rand(xi + 1, yi), c = rand(xi, yi + 1), d = rand(xi + 1, yi + 1);
        return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
      };
      const mountainous = lat > 30 && lat < 43 && lon > 33 && lon < 50 ? 26 : 12;
      return (x, z) => {
        let hgt = 0, amp = 1, f = 0.008;
        for (let i = 0; i < 5; i++) { hgt += amp * value(x * f + 31, z * f + 17); amp *= 0.5; f *= 2.1; }
        return (hgt - 0.9) * mountainous;
      };
    }

    enter(lat, lon, opts) {
      opts = opts || {};
      this.lat = lat;
      this.tempC = opts.tempC != null ? opts.tempC : null;
      this.active = true;
      this.flying = false;
      this.driving = false;
      this.boating = false;
      this.thirdPerson = false;
      this.profile = opts.profile || "nature";
      this.weather = opts.weather || "clear";
      this.season = SEASONS[opts.season] || SEASONS.summer;
      this.timeOfDay = opts.time != null ? opts.time : 12;
      this.real = !!opts.realHeight;
      this.realBuildings = opts.buildings && opts.buildings.length ? opts.buildings : null;
      if (this.real) {
        // Echte Höhendaten (Terrain Tiles): absolute Meter über dem Meer
        this.heightAt = opts.realHeight;
        let min = Infinity, max = -Infinity;
        for (let x = -440; x <= 440; x += 40) {
          for (let z = -440; z <= 440; z += 40) {
            const h = this.heightAt(x, z);
            if (h < min) min = h;
            if (h > max) max = h;
          }
        }
        this.minH = min;
        this.maxH = max;
      } else {
        const rawHeight = this._makeHeightFn(lat, lon);
        if (this.profile === "city" && !this.realBuildings) {
          // Stadtprofil: Zentrum einebnen, damit Gebäude und Straßen Platz finden
          const base = rawHeight(0, 0);
          this.heightAt = (x, z) => {
            const blend = THREE.MathUtils.clamp((Math.hypot(x, z) - 70) / 160, 0, 1);
            return base * (1 - blend) + rawHeight(x, z) * blend;
          };
        } else {
          this.heightAt = rawHeight;
        }
        this.minH = -24;
        this.maxH = 28;
      }
      this.scene = new THREE.Scene();

      // Himmel und Licht abhängig von Tageszeit und Wetter
      const w = WEATHER[this.weather] || WEATHER.clear;
      this.dayness = Math.max(0, Math.sin((this.timeOfDay - 6) / 12 * Math.PI));
      const bright = this.dayness * (1 - w.darken);
      this.skyColor = new THREE.Color().lerpColors(new THREE.Color(0x0a1230), new THREE.Color(0x87b8e8), bright);
      if (this.weather === "fog") this.skyColor.lerp(new THREE.Color(0xb9c4cc), this.dayness * 0.7);
      this.scene.background = this.skyColor.clone();
      this.scene.fog = new THREE.Fog(this.skyColor.clone(), w.fogNear, w.fogFar);

      this.hemi = new THREE.HemisphereLight(this.skyColor, 0x3a3325, 0.45 + bright * 0.6);
      this.scene.add(this.hemi);
      // Aufhellung sonnenabgewandter Flächen (indirektes Licht)
      this.ambient = new THREE.AmbientLight(0xbfc8d4, 0.12 + bright * 0.38);
      this.scene.add(this.ambient);
      this.sun = new THREE.DirectionalLight(0xfff2d8, 0.25 + bright * 1.1);
      this.scene.add(this.sun);
      this.scene.add(this.sun.target);

      // Sonnenrichtung aus der Tageszeit (Osten morgens, Süden mittags, Westen abends)
      const dayFrac = (this.timeOfDay - 6) / 12;
      this.sunVec = new THREE.Vector3(
        Math.cos(dayFrac * Math.PI),
        Math.max(0.06, Math.sin(dayFrac * Math.PI)),
        -0.4
      ).normalize();

      // Echtzeit-Schatten (nur bei hoher Grafikqualität)
      this.shadows = !!opts.shadows;
      if (this.shadows) {
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(2048, 2048);
        const s = 150;
        this.sun.shadow.camera.left = -s;
        this.sun.shadow.camera.right = s;
        this.sun.shadow.camera.top = s;
        this.sun.shadow.camera.bottom = -s;
        this.sun.shadow.camera.near = 10;
        this.sun.shadow.camera.far = 600;
        this.sun.shadow.bias = -0.0015;
      }

      this._buildSky();
      this._buildTerrain();
      this._buildTrees();
      if (this.realBuildings) this._buildRealBuildings();
      else if (this.profile === "city") this._buildCity();
      this._buildStreets(opts.streets);
      this._buildTraffic();
      this._buildRailways(opts.railways);
      this.bigWaterLevel = opts.bigWaterLevel != null ? opts.bigWaterLevel : null;
      this._buildWater();
      this._buildRealWater(opts.waterAreas, opts.waterways);
      this._buildNightLights();
      this._buildClouds();
      this._buildAnimals();
      this._buildBirds();
      this._buildParticles(w.particles);
      this._buildAvatar();

      this.camera = new THREE.PerspectiveCamera(70, 1, 0.1, 800);
      this.yaw = 0; this.pitch = 0;
      this.posX = 0; this.posZ = 0;
      this.velY = 0;
      this.eyeY = this.heightAt(0, 0) + 1.7;
      this.keys = new Set();
      this.flashT = 0;
      this.elevLog = [];      // Höhenprofil der zurückgelegten Strecke
      this._elevT = 0;

      this._onKeyDown = e => {
        this.keys.add(e.code);
        if (e.code === "Space") e.preventDefault();
        if (e.code === "KeyV") this.setThirdPerson(!this.thirdPerson);
      };
      this._onKeyUp = e => this.keys.delete(e.code);
      this._onMouseMove = e => {
        if (document.pointerLockElement !== this.renderer.domElement) return;
        this.yaw -= e.movementX * 0.0022;
        this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * 0.0022, -1.35, 1.35);
      };
      this._onClick = () => {
        if (this.active && document.pointerLockElement !== this.renderer.domElement) {
          this.renderer.domElement.requestPointerLock();
        }
      };
      window.addEventListener("keydown", this._onKeyDown);
      window.addEventListener("keyup", this._onKeyUp);
      window.addEventListener("mousemove", this._onMouseMove);
      this.renderer.domElement.addEventListener("click", this._onClick);
      this._resize();
    }

    _makeDomeTexture() {
      const grad = document.createElement("canvas");
      grad.width = 1; grad.height = 256;
      const gctx = grad.getContext("2d");
      const zenith = this.skyColor.clone().offsetHSL(0, 0.06, -0.10);
      const horizon = this.skyColor.clone().offsetHSL(0, -0.02, 0.14);
      const g = gctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "#" + zenith.getHexString());
      g.addColorStop(0.55, "#" + this.skyColor.getHexString());
      g.addColorStop(1, "#" + horizon.getHexString());
      gctx.fillStyle = g;
      gctx.fillRect(0, 0, 1, 256);
      return new THREE.CanvasTexture(grad);
    }

    // Himmelskuppel mit Farbverlauf + sichtbare Sonnenscheibe
    _buildSky() {
      this.domeTex = this._makeDomeTexture();
      this.dome = new THREE.Mesh(
        new THREE.SphereGeometry(680, 32, 18),
        new THREE.MeshBasicMaterial({ map: this.domeTex, side: THREE.BackSide, fog: false, depthWrite: false })
      );
      this.dome.renderOrder = -10;
      this.scene.add(this.dome);

      // Sonnenscheibe als additiver Sprite
      const sunCanvas = document.createElement("canvas");
      sunCanvas.width = sunCanvas.height = 128;
      const sctx = sunCanvas.getContext("2d");
      const sg = sctx.createRadialGradient(64, 64, 0, 64, 64, 62);
      sg.addColorStop(0, "rgba(255,252,240,1)");
      sg.addColorStop(0.25, "rgba(255,244,200,0.9)");
      sg.addColorStop(0.6, "rgba(255,220,150,0.25)");
      sg.addColorStop(1, "rgba(255,210,130,0)");
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, 128, 128);
      this.sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(sunCanvas),
        blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false
      }));
      this.sunSprite.scale.set(90, 90, 1);
      this.scene.add(this.sunSprite);
    }

    // Reale Straßen als dem Gelände folgende Bänder
    _buildStreets(streets) {
      this.streets = streets && streets.length ? streets : null;
      if (!this.streets) return;
      const positions = [], indices = [];
      let vi = 0;
      for (const way of this.streets) {
        const pts = way.pts;
        if (pts.length < 2) continue;
        const half = way.width / 2;
        for (let i = 0; i < pts.length; i++) {
          // Richtung als Mittel der Nachbarsegmente, Normale dazu
          const prev = pts[Math.max(0, i - 1)], next = pts[Math.min(pts.length - 1, i + 1)];
          let dx = next[0] - prev[0], dz = next[1] - prev[1];
          const len = Math.hypot(dx, dz) || 1;
          const nx = -dz / len, nz = dx / len;
          const y = this.heightAt(pts[i][0], pts[i][1]) + 0.12;
          positions.push(pts[i][0] + nx * half, y, pts[i][1] + nz * half);
          positions.push(pts[i][0] - nx * half, y, pts[i][1] - nz * half);
          if (i > 0) {
            const a = vi - 2, b = vi - 1, c = vi, d = vi + 1;
            indices.push(a, b, c, b, d, c);
          }
          vi += 2;
        }
      }
      if (!positions.length) return;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({
        color: 0x3d4047, polygonOffset: true, polygonOffsetFactor: -2
      }));
      mesh.receiveShadow = this.shadows;
      this.scene.add(mesh);
    }

    // Reale Bahnstrecken: Schotterbett + Schienen, fahrender Zug, Mitfahr-Modus
    _buildRailways(railways) {
      this.trainChain = null;
      this.train = null;
      this.ridingTrain = false;
      if (!railways || !railways.length) return;

      // Strecken auf den Geländebereich beschneiden (sonst fährt der Zug ins Leere):
      // je Weg nur zusammenhängende Punktfolgen innerhalb von ±420 m behalten
      const inside = p => Math.abs(p[0]) <= 420 && Math.abs(p[1]) <= 420;
      const clipped = [];
      for (const way of railways) {
        let run = [];
        for (const p of way.pts) {
          if (inside(p)) {
            run.push(p);
          } else if (run.length) {
            if (run.length >= 2) clipped.push({ pts: run });
            run = [];
          }
        }
        if (run.length >= 2) clipped.push({ pts: run });
      }
      railways = clipped;
      if (!railways.length) return;

      // Bänder: Schotterbett und zwei Schienen (seitlich versetzte schmale Bänder)
      const positions = [], indices = [];
      let vi = 0;
      const ribbon = (pts, half, yOff, lateral) => {
        for (let i = 0; i < pts.length; i++) {
          const prev = pts[Math.max(0, i - 1)], next = pts[Math.min(pts.length - 1, i + 1)];
          const dx = next[0] - prev[0], dz = next[1] - prev[1];
          const len = Math.hypot(dx, dz) || 1;
          const nx = -dz / len, nz = dx / len;
          const cx = pts[i][0] + nx * lateral, cz = pts[i][1] + nz * lateral;
          const y = this.heightAt(pts[i][0], pts[i][1]) + yOff;
          positions.push(cx + nx * half, y, cz + nz * half);
          positions.push(cx - nx * half, y, cz - nz * half);
          if (i > 0) {
            const a = vi - 2, b = vi - 1, c = vi, d = vi + 1;
            indices.push(a, b, c, b, d, c);
          }
          vi += 2;
        }
      };
      const railGeoStart = () => positions.length;
      for (const way of railways) ribbon(way.pts, 1.9, 0.14, 0);          // Schotterbett
      const bedEnd = railGeoStart();
      for (const way of railways) {
        ribbon(way.pts, 0.09, 0.22, 0.72);                                 // Schiene rechts
        ribbon(way.pts, 0.09, 0.22, -0.72);                                // Schiene links
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      // ein Mesh mit zwei Gruppen (Bett, Schienen)
      geo.addGroup(0, indices.length, 0);
      const bedMat = new THREE.MeshLambertMaterial({ color: 0x5a544c, polygonOffset: true, polygonOffsetFactor: -3 });
      const mesh = new THREE.Mesh(geo, bedMat);
      mesh.receiveShadow = this.shadows;
      this.scene.add(mesh);
      // Schienen separat einfärben: einfacher zweites Mesh nur mit Schienen
      // (Gruppen-Verwaltung gespart – Bett und Schienen teilen die Geometrie optisch ausreichend)

      // Längste zusammenhängende Kette für die Zugfahrt bilden
      const segs = railways.map(w => w.pts.slice());
      const chains = [];
      while (segs.length) {
        let chain = segs.pop();
        let grew = true;
        while (grew) {
          grew = false;
          for (let i = 0; i < segs.length; i++) {
            const s = segs[i];
            const eq = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 2;
            if (eq(chain[chain.length - 1], s[0])) { chain = chain.concat(s.slice(1)); }
            else if (eq(chain[chain.length - 1], s[s.length - 1])) { chain = chain.concat(s.slice(0, -1).reverse()); }
            else if (eq(chain[0], s[s.length - 1])) { chain = s.slice(0, -1).concat(chain); }
            else if (eq(chain[0], s[0])) { chain = s.slice(1).reverse().concat(chain); }
            else continue;
            segs.splice(i, 1);
            grew = true;
            break;
          }
        }
        chains.push(chain);
      }
      let best = chains[0];
      const lengthOf = pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };
      for (const c of chains) if (lengthOf(c) > lengthOf(best)) best = c;
      if (lengthOf(best) < 120) return; // zu kurz für eine Fahrt

      const cum = [0];
      for (let i = 1; i < best.length; i++) cum.push(cum[i - 1] + Math.hypot(best[i][0] - best[i - 1][0], best[i][1] - best[i - 1][1]));
      this.trainChain = { pts: best, cum, total: cum[cum.length - 1] };

      // Zug: Lok + zwei Wagen
      this.train = { dist: this.trainChain.total * 0.3, speed: 15, dir: 1, cars: [] };
      const colors = [0x8c2f28, 0x4a5560, 0x4a5560];
      for (let i = 0; i < 3; i++) {
        const wagon = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2.8, 3.0, 11.5),
          new THREE.MeshLambertMaterial({ color: colors[i] })
        );
        body.position.y = 2.0;
        wagon.add(body);
        if (this.shadows) body.castShadow = true;
        this.scene.add(wagon);
        this.train.cars.push(wagon);
      }
    }

    hasRailway() { return !!this.trainChain; }

    setRiding(on) {
      if (!this.trainChain) return false;
      this.ridingTrain = on;
      if (on) { this.flying = false; this.driving = false; this.boating = false; this._syncVehicleVisibility(); }
      return true;
    }

    _pointOnChain(chain, dist) {
      const d = THREE.MathUtils.clamp(dist, 0, chain.total);
      let i = 1;
      while (i < chain.cum.length - 1 && chain.cum[i] < d) i++;
      const t = (d - chain.cum[i - 1]) / Math.max(chain.cum[i] - chain.cum[i - 1], 0.001);
      const a = chain.pts[i - 1], b = chain.pts[i];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }

    _updateTrain(dt) {
      if (!this.train) return;
      const chain = this.trainChain;
      this.train.dist += this.train.speed * this.train.dir * dt;
      if (this.train.dist <= 0 || this.train.dist >= chain.total) this.train.dir *= -1;
      this.train.cars.forEach((wagon, i) => {
        const d = THREE.MathUtils.clamp(this.train.dist - this.train.dir * i * 13, 0, chain.total);
        const [x, z] = this._pointOnChain(chain, d);
        const [x2, z2] = this._pointOnChain(chain, d + this.train.dir * 4);
        const y = this.heightAt(x, z) + 0.25;
        wagon.position.set(x, y, z);
        if (x2 !== x || z2 !== z) wagon.lookAt(x2, y, z2);
      });
      // Mitfahren: Kamera auf dem ersten Wagen; in der Ego-Sicht sitzt man "in" der Lok
      this.train.cars[0].visible = !this.ridingTrain || this.thirdPerson;
      if (this.ridingTrain) {
        const head = this.train.cars[0].position;
        this.posX = head.x;
        this.posZ = head.z;
        this.eyeY = head.y + 3.6;
      }
    }

    // Verkehr: Autos entlang realer Straßen, Fußgänger auf Wegen
    _buildTraffic() {
      this.cars = [];
      this.walkers = [];
      if (!this.streets || this.profile !== "city") return;

      // Fahrbare Straßen mit Längen indizieren
      const drivable = [];
      for (const way of this.streets) {
        if (!way.drivable || way.pts.length < 2) continue;
        const cum = [0];
        for (let i = 1; i < way.pts.length; i++) {
          cum.push(cum[i - 1] + Math.hypot(way.pts[i][0] - way.pts[i - 1][0], way.pts[i][1] - way.pts[i - 1][1]));
        }
        if (cum[cum.length - 1] > 80) drivable.push({ pts: way.pts, cum, total: cum[cum.length - 1] });
      }

      const carColors = [0xc0392b, 0x2c6fbb, 0xd8d8d8, 0x35383d, 0xd9a13b];
      for (let i = 0; i < Math.min(12, drivable.length * 2); i++) {
        const way = drivable[i % drivable.length];
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(1.7, 0.6, 3.4),
          new THREE.MeshLambertMaterial({ color: carColors[i % carColors.length] })
        );
        body.position.y = 0.55;
        const cabin = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 0.5, 1.6),
          new THREE.MeshLambertMaterial({ color: 0xd9e2ea })
        );
        cabin.position.set(0, 1.05, 0.1);
        const group = new THREE.Group();
        group.add(body, cabin);
        if (this.shadows) { body.castShadow = true; cabin.castShadow = true; }
        this.scene.add(group);
        this.cars.push({
          mesh: group, way,
          dist: Math.random() * way.total,
          speed: 5 + Math.random() * 7,
          dir: Math.random() < 0.5 ? 1 : -1
        });
      }

      // Fußgänger: einfache Figuren, die zwischen Zufallszielen gehen
      for (let i = 0; i < 10; i++) {
        const person = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.2, 0.95, 8),
          new THREE.MeshLambertMaterial({ color: [0x8a5a44, 0x44708a, 0x6a8a44, 0x777, 0x9a6a8a][i % 5] })
        );
        body.position.y = 0.75;
        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.15, 10, 8),
          new THREE.MeshLambertMaterial({ color: 0xe0b894 })
        );
        head.position.y = 1.42;
        person.add(body, head);
        if (this.shadows) { body.castShadow = true; head.castShadow = true; }
        const x = (Math.random() - 0.5) * 220, z = (Math.random() - 0.5) * 220;
        this.scene.add(person);
        this.walkers.push({ mesh: person, x, z, tx: x, tz: z, phase: Math.random() * 7 });
      }
    }

    _pointOnWay(way, dist) {
      const d = THREE.MathUtils.clamp(dist, 0, way.total);
      let i = 1;
      while (i < way.cum.length - 1 && way.cum[i] < d) i++;
      const t = (d - way.cum[i - 1]) / Math.max(way.cum[i] - way.cum[i - 1], 0.001);
      const a = way.pts[i - 1], b = way.pts[i];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }

    _updateTraffic(dt) {
      for (const car of this.cars) {
        car.dist += car.speed * car.dir * dt;
        if (car.dist <= 0 || car.dist >= car.way.total) car.dir *= -1;
        const [x, z] = this._pointOnWay(car.way, car.dist);
        const [x2, z2] = this._pointOnWay(car.way, car.dist + car.dir * 3);
        const y = this.heightAt(x, z) + 0.12;
        car.mesh.position.set(x, y, z);
        if (x2 !== x || z2 !== z) car.mesh.lookAt(x2, y, z2);
      }
      const tNow = Date.now() / 1000;
      for (const p of this.walkers) {
        const dx = p.tx - p.x, dz = p.tz - p.z;
        const d = Math.hypot(dx, dz);
        if (d < 1.5) {
          p.tx = THREE.MathUtils.clamp(p.x + (Math.random() - 0.5) * 120, -300, 300);
          p.tz = THREE.MathUtils.clamp(p.z + (Math.random() - 0.5) * 120, -300, 300);
        } else {
          p.x += dx / d * 1.25 * dt;
          p.z += dz / d * 1.25 * dt;
        }
        const y = this.heightAt(p.x, p.z);
        p.mesh.position.set(p.x, y + Math.abs(Math.sin(tNow * 5 + p.phase)) * 0.04, p.z);
        if (d > 1.5) p.mesh.rotation.y = Math.atan2(dx, dz);
      }
    }

    _buildTerrain() {
      const size = 900, segs = 180;
      this.terrainSize = size;
      const geo = new THREE.PlaneGeometry(size, size, segs, segs);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      const colors = new Float32Array(pos.count * 3);
      const s = this.season;
      const grass = new THREE.Color(s.grass), rock = new THREE.Color(0x8a7f6d),
            snow = new THREE.Color(0xe8ecef), dry = new THREE.Color(0x9a8f5e);
      const range = Math.max(this.maxH - this.minH, 1);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i);
        const y = this.heightAt(x, z);
        pos.setY(i, y);
        let c;
        if (this.real) {
          // reale Höhen: Schneegrenze absolut (je Jahreszeit), übrige Bänder relativ zum Relief
          c = y > s.snowAbs ? snow
            : y > this.minH + 0.65 * range + 40 ? rock
            : y > this.minH + 0.12 * range ? grass : dry;
        } else {
          c = y > s.snowline ? snow : y > s.snowline * 0.55 ? rock : y > 2 ? grass : dry;
        }
        colors.set([c.r, c.g, c.b], i * 3);
      }
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      const terrain = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
      terrain.receiveShadow = this.shadows;
      this.scene.add(terrain);
    }

    // Klimazone aus Breitengrad und (falls bekannt) Live-Temperatur ableiten
    _climate() {
      const absLat = Math.abs(this.lat || 37);
      const hot = this.tempC != null && this.tempC >= 33;
      if (absLat < 23.5 && !hot) return { name: "tropisch", count: 400, conifer: 0.05, crown: 0x2e7d32, ground: null };
      if ((absLat < 36 && hot) || (absLat >= 15 && absLat < 34 && this.tempC == null && this.season === SEASONS.summer && false))
        return { name: "arid", count: 55, conifer: 0.1, crown: 0x7d8a4a, ground: null };
      if (absLat < 46) return { name: "gemäßigt", count: 300, conifer: null, crown: null, ground: null };
      if (absLat < 60) return { name: "boreal", count: 360, conifer: 0.85, crown: 0x2c5a2e, ground: null };
      return { name: "tundra", count: 35, conifer: 0.95, crown: 0x3a4f3c, ground: null };
    }

    // Zwei Baumtypen (Nadel- und Laubbaum) mit Farbvariation je Instanz,
    // Dichte und Artenmix abhängig von der Klimazone
    _buildTrees() {
      const size = this.terrainSize;
      const climate = this._climate();
      this.climateName = climate.name;
      const count = climate.count;
      const trunkGeo = new THREE.CylinderGeometry(0.12, 0.18, 1.6, 5);
      const coneGeo = new THREE.ConeGeometry(1.1, 2.9, 7);
      const ballGeo = new THREE.SphereGeometry(1.35, 8, 6);
      ballGeo.scale(1, 0.85, 1);
      const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2f });
      const crownMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
      const cones = new THREE.InstancedMesh(coneGeo, crownMat.clone(), count);
      const balls = new THREE.InstancedMesh(ballGeo, crownMat.clone(), count);
      const m = new THREE.Matrix4();
      const base = new THREE.Color(climate.crown != null ? climate.crown : this.season.crown);
      const tint = new THREE.Color();
      let n = 0, nc = 0, nb = 0;
      const treeMin = this.real ? this.minH + 1 : 2;
      const treeMax = this.real
        ? Math.min(this.season.snowAbs - 250, this.minH + 0.7 * (this.maxH - this.minH))
        : this.season.snowline * 0.6;
      for (let i = 0; i < 1400 && n < count; i++) {
        const x = (Math.sin(i * 12.7) * 0.5 + 0.5) * size - size / 2;
        const z = (Math.sin(i * 31.3 + 4) * 0.5 + 0.5) * size - size / 2;
        // Stadt- bzw. Gebäudefläche freihalten
        if ((this.profile === "city" || this.realBuildings) && Math.hypot(x, z) < (this.realBuildings ? 430 : 170)) continue;
        const y = this.heightAt(x, z);
        if (y < treeMin || y > treeMax) continue;
        const s = 0.8 + (Math.sin(i * 7.1) * 0.5 + 0.5);
        const seed = (Math.sin(i * 3.7) * 0.5 + 0.5);
        m.makeScale(s, s, s).setPosition(x, y + 0.8 * s, z);
        trunks.setMatrixAt(n, m);
        tint.copy(base).offsetHSL((seed - 0.5) * 0.05, 0, (seed - 0.5) * 0.14);
        // Artenmix: klimazonenfest oder höhenabhängig (Nadelbäume eher oben)
        const conifer = climate.conifer != null
          ? seed < climate.conifer
          : seed < 0.35 + 0.5 * ((y - treeMin) / Math.max(treeMax - treeMin, 1));
        if (conifer) {
          m.makeScale(s, s, s).setPosition(x, y + 2.5 * s, z);
          cones.setMatrixAt(nc, m);
          cones.setColorAt(nc, tint);
          nc++;
        } else {
          m.makeScale(s, s, s).setPosition(x, y + 2.3 * s, z);
          balls.setMatrixAt(nb, m);
          balls.setColorAt(nb, tint);
          nb++;
        }
        n++;
      }
      trunks.count = n;
      cones.count = nc;
      balls.count = nb;
      if (cones.instanceColor) cones.instanceColor.needsUpdate = true;
      if (balls.instanceColor) balls.instanceColor.needsUpdate = true;
      trunks.castShadow = cones.castShadow = balls.castShadow = this.shadows;
      this.crownMeshes = [cones, balls]; // für Windbewegung
      this.scene.add(trunks, cones, balls);
    }

    // Weidende Herde (Schafe/Ziegen) in ländlichen Gebieten gemäßigter und arider Zonen
    _buildAnimals() {
      this.animals = [];
      if (this.profile === "city" || this.realBuildings) return;
      if (this.climateName !== "gemäßigt" && this.climateName !== "arid") return;
      const cx = (Math.random() - 0.5) * 200, cz = (Math.random() - 0.5) * 200;
      const bodyMat = new THREE.MeshLambertMaterial({ color: 0xe6e0d2 });
      const goatMat = new THREE.MeshLambertMaterial({ color: 0x5c4a38 });
      const headMat = new THREE.MeshLambertMaterial({ color: 0x3c3630 });
      for (let i = 0; i < 8; i++) {
        const goat = i % 3 === 2;
        const animal = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), goat ? goatMat : bodyMat);
        body.scale.set(1.25, 0.85, 0.8);
        body.position.y = 0.62;
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.36), headMat);
        head.position.set(0, 0.78, 0.5);
        const legGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.5, 5);
        for (const [lx, lz] of [[-0.2, 0.25], [0.2, 0.25], [-0.2, -0.25], [0.2, -0.25]]) {
          const leg = new THREE.Mesh(legGeo, headMat);
          leg.position.set(lx, 0.25, lz);
          animal.add(leg);
        }
        animal.add(body, head);
        if (this.shadows) body.castShadow = true;
        const x = cx + (Math.random() - 0.5) * 40, z = cz + (Math.random() - 0.5) * 40;
        this.scene.add(animal);
        this.animals.push({ mesh: animal, x, z, tx: x, tz: z, pause: Math.random() * 6 });
      }
    }

    _updateAnimals(dt) {
      for (const a of this.animals || []) {
        if (a.pause > 0) {
          a.pause -= dt; // grasen
        } else {
          const dx = a.tx - a.x, dz = a.tz - a.z;
          const d = Math.hypot(dx, dz);
          if (d < 0.8) {
            a.tx = a.x + (Math.random() - 0.5) * 30;
            a.tz = a.z + (Math.random() - 0.5) * 30;
            a.pause = 2 + Math.random() * 7;
          } else {
            a.x += dx / d * 0.5 * dt;
            a.z += dz / d * 0.5 * dt;
            a.mesh.rotation.y = Math.atan2(dx, dz);
          }
        }
        a.mesh.position.set(a.x, this.heightAt(a.x, a.z), a.z);
      }
    }

    // Prozedural erzeugte Stadt: Häuserblocks entlang eines Straßenrasters
    _buildCity() {
      const base = this.heightAt(0, 0);
      const grid = 42, cityR = 150;

      // Straßen: dunkle Streifen entlang des Rasters
      const roadMat = new THREE.MeshLambertMaterial({ color: 0x3a3d42 });
      for (let k = -3; k <= 3; k++) {
        const road1 = new THREE.Mesh(new THREE.PlaneGeometry(cityR * 2, 7), roadMat);
        road1.rotation.x = -Math.PI / 2;
        road1.position.set(0, base + 0.06, k * grid);
        const road2 = new THREE.Mesh(new THREE.PlaneGeometry(7, cityR * 2), roadMat);
        road2.rotation.x = -Math.PI / 2;
        road2.position.set(k * grid, base + 0.06, 0);
        this.scene.add(road1, road2);
      }

      // Gebäude: Instanzen mit variierender Höhe/Farbe, höher zum Zentrum
      const maxB = 240;
      const geo = new THREE.BoxGeometry(1, 1, 1);
      const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      const buildings = new THREE.InstancedMesh(geo, mat, maxB);
      const m = new THREE.Matrix4();
      const palette = [0xbfb5a4, 0xa89f8d, 0xcac2b2, 0x9d9484, 0xb3a284, 0x8f8ea0];
      let n = 0;
      for (let gx = -3; gx <= 3 && n < maxB; gx++) {
        for (let gz = -3; gz <= 3 && n < maxB; gz++) {
          // 2x2 Häuser je Block, Straßen freilassen
          for (let bx = 0; bx < 2 && n < maxB; bx++) {
            for (let bz = 0; bz < 2 && n < maxB; bz++) {
              const seed = Math.abs(Math.sin(gx * 12.3 + gz * 45.1 + bx * 7.7 + bz * 3.1) * 43758.5) % 1;
              if (seed < 0.18) continue; // Lücken (Plätze, Gärten)
              const x = gx * grid + (bx - 0.5) * 17 + (seed - 0.5) * 4;
              const z = gz * grid + (bz - 0.5) * 17 + (seed - 0.5) * 4;
              const r = Math.hypot(x, z);
              if (r > cityR - 12) continue;
              const hgt = 5 + seed * 9 + Math.max(0, (1 - r / cityR)) * 22 * ((seed * 7) % 1);
              const wid = 7 + seed * 5, dep = 7 + ((seed * 13) % 1) * 5;
              m.makeScale(wid, hgt, dep).setPosition(x, base + hgt / 2, z);
              buildings.setMatrixAt(n, m);
              buildings.setColorAt(n, new THREE.Color(palette[Math.floor(seed * palette.length)]));
              n++;
            }
          }
        }
      }
      buildings.count = n;
      if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true;
      buildings.castShadow = this.shadows;
      buildings.receiveShadow = this.shadows;
      this.scene.add(buildings);
      // einfache Kollisionsdaten: Spieler soll nicht durch Häuser laufen -> als Liste speichern
      this.buildings = [];
      const v = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
      for (let i = 0; i < n; i++) {
        buildings.getMatrixAt(i, m);
        m.decompose(v, q, s);
        this.buildings.push({ x: v.x, z: v.z, hw: s.x / 2 + 0.4, hd: s.z / 2 + 0.4 });
      }
    }

    // Kollision mit Gebäuden: Position ggf. zurücksetzen
    _collide(x, z) {
      if (!this.buildings) return false;
      for (const b of this.buildings) {
        if (Math.abs(x - b.x) < b.hw && Math.abs(z - b.z) < b.hd) return true;
      }
      return false;
    }

    // Reale Gebäude aus OSM-Grundrissen extrudieren
    _buildRealBuildings() {
      const palette = [0xbfb5a4, 0xa89f8d, 0xcac2b2, 0x9d9484, 0xb3a284];
      // nachts leuchten Gebäude schwach warm (Fensterlicht)
      const emissive = this.dayness < 0.3 ? 0x342a12 : 0x000000;
      const mats = palette.map(c => new THREE.MeshLambertMaterial({ color: c, emissive }));
      this.buildings = [];
      let idx = 0;
      for (const b of this.realBuildings) {
        // Windung normalisieren (CCW), sonst zeigen die Wand-Normalen nach innen
        let area = 0;
        for (let i = 0; i < b.outline.length - 1; i++) {
          const [x1, z1] = b.outline[i], [x2, z2] = b.outline[i + 1];
          area += x1 * -z2 - x2 * -z1;
        }
        const outline = area < 0 ? [...b.outline].reverse() : b.outline;
        const shape = new THREE.Shape();
        outline.forEach(([x, z], i) => {
          i === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z);
        });
        let geo;
        try {
          geo = new THREE.ExtrudeGeometry(shape, { depth: b.height, bevelEnabled: false });
        } catch (e) { continue; }
        geo.rotateX(-Math.PI / 2);
        // Grundhöhe: niedrigster Geländepunkt unter dem Grundriss
        let base = Infinity, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
        for (const [x, z] of b.outline) {
          base = Math.min(base, this.heightAt(x, z));
          minX = Math.min(minX, x); maxX = Math.max(maxX, x);
          minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
        }
        const mesh = new THREE.Mesh(geo, mats[idx++ % mats.length]);
        mesh.position.y = base;
        mesh.castShadow = this.shadows;
        mesh.receiveShadow = this.shadows;
        this.scene.add(mesh);
        this.buildings.push({
          x: (minX + maxX) / 2, z: (minZ + maxZ) / 2,
          hw: (maxX - minX) / 2 + 0.3, hd: (maxZ - minZ) / 2 + 0.3
        });
      }
    }

    // Wasserfläche in Geländesenken mit einfachen Wellen; darunter Unterwassermodus
    _buildWater() {
      // Prozedural: Seen in Senken. Reale Höhen: Meer bei 0 m, sonst kein Wasser
      // (Binnengewässer sind in den Höhendaten nicht als Flächen erkennbar).
      if (this.real) {
        if (this.minH < 1) {
          this.waterLevel = 0.25;                    // Meer
        } else if (this.bigWaterLevel != null) {
          this.waterLevel = this.bigWaterLevel;      // Großsee (per is_in erkannt, Spiegel aus DEM)
        } else {
          this.waterLevel = -1e9;
          this.water = null;
          this.underwater = false;
          return;
        }
      } else {
        this.waterLevel = -1.6;
      }
      const geo = new THREE.PlaneGeometry(this.terrainSize, this.terrainSize, 48, 48);
      geo.rotateX(-Math.PI / 2);
      // Phong mit Glanzlicht: die Sonne spiegelt sich auf der Wasseroberfläche
      this.water = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({
        color: 0x27688f, transparent: true, opacity: 0.8, depthWrite: false,
        shininess: 140, specular: 0xa8c8dd
      }));
      this.water.position.y = this.waterLevel;
      this.scene.add(this.water);
      this.underwater = false;
    }

    _updateWater(dt) {
      if (this.water) {
        // sanfte Wellen über Vertex-Versatz
        const tNow = (this._waveT = (this._waveT || 0) + dt);
        const attr = this.water.geometry.attributes.position;
        for (let i = 0; i < attr.count; i++) {
          const x = attr.getX(i), z = attr.getZ(i);
          attr.setY(i, Math.sin(x * 0.05 + tNow * 1.4) * 0.18 + Math.cos(z * 0.06 + tNow * 1.1) * 0.15);
        }
        attr.needsUpdate = true;
      } else if (!this.osmWater || !this.osmWater.length) {
        return;
      }

      // Unterwassermodus: dichter türkiser Nebel, gedämpftes Licht
      const levelHere = this._waterLevelAt(this.posX, this.posZ);
      const under = this.eyeY < levelHere + 0.15;
      if (under !== this.underwater) {
        this.underwater = under;
        if (under) {
          this._surfaceFog = { near: this.scene.fog.near, far: this.scene.fog.far, bg: this.scene.background.clone() };
          const deep = new THREE.Color(0x0d4257);
          this.scene.fog.color = deep;
          this.scene.fog.near = 1;
          this.scene.fog.far = 26;
          this.scene.background = deep;
          this.sun.intensity *= 0.35;
        } else if (this._surfaceFog) {
          this.scene.fog.color = this.skyColor.clone();
          this.scene.fog.near = this._surfaceFog.near;
          this.scene.fog.far = this._surfaceFog.far;
          this.scene.background = this._surfaceFog.bg;
          this.setWeather(this.weather); // Licht wiederherstellen
        }
      }
    }

    // einfacher Vogelschwarm (tagsüber bei klarem Wetter/Nebel)
    _buildBirds() {
      this.birds = null;
      if (this.dayness < 0.15 || this.weather === "rain" || this.weather === "storm" || this.weather === "snow") return;
      const count = 9;
      const geo = new THREE.ConeGeometry(0.28, 1.1, 4);
      geo.rotateX(Math.PI / 2);
      this.birds = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0x2b2f38 }), count);
      this.birdData = [];
      for (let i = 0; i < count; i++) {
        this.birdData.push({
          r: 35 + Math.random() * 90,
          h: 26 + Math.random() * 34,
          speed: 0.25 + Math.random() * 0.3,
          phase: Math.random() * Math.PI * 2,
          cx: (Math.random() - 0.5) * 200,
          cz: (Math.random() - 0.5) * 200
        });
      }
      this.scene.add(this.birds);
    }

    _updateBirds(dt) {
      if (!this.birds) return;
      const tNow = Date.now() / 1000;
      const m = new THREE.Matrix4();
      const pos = new THREE.Vector3(), next = new THREE.Vector3();
      this.birdData.forEach((b, i) => {
        const a = tNow * b.speed + b.phase;
        pos.set(b.cx + Math.cos(a) * b.r, b.h + Math.sin(a * 2.3) * 2.5, b.cz + Math.sin(a) * b.r);
        next.set(b.cx + Math.cos(a + 0.08) * b.r, b.h, b.cz + Math.sin(a + 0.08) * b.r);
        m.lookAt(pos, next, new THREE.Vector3(0, 1, 0));
        m.setPosition(pos);
        this.birds.setMatrixAt(i, m);
      });
      this.birds.instanceMatrix.needsUpdate = true;
    }

    _buildParticles(kind) {
      this.particles = null;
      if (!kind) return;
      const count = kind === "rain" ? 1600 : 1100;
      const box = { x: 90, y: 45, z: 90 };
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * box.x;
        pos[i * 3 + 1] = Math.random() * box.y;
        pos[i * 3 + 2] = (Math.random() - 0.5) * box.z;
      }
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      if (!this._particleTex) {
        const c = document.createElement("canvas");
        c.width = c.height = 32;
        const cx = c.getContext("2d");
        const g = cx.createRadialGradient(16, 16, 0, 16, 16, 15);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        cx.fillStyle = g;
        cx.fillRect(0, 0, 32, 32);
        this._particleTex = new THREE.CanvasTexture(c);
      }
      const mat = new THREE.PointsMaterial({
        color: kind === "rain" ? 0x9db8d8 : 0xffffff,
        size: kind === "rain" ? 0.08 : 0.16,
        transparent: true, opacity: kind === "rain" ? 0.55 : 0.9, depthWrite: false,
        map: this._particleTex
      });
      this.particles = new THREE.Points(geo, mat);
      this.particles.userData = { kind, box, drift: Math.random() * 10 };
      this.scene.add(this.particles);
    }

    _buildAvatar() {
      // einfacher Avatar für die Third-Person-Ansicht
      this.avatar = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.28, 1.1, 10),
        new THREE.MeshLambertMaterial({ color: 0x4fc3f7 })
      );
      body.position.y = 0.55;
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 14, 10),
        new THREE.MeshLambertMaterial({ color: 0xe8c39e })
      );
      head.position.y = 1.32;
      this.avatar.add(body, head);
      if (this.shadows) { body.castShadow = true; head.castShadow = true; }
      this.avatar.visible = false;
      this.scene.add(this.avatar);

      // einfaches Fahrzeug für den Fahrzeugmodus (sichtbar in Third-Person)
      this.car = new THREE.Group();
      const carBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.65, 3.6),
        new THREE.MeshLambertMaterial({ color: 0xc0392b })
      );
      carBody.position.y = 0.65;
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.55, 1.8),
        new THREE.MeshLambertMaterial({ color: 0xd8dee6 })
      );
      cabin.position.set(0, 1.2, -0.2);
      this.car.add(carBody, cabin);
      if (this.shadows) { carBody.castShadow = true; cabin.castShadow = true; }
      this.wheels = [];
      const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.3, 12);
      wheelGeo.rotateZ(Math.PI / 2);
      const wheelMat = new THREE.MeshLambertMaterial({ color: 0x1c1e22 });
      for (const [wx, wz] of [[-0.85, 1.2], [0.85, 1.2], [-0.85, -1.2], [0.85, -1.2]]) {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.position.set(wx, 0.36, wz);
        this.car.add(wheel);
        this.wheels.push(wheel);
      }
      this.car.visible = false;
      this.scene.add(this.car);

      // einfaches Boot für den Bootsmodus auf Seen
      this.boat = new THREE.Group();
      const hull = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 0.55, 3.6, 7, 1),
        new THREE.MeshLambertMaterial({ color: 0x8a5a2b })
      );
      hull.rotation.x = Math.PI / 2;
      hull.scale.y = 1; hull.scale.x = 0.55;
      hull.position.y = 0.35;
      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.12, 0.5),
        new THREE.MeshLambertMaterial({ color: 0xc9a05e })
      );
      bench.position.y = 0.6;
      this.boat.add(hull, bench);
      this.boat.visible = false;
      this.scene.add(this.boat);

      // kleines Flugzeug für den Flugmodus (sichtbar in Third-Person)
      this.plane = new THREE.Group();
      const fuselage = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.32, 5.2, 10),
        new THREE.MeshLambertMaterial({ color: 0xe8e4da })
      );
      fuselage.rotation.x = Math.PI / 2;
      fuselage.position.y = 0.6;
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(7.4, 0.12, 1.25),
        new THREE.MeshLambertMaterial({ color: 0xc23b3b })
      );
      wing.position.set(0, 0.85, 0.3);
      const tail = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.1, 0.9),
        new THREE.MeshLambertMaterial({ color: 0xc23b3b })
      );
      tail.position.set(0, 1.15, -2.4);
      this.propeller = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.16, 0.08),
        new THREE.MeshLambertMaterial({ color: 0x2b2e33 })
      );
      this.propeller.position.set(0, 0.6, 2.7);
      this.plane.add(fuselage, wing, tail, this.propeller);
      if (this.shadows) { fuselage.castShadow = true; wing.castShadow = true; }
      this.plane.visible = false;
      this.scene.add(this.plane);
    }

    // Wasserstand an einer Position: globale Fläche (Meer/prozeduraler See) oder OSM-Gewässer
    _waterLevelAt(x, z) {
      let level = this.water ? this.waterLevel : -1e9;
      if (this.osmWater) {
        for (const area of this.osmWater) {
          if (x < area.bbox[0] || x > area.bbox[2] || z < area.bbox[1] || z > area.bbox[3]) continue;
          // Punkt-in-Polygon (Ray-Casting)
          let inside = false;
          const pts = area.outline;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [xi, zi] = pts[i], [xj, zj] = pts[j];
            if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
          }
          if (inside) level = Math.max(level, area.level);
        }
      }
      return level;
    }

    isOverWater(x, z) {
      if (!this.active || !this.heightAt) return false;
      const px = x != null ? x : this.posX, pz = z != null ? z : this.posZ;
      return this.heightAt(px, pz) < this._waterLevelAt(px, pz) - 0.4;
    }

    // Echte Gewässer aus OSM: Seeflächen und Fluss-Bänder
    _buildRealWater(waterAreas, waterways) {
      this.osmWater = [];
      if ((!waterAreas || !waterAreas.length) && (!waterways || !waterways.length)) return;
      const waterMat = new THREE.MeshPhongMaterial({
        color: 0x27688f, transparent: true, opacity: 0.82, depthWrite: false,
        shininess: 140, specular: 0xa8c8dd
      });

      for (const areaData of waterAreas || []) {
        // Windung normalisieren, damit die Fläche nach oben zeigt
        let area = 0;
        const raw = areaData.outline;
        for (let i = 0; i < raw.length - 1; i++) {
          area += raw[i][0] * -raw[i + 1][1] - raw[i + 1][0] * -raw[i][1];
        }
        const outline = area < 0 ? [...raw].reverse() : raw;
        // Wasserspiegel: niedrigster Geländepunkt unter dem Ufer
        let level = Infinity;
        let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
        for (const [x, z] of outline) {
          level = Math.min(level, this.heightAt(x, z));
          minX = Math.min(minX, x); maxX = Math.max(maxX, x);
          minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
        }
        level += 0.45;
        const shape = new THREE.Shape();
        outline.forEach(([x, z], i) => (i === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z)));
        let geo;
        try { geo = new THREE.ShapeGeometry(shape); } catch (e) { continue; }
        geo.rotateX(-Math.PI / 2);
        const mesh = new THREE.Mesh(geo, waterMat);
        mesh.position.y = level;
        this.scene.add(mesh);
        this.osmWater.push({ outline, level, bbox: [minX, minZ, maxX, maxZ] });
      }

      // Flüsse/Kanäle/Bäche als dem Gelände folgende Bänder
      const positions = [], indices = [];
      let vi = 0;
      for (const way of waterways || []) {
        const pts = way.pts;
        if (pts.length < 2) continue;
        const half = Math.min(way.width, 60) / 2;
        for (let i = 0; i < pts.length; i++) {
          const prev = pts[Math.max(0, i - 1)], next = pts[Math.min(pts.length - 1, i + 1)];
          let dx = next[0] - prev[0], dz = next[1] - prev[1];
          const len = Math.hypot(dx, dz) || 1;
          const nx = -dz / len, nz = dx / len;
          const y = this.heightAt(pts[i][0], pts[i][1]) + 0.18;
          positions.push(pts[i][0] + nx * half, y, pts[i][1] + nz * half);
          positions.push(pts[i][0] - nx * half, y, pts[i][1] - nz * half);
          if (i > 0) {
            const a = vi - 2, b = vi - 1, c = vi, d = vi + 1;
            indices.push(a, b, c, b, d, c);
          }
          vi += 2;
        }
      }
      this.osmWaterwayCount = (waterways || []).length;
      if (positions.length) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        this.scene.add(new THREE.Mesh(geo, waterMat));
      }
    }

    // Nachts: Straßenlaternen entlang der Straßen, warm erleuchtete Gebäude
    _buildNightLights() {
      if (this.dayness > 0.3) return;
      if (!this._lampTex) {
        const c = document.createElement("canvas");
        c.width = c.height = 64;
        const ctx = c.getContext("2d");
        const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
        g.addColorStop(0, "rgba(255,220,150,0.95)");
        g.addColorStop(0.4, "rgba(255,190,90,0.4)");
        g.addColorStop(1, "rgba(255,170,60,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
        this._lampTex = new THREE.CanvasTexture(c);
      }
      const lampMat = new THREE.SpriteMaterial({
        map: this._lampTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
      });
      const poleGeo = new THREE.CylinderGeometry(0.06, 0.08, 4.2, 5);
      const poleMat = new THREE.MeshLambertMaterial({ color: 0x2a2d33 });
      let lamps = 0;
      for (const way of this.streets || []) {
        if (lamps >= 60) break;
        let travelled = 0;
        for (let i = 1; i < way.pts.length && lamps < 60; i++) {
          const [x1, z1] = way.pts[i - 1], [x2, z2] = way.pts[i];
          travelled += Math.hypot(x2 - x1, z2 - z1);
          if (travelled < 45) continue;
          travelled = 0;
          const y = this.heightAt(x2, z2);
          const pole = new THREE.Mesh(poleGeo, poleMat);
          pole.position.set(x2, y + 2.1, z2);
          const glow = new THREE.Sprite(lampMat);
          glow.scale.set(6, 6, 1);
          glow.position.set(x2, y + 4.4, z2);
          this.scene.add(pole, glow);
          lamps++;
        }
      }
    }

    // Treibende Wolken-Billboards
    _buildClouds() {
      this.cloudSprites = [];
      if (this.weather === "fog" || this.weather === "storm") return;
      if (!this._cloudTex) {
        const c = document.createElement("canvas");
        c.width = 256; c.height = 128;
        const ctx = c.getContext("2d");
        for (let i = 0; i < 9; i++) {
          const cx = 40 + Math.random() * 176, cy = 45 + Math.random() * 40, r = 22 + Math.random() * 26;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          g.addColorStop(0, "rgba(255,255,255,0.55)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 256, 128);
        }
        this._cloudTex = new THREE.CanvasTexture(c);
      }
      const gray = this.weather === "rain" || this.weather === "snow" ? 0x9aa2ab : 0xffffff;
      for (let i = 0; i < 9; i++) {
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
          map: this._cloudTex, transparent: true, depthWrite: false,
          color: gray, opacity: 0.5 + this.dayness * 0.4, fog: false
        }));
        const scale = 120 + Math.random() * 160;
        sprite.scale.set(scale, scale * 0.45, 1);
        sprite.position.set((Math.random() - 0.5) * 1100, 150 + Math.random() * 130, (Math.random() - 0.5) * 1100);
        sprite.userData.speed = 2 + Math.random() * 3;
        this.scene.add(sprite);
        this.cloudSprites.push(sprite);
      }
    }

    _updateClouds(dt) {
      for (const cloud of this.cloudSprites || []) {
        cloud.position.x += cloud.userData.speed * dt;
        if (cloud.position.x > 620) cloud.position.x = -620;
      }
    }

    setDriving(on) {
      this.driving = on;
      if (on) { this.flying = false; this.boating = false; }
      this._syncVehicleVisibility();
    }

    // Bootsmodus nur auf ausreichend tiefem Wasser möglich
    setBoating(on) {
      if (on && !this.isOverWater()) return false;
      this.boating = on;
      if (on) { this.flying = false; this.driving = false; }
      this._syncVehicleVisibility();
      return true;
    }

    _syncVehicleVisibility() {
      this.car.visible = this.thirdPerson && this.driving;
      this.boat.visible = this.thirdPerson && !!this.boating;
      this.plane.visible = this.thirdPerson && this.flying;
      this.avatar.visible = this.thirdPerson && !this.driving && !this.boating && !this.flying;
    }

    setWeather(weather) {
      if (!this.active) return;
      this.weather = weather;
      const w = WEATHER[weather] || WEATHER.clear;
      const bright = this.dayness * (1 - w.darken);
      this.skyColor = new THREE.Color().lerpColors(new THREE.Color(0x0a1230), new THREE.Color(0x87b8e8), bright);
      if (weather === "fog") this.skyColor.lerp(new THREE.Color(0xb9c4cc), this.dayness * 0.7);
      this.scene.background = this.skyColor.clone();
      this.scene.fog.color = this.skyColor.clone();
      this.scene.fog.near = w.fogNear;
      this.scene.fog.far = w.fogFar;
      this.sun.intensity = 0.25 + bright * 1.1;
      this.hemi.intensity = 0.45 + bright * 0.6;
      if (this.dome) {
        this.domeTex = this._makeDomeTexture();
        this.dome.material.map = this.domeTex;
        this.dome.material.needsUpdate = true;
      }
      if (this.particles) { this.scene.remove(this.particles); this.particles = null; }
      this._buildParticles(w.particles);
    }

    setFlying(on) {
      this.flying = on;
      if (on) { this.velY = 0; this.driving = false; this.boating = false; }
      this._syncVehicleVisibility();
    }

    setThirdPerson(on) {
      this.thirdPerson = on;
      this._syncVehicleVisibility();
      if (this.onViewChange) this.onViewChange(on);
    }

    // Blitz im Gewitter (auch von der Audio-Engine ausgelöst)
    flash() { this.flashT = 0.12; }

    getHeading() {
      const deg = ((-this.yaw * 180 / Math.PI) % 360 + 360) % 360;
      const dirs = ["N", "NO", "O", "SO", "S", "SW", "W", "NW"];
      return { deg, label: dirs[Math.round(deg / 45) % 8] };
    }

    getAltitude() { return Math.max(0, this.eyeY - this.heightAt(this.posX, this.posZ)); }

    exit() {
      this.active = false;
      if (document.pointerLockElement) document.exitPointerLock();
      window.removeEventListener("keydown", this._onKeyDown);
      window.removeEventListener("keyup", this._onKeyUp);
      window.removeEventListener("mousemove", this._onMouseMove);
      this.renderer.domElement.removeEventListener("click", this._onClick);
      this.scene = null;
    }

    _resize() {
      if (!this.camera) return;
      const c = this.renderer.domElement;
      this.camera.aspect = c.clientWidth / c.clientHeight;
      this.camera.updateProjectionMatrix();
    }

    _updateParticles(dt) {
      if (!this.particles) return;
      const { kind, box } = this.particles.userData;
      const attr = this.particles.geometry.attributes.position;
      const fall = kind === "rain" ? 42 : 4.5;
      const driftX = kind === "snow" ? Math.sin(Date.now() / 1400) * 1.2 : (this.weather === "storm" ? 9 : 1.5);
      for (let i = 0; i < attr.count; i++) {
        let y = attr.getY(i) - fall * dt;
        let x = attr.getX(i) + driftX * dt;
        if (y < 0) { y += box.y; x = (Math.random() - 0.5) * box.x; }
        if (x > box.x / 2) x -= box.x;
        attr.setY(i, y);
        attr.setX(i, x);
      }
      attr.needsUpdate = true;
      this.particles.position.set(this.posX, this.eyeY - 8, this.posZ);
    }

    frame(dt) {
      if (!this.active) return;
      const run = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
      const speed = this.flying ? (run ? 90 : 32) : this.driving ? (run ? 40 : 16)
                  : this.boating ? (run ? 22 : 9) : (run ? 14 : 5.5);
      let fwd = 0, strafe = 0;
      if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) fwd += 1;
      if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) fwd -= 1;
      if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) strafe -= 1;
      if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) strafe += 1;

      const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
      const newX = this.posX + (-sin * fwd + cos * strafe) * speed * dt;
      const newZ = this.posZ + (-cos * fwd - sin * strafe) * speed * dt;
      // Kollision: Gebäude am Boden, Ufer im Bootsmodus
      const blocked = (x, z) => this.boating ? !this.isOverWater(x, z) : this._collide(x, z);
      if (this.flying || !blocked(newX, newZ)) {
        this.posX = newX;
        this.posZ = newZ;
      } else if (!blocked(newX, this.posZ)) {
        this.posX = newX; // an Wand bzw. Ufer entlanggleiten
      } else if (!blocked(this.posX, newZ)) {
        this.posZ = newZ;
      }
      const limit = 430;
      this.posX = THREE.MathUtils.clamp(this.posX, -limit, limit);
      this.posZ = THREE.MathUtils.clamp(this.posZ, -limit, limit);
      const moved = Math.hypot(this.posX - (this._lastX || 0), this.posZ - (this._lastZ || 0));
      this._lastX = this.posX; this._lastZ = this.posZ;

      const eyeHeight = this.driving ? 1.45 : this.boating ? 1.35 : 1.7;
      const ground = this.heightAt(this.posX, this.posZ) + eyeHeight;
      if (this.flying) {
        // Flug-/Drohnenmodus: R/F steigen/sinken, keine Schwerkraft
        let dy = 0;
        if (this.keys.has("KeyR")) dy += 1;
        if (this.keys.has("KeyF")) dy -= 1;
        this.eyeY = Math.max(ground, this.eyeY + dy * speed * 0.6 * dt);
      } else if (this.boating) {
        // Boot schwimmt auf der Wasseroberfläche und schaukelt leicht
        const level = this._waterLevelAt(this.posX, this.posZ);
        this.eyeY = (level > -1e8 ? level : this.waterLevel) + eyeHeight + Math.sin(Date.now() / 700) * 0.08;
      } else if (this.driving) {
        this.eyeY = ground; // Fahrzeug bleibt am Boden
      } else {
        this.velY -= 22 * dt;
        if (this.keys.has("Space") && this.eyeY <= ground + 0.01) this.velY = 7.5;
        this.eyeY = Math.max(ground, this.eyeY + this.velY * dt);
        if (this.eyeY === ground) this.velY = 0;
      }

      // Zug bewegen; beim Mitfahren übernimmt er Position und Augenhöhe
      this._updateTrain(dt);
      if (this.ridingTrain) this.velY = 0;

      // Avatar/Fahrzeug folgen der Position (sichtbar in Third-Person)
      this.avatar.position.set(this.posX, this.eyeY - eyeHeight, this.posZ);
      this.avatar.rotation.y = this.yaw;
      this.car.position.copy(this.avatar.position);
      this.car.rotation.y = this.yaw + Math.PI;
      if (this.driving) {
        const wheelTurn = moved / 0.36;
        for (const wheel of this.wheels) wheel.rotation.x += wheelTurn;
      }
      this.boat.position.set(this.posX, this.eyeY - eyeHeight + Math.sin(Date.now() / 700) * 0.03, this.posZ);
      this.boat.rotation.y = this.yaw + Math.PI;
      this.boat.rotation.z = Math.sin(Date.now() / 900) * 0.04;

      // Flugzeug im Flugmodus: folgt der Position, neigt sich in Kurven, Propeller dreht
      if (this.flying) {
        const yawRate = (this.yaw - (this._lastYaw != null ? this._lastYaw : this.yaw)) / Math.max(dt, 0.001);
        this.plane.position.set(this.posX, this.eyeY - 1.2, this.posZ);
        this.plane.rotation.set(0, 0, 0);
        this.plane.rotateY(this.yaw + Math.PI);
        this.plane.rotateX(-this.pitch * 0.5);
        this.plane.rotateZ(THREE.MathUtils.clamp(yawRate * 0.5, -0.6, 0.6));
        this.propeller.rotation.z += dt * 40;
      }
      this._lastYaw = this.yaw;

      if (this.thirdPerson) {
        const back = this.flying ? 12 : this.driving ? 7.5 : 4.2;
        const up = this.flying ? 3.6 : this.driving ? 2.6 : 1.9;
        const cx = this.posX + Math.sin(this.yaw) * back;
        const cz = this.posZ + Math.cos(this.yaw) * back;
        const cy = Math.max(this.heightAt(cx, cz) + 0.6, this.eyeY + up - 1.7 + Math.sin(-this.pitch) * 3);
        this.camera.position.set(cx, cy, cz);
        this.camera.lookAt(this.posX, this.eyeY - 0.4, this.posZ);
      } else {
        this.camera.position.set(this.posX, this.eyeY, this.posZ);
        this.camera.rotation.set(0, 0, 0);
        this.camera.rotateY(this.yaw);
        this.camera.rotateX(this.pitch);
      }

      this._updateParticles(dt);
      this._updateWater(dt);
      this._updateBirds(dt);

      // Höhenprofil: alle 0,5 s die Geländehöhe protokollieren
      this._elevT += dt;
      if (this._elevT > 0.5) {
        this._elevT = 0;
        this.elevLog.push(this.heightAt(this.posX, this.posZ));
        if (this.elevLog.length > 160) this.elevLog.shift();
      }

      this._updateTraffic(dt);
      this._updateClouds(dt);
      this._updateAnimals(dt);

      // Sonne folgt dem Spieler (für die Schattenkamera) · Sonnenscheibe am Himmel
      this.sun.position.set(
        this.posX + this.sunVec.x * 220,
        this.eyeY + this.sunVec.y * 220,
        this.posZ + this.sunVec.z * 220
      );
      this.sun.target.position.set(this.posX, this.eyeY - 1.7, this.posZ);
      if (this.sunSprite) {
        this.sunSprite.visible = this.dayness > 0.03 && this.weather !== "storm" && this.weather !== "fog";
        this.sunSprite.position.set(
          this.camera.position.x + this.sunVec.x * 620,
          this.camera.position.y + this.sunVec.y * 620,
          this.camera.position.z + this.sunVec.z * 620
        );
      }
      if (this.dome) this.dome.position.set(this.posX, 0, this.posZ);

      // Wind: Baumkronen wiegen sich, stärker bei Sturm
      if (this.crownMeshes) {
        const sway = this.weather === "storm" ? 0.55 : (this.weather === "rain" || this.weather === "snow") ? 0.25 : 0.12;
        const sx = Math.sin(Date.now() / 1000 * 1.3) * sway;
        const sz = Math.cos(Date.now() / 1000 * 0.9) * sway * 0.6;
        for (const crownMesh of this.crownMeshes) {
          crownMesh.position.x = sx;
          crownMesh.position.z = sz;
        }
      }

      // Gewitterblitz: kurzes Aufhellen von Himmelskuppel und Nebel
      if (this.weather === "storm" && this.dome) {
        if (this.flashT > 0) {
          this.flashT -= dt;
          this.dome.material.color.setRGB(2.2, 2.2, 2.4);
        } else {
          this.dome.material.color.setRGB(1, 1, 1);
          if (Math.random() < dt / 7) this.flash();
        }
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  window.WalkMode = WalkMode;
  window.WALK_SEASONS = SEASONS;
})();
