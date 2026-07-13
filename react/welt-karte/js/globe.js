// 3D-Globus: Szene, Kamerasteuerung (Drehen/Zoomen/Trägheit), Tag/Nacht-Shader,
// Atmosphäre, Wolken, Sterne, Regions-Overlay, Städte-Marker und Orts-Picking.
(function () {
  "use strict";

  const R = 1; // Erdradius in Szeneneinheiten

  function latLonToVec3(lat, lon, r) {
    const phi = (90 - lat) * Math.PI / 180;
    const theta = (lon + 180) * Math.PI / 180;
    return new THREE.Vector3(
      -r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
  }

  function vec3ToLatLon(v) {
    const r = v.length();
    const lat = 90 - Math.acos(v.y / r) * 180 / Math.PI;
    const lon = ((Math.atan2(v.z, -v.x) * 180 / Math.PI) - 180 + 540) % 360 - 180;
    return { lat, lon };
  }

  const dayNightShader = {
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D dayTex;
      uniform sampler2D nightTex;
      uniform sampler2D landMask;
      uniform vec3 sunDir;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vec3 n = normalize(vNormalW);
        vec3 sun = normalize(sunDir);
        float k = smoothstep(-0.12, 0.25, dot(n, sun));
        vec3 day = texture2D(dayTex, vUv).rgb;
        vec3 night = texture2D(nightTex, vUv).rgb;
        // Nachtseite: Stadtlichter + schwaches "Mondlicht", damit Kontinente erkennbar bleiben
        vec3 nightSide = night * 1.5 + day * vec3(0.10, 0.12, 0.16);
        vec3 color = mix(nightSide, day * (0.55 + 0.55 * k), k);
        // Sonnenglanz auf den Ozeanen (Landflächen über Maske ausgenommen)
        float land = texture2D(landMask, vUv).r;
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float spec = pow(max(dot(reflect(-sun, n), viewDir), 0.0), 90.0);
        color += vec3(1.0, 0.93, 0.75) * spec * (1.0 - land) * k * 0.55;
        gl_FragColor = vec4(color, 1.0);
      }`
  };

  const atmosphereShader = {
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 vNormal;
      void main() {
        float intensity = pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.5);
        gl_FragColor = vec4(0.35, 0.6, 1.0, 1.0) * intensity;
      }`
  };

  class Globe {
    constructor(container) {
      this.container = container;
      // preserveDrawingBuffer für den Fotomodus (Canvas-Export)
      this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // automatische Qualitätsanpassung
      // Schatten für den Spaziermodus (dort per Qualitätsstufe aktiviert)
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(this.renderer.domElement);

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(45, 1, 0.001, 120);

      // Kamerazustand: geografische Position + Abstand zum Erdmittelpunkt
      this.view = { lat: 37.0, lon: 43.0, dist: 3.2 }; // Start: Blick auf die Region Kurdistan
      this.viewVel = { lat: 0, lon: 0 };
      this.minDist = R + 0.015;
      this.maxDist = 6.5;
      this.anim = null;

      this.timeOfDay = 12;    // Stunden UTC (0..24)
      this.autoTime = true;

      this.onSelect = null;   // Callback (latLon, cityOrNull)

      this._buildScene();
      this._bindInput();
      this._resize();
      window.addEventListener("resize", () => this._resize());

      this.clock = new THREE.Clock();
      this.renderer.setAnimationLoop(() => this._frame());
    }

    _buildScene() {
      const T = window.Textures;

      const dayTex = new THREE.CanvasTexture(T.buildDayTexture(true));
      const nightTex = new THREE.CanvasTexture(T.buildNightTexture(window.CITIES));
      dayTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();

      this.sunDir = new THREE.Vector3(1, 0, 0);
      this.earthMat = new THREE.ShaderMaterial({
        uniforms: {
          dayTex: { value: dayTex },
          nightTex: { value: nightTex },
          landMask: { value: new THREE.CanvasTexture(T.buildLandMask()) },
          sunDir: { value: this.sunDir }
        },
        vertexShader: dayNightShader.vertexShader,
        fragmentShader: dayNightShader.fragmentShader
      });
      this.earth = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 96), this.earthMat);
      this.scene.add(this.earth);

      // Regions-Overlay (transparent, knapp über der Oberfläche)
      this.overlayTex = new THREE.CanvasTexture(T.buildOverlayTexture([]));
      this.overlay = new THREE.Mesh(
        new THREE.SphereGeometry(R * 1.002, 128, 96),
        new THREE.MeshBasicMaterial({ map: this.overlayTex, transparent: true, depthWrite: false })
      );
      this.scene.add(this.overlay);

      // Wolken
      this.clouds = new THREE.Mesh(
        new THREE.SphereGeometry(R * 1.012, 96, 64),
        new THREE.MeshBasicMaterial({
          map: new THREE.CanvasTexture(T.buildCloudTexture()),
          transparent: true, opacity: 0.85, depthWrite: false
        })
      );
      this.scene.add(this.clouds);

      // Atmosphärenglühen
      const atmo = new THREE.Mesh(
        new THREE.SphereGeometry(R * 1.06, 64, 48),
        new THREE.ShaderMaterial({
          vertexShader: atmosphereShader.vertexShader,
          fragmentShader: atmosphereShader.fragmentShader,
          blending: THREE.AdditiveBlending, side: THREE.BackSide, transparent: true, depthWrite: false
        })
      );
      this.scene.add(atmo);

      // Sternenhimmel
      const starGeo = new THREE.BufferGeometry();
      const stars = new Float32Array(3000 * 3);
      for (let i = 0; i < 3000; i++) {
        const v = new THREE.Vector3().randomDirection().multiplyScalar(60 + Math.random() * 30);
        stars.set([v.x, v.y, v.z], i * 3);
      }
      starGeo.setAttribute("position", new THREE.BufferAttribute(stars, 3));
      this.scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xbfd0ff, size: 0.12, sizeAttenuation: true })));

      // Städte-Marker als Punkte
      this._buildCityMarkers();
      this._buildPoiMarkers();
      this._buildMoon();
      this._buildFlightArcs();

      // Mess-Werkzeug: Linie + Punktmarker
      this.measureGroup = new THREE.Group();
      this.scene.add(this.measureGroup);

      // Straßenrouten (OSRM): eigene Gruppe
      this.roadGroup = new THREE.Group();
      this.scene.add(this.roadGroup);

      this.raycaster = new THREE.Raycaster();
    }

    _dotTexture() {
      if (this._dotTex) return this._dotTex;
      const dot = document.createElement("canvas");
      dot.width = dot.height = 64;
      const dctx = dot.getContext("2d");
      const grad = dctx.createRadialGradient(32, 32, 0, 32, 32, 30);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.45, "rgba(255,255,255,0.95)");
      grad.addColorStop(0.7, "rgba(255,255,255,0.35)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      dctx.fillStyle = grad;
      dctx.beginPath();
      dctx.arc(32, 32, 30, 0, Math.PI * 2);
      dctx.fill();
      this._dotTex = new THREE.CanvasTexture(dot);
      return this._dotTex;
    }

    _buildPoiMarkers() {
      const typeColors = {
        unesco: 0xffd166, archaeology: 0xffa94d, religious: 0xb28dff,
        memorial: 0xff6b6b, festival: 0x63e6be, heritage: 0x74c0fc
      };
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(window.POIS.length * 3);
      const col = new Float32Array(window.POIS.length * 3);
      window.POIS.forEach((poi, i) => {
        const v = latLonToVec3(poi.lat, poi.lon, R * 1.004);
        pos.set([v.x, v.y, v.z], i * 3);
        const c = new THREE.Color(typeColors[poi.type] || 0xffffff);
        col.set([c.r, c.g, c.b], i * 3);
      });
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      this.poiPoints = new THREE.Points(geo, new THREE.PointsMaterial({
        vertexColors: true, size: 0.016, sizeAttenuation: true, transparent: true, opacity: 0.95,
        depthWrite: false, map: this._dotTexture()
      }));
      this.poiPoints.visible = false;
      this.scene.add(this.poiPoints);
    }

    _buildMoon() {
      this.moon = new THREE.Mesh(
        new THREE.SphereGeometry(R * 0.24, 32, 24),
        new THREE.MeshLambertMaterial({ color: 0xcfcfd4 })
      );
      this.scene.add(this.moon);
      // Licht entlang der Sonnenrichtung -> Mondphasen ergeben sich automatisch
      this.moonLight = new THREE.DirectionalLight(0xffffff, 1.15);
      this.scene.add(this.moonLight);
      this.scene.add(this.moonLight.target);
    }

    _updateMoon() {
      // Mondalter aus bekanntem Neumond (2000-01-06 18:14 UTC), synodischer Monat 29,53 Tage
      const age = ((Date.now() - 947182440000) / 86400000) % 29.530588;
      const sunLL = vec3ToLatLon(this.sunDir);
      const moonLon = ((sunLL.lon - age / 29.530588 * 360) + 540) % 360 - 180;
      this.moon.position.copy(latLonToVec3(5, moonLon, R * 9)); // leicht geneigte, vereinfachte Bahn
      this.moonLight.position.copy(this.sunDir.clone().multiplyScalar(30));
      this.moonLight.target.position.set(0, 0, 0);
    }

    _buildFlightArcs() {
      this.flightGroup = new THREE.Group();
      this.flightGroup.visible = false;
      this.arcs = [];
      const byId = Object.fromEntries(window.CITIES.map(c => [c.id, c]));
      const lineMat = new THREE.LineBasicMaterial({ color: 0x4fc3f7, transparent: true, opacity: 0.35 });
      for (const [aId, bId] of window.FLIGHT_ROUTES) {
        const a = byId[aId], b = byId[bId];
        if (!a || !b) continue;
        const va = latLonToVec3(a.lat, a.lon, R);
        const vb = latLonToVec3(b.lat, b.lon, R);
        const angle = va.angleTo(vb);
        const pts = [];
        for (let i = 0; i <= 48; i++) {
          const t = i / 48;
          const p = new THREE.Vector3().copy(va).lerp(vb, t).normalize();
          // Großkreis-Interpolation über slerp-ähnliche Normalisierung + Höhenbogen
          const bulge = 1 + (0.03 + 0.1 * (angle / Math.PI)) * Math.sin(t * Math.PI);
          pts.push(p.multiplyScalar(R * bulge));
        }
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        this.flightGroup.add(new THREE.Line(geo, lineMat));
        this.arcs.push({ pts, offset: Math.random() });
      }
      // bewegte Punkte ("Flugzeuge") entlang der Bögen
      const dotGeo = new THREE.BufferGeometry();
      dotGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.arcs.length * 3), 3));
      this.flightDots = new THREE.Points(dotGeo, new THREE.PointsMaterial({
        color: 0xd8f1ff, size: 0.02, sizeAttenuation: true, transparent: true,
        depthWrite: false, map: this._dotTexture()
      }));
      this.flightGroup.add(this.flightDots);
      this.scene.add(this.flightGroup);
    }

    _updateFlights(dt) {
      if (!this.flightGroup.visible) return;
      this._flightT = (this._flightT || 0) + dt * 0.045;
      const attr = this.flightDots.geometry.attributes.position;
      this.arcs.forEach((arc, i) => {
        const t = (this._flightT + arc.offset) % 1;
        const idx = t * (arc.pts.length - 1);
        const i0 = Math.floor(idx), frac = idx - i0;
        const p = arc.pts[i0].clone().lerp(arc.pts[Math.min(i0 + 1, arc.pts.length - 1)], frac);
        attr.setXYZ(i, p.x, p.y, p.z);
      });
      attr.needsUpdate = true;
    }

    setPois(show) { this.poiPoints.visible = show; }
    setFlights(show) { this.flightGroup.visible = show; }

    setQuality(level) {
      const ratio = { low: 1, medium: 1.5, high: Math.min(window.devicePixelRatio, 2) }[level] || 1.5;
      this.renderer.setPixelRatio(ratio);
      this._resize();
    }

    // Messwerkzeug: Punkte [{lat,lon}] -> Großkreis-Linienzug + Marker
    updateMeasure(points) {
      this.measureGroup.clear();
      if (!points.length) return;
      const markerGeo = new THREE.SphereGeometry(0.008, 12, 8);
      const markerMat = new THREE.MeshBasicMaterial({ color: 0xff5f7a });
      for (const p of points) {
        const m = new THREE.Mesh(markerGeo, markerMat);
        m.position.copy(latLonToVec3(p.lat, p.lon, R * 1.004));
        this.measureGroup.add(m);
      }
      if (points.length < 2) return;
      const linePts = [];
      for (let s = 0; s < points.length - 1; s++) {
        const va = latLonToVec3(points[s].lat, points[s].lon, R);
        const vb = latLonToVec3(points[s + 1].lat, points[s + 1].lon, R);
        for (let i = 0; i <= 32; i++) {
          const p = new THREE.Vector3().copy(va).lerp(vb, i / 32).normalize().multiplyScalar(R * 1.005);
          linePts.push(p);
        }
      }
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(linePts),
        new THREE.LineBasicMaterial({ color: 0xff5f7a, linewidth: 2 })
      );
      this.measureGroup.add(line);
    }

    // Straßenroute zeichnen: coords = [[lon, lat], ...] (leeres Array löscht)
    updateRoadRoute(coords) {
      this.roadGroup.clear();
      if (!coords || coords.length < 2) return;
      const pts = coords.map(([lon, lat]) => latLonToVec3(lat, lon, R * 1.0045));
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0x3ecf8e, linewidth: 2 })
      );
      this.roadGroup.add(line);
      const markerGeo = new THREE.SphereGeometry(0.009, 12, 8);
      const markerMat = new THREE.MeshBasicMaterial({ color: 0x3ecf8e });
      for (const p of [pts[0], pts[pts.length - 1]]) {
        const m = new THREE.Mesh(markerGeo, markerMat);
        m.position.copy(p);
        this.roadGroup.add(m);
      }
    }

    // Öffentliche Steuerung (Tastatur / UI)
    nudgeView(dLat, dLon) {
      this.anim = null;
      const speed = Math.max(this.view.dist - R, 0.02) * 12;
      this.view.lat += dLat * speed;
      this.view.lon += dLon * speed;
      this._clampView();
    }
    zoomBy(f) { this._zoomBy(f); }

    _buildCityMarkers() {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(window.CITIES.length * 3);
      const col = new Float32Array(window.CITIES.length * 3);
      window.CITIES.forEach((city, i) => {
        const v = latLonToVec3(city.lat, city.lon, R * 1.004);
        pos.set([v.x, v.y, v.z], i * 3);
        const c = new THREE.Color(city.disputed ? 0xc9b0ff : city.ku ? 0xffcf5e : 0x9adcff);
        col.set([c.r, c.g, c.b], i * 3);
      });
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      // runde, weich auslaufende Punkt-Sprites statt harter Quadrate
      this.cityPoints = new THREE.Points(geo, new THREE.PointsMaterial({
        vertexColors: true, size: 0.018, sizeAttenuation: true, transparent: true, opacity: 0.95,
        depthWrite: false, map: this._dotTexture()
      }));
      this.scene.add(this.cityPoints);
    }

    setOverlayLayers(regions, routeSets) {
      this.overlayTex.image = window.Textures.buildOverlayTexture(regions, routeSets);
      this.overlayTex.needsUpdate = true;
    }

    setBorders(show) {
      this.earthMat.uniforms.dayTex.value.image = window.Textures.buildDayTexture(show);
      this.earthMat.uniforms.dayTex.value.needsUpdate = true;
    }

    setClouds(show) { this.clouds.visible = show; }
    setCities(show) { this.cityPoints.visible = show; this.citiesVisible = show; }

    setTime(hours, auto) {
      this.autoTime = !!auto;
      if (!auto) this.timeOfDay = hours;
    }

    // Jahreszeit manuell setzen (null = automatisch nach Datum)
    setSeason(decl) { this.seasonDecl = decl; }

    _updateSun() {
      if (this.autoTime) {
        const now = new Date();
        this.timeOfDay = now.getUTCHours() + now.getUTCMinutes() / 60;
      }
      // Subsolarer Punkt: Länge aus Uhrzeit (UTC), Breite aus Jahreszeit-Deklination
      const lon = (12 - this.timeOfDay) * 15;
      let decl = this.seasonDecl;
      if (decl == null) {
        const day = (Date.now() / 86400000 + 8.5) % 365.25; // ~Tage seit Wintersonnenwende
        decl = -23.44 * Math.cos(day / 365.25 * 2 * Math.PI);
      }
      this.sunDir.copy(latLonToVec3(decl, lon, 1)).normalize();
    }

    // ---- Eingabe: Ziehen dreht, Rad/Pinch zoomt, Klick wählt Ort ----
    _bindInput() {
      const el = this.renderer.domElement;
      const pointers = new Map();
      let lastPinch = 0, moved = 0, downPos = null;

      el.style.touchAction = "none";
      el.addEventListener("pointerdown", e => {
        pointers.set(e.pointerId, [e.clientX, e.clientY]);
        el.setPointerCapture(e.pointerId);
        this.anim = null;
        moved = 0;
        downPos = [e.clientX, e.clientY];
      });
      el.addEventListener("pointermove", e => {
        if (!pointers.has(e.pointerId)) return;
        const prev = pointers.get(e.pointerId);
        pointers.set(e.pointerId, [e.clientX, e.clientY]);
        if (pointers.size === 1) {
          const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
          moved += Math.abs(dx) + Math.abs(dy);
          const speed = 0.22 * Math.max(this.view.dist - R, 0.02);
          this.view.lon -= dx * speed;
          this.view.lat += dy * speed;
          this.viewVel.lon = -dx * speed;
          this.viewVel.lat = dy * speed;
          this._clampView();
        } else if (pointers.size === 2) {
          const pts = [...pointers.values()];
          const d = Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]);
          if (lastPinch) this._zoomBy((lastPinch - d) * 0.005);
          lastPinch = d;
        }
      });
      const end = e => {
        pointers.delete(e.pointerId);
        lastPinch = 0;
        if (moved < 6 && downPos) this._pick(downPos[0], downPos[1]);
        downPos = null;
      };
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
      el.addEventListener("wheel", e => {
        e.preventDefault();
        this.anim = null;
        this._zoomBy(e.deltaY * 0.0012);
      }, { passive: false });
    }

    _zoomBy(f) {
      const alt = this.view.dist - R;
      this.view.dist = THREE.MathUtils.clamp(R + alt * Math.exp(f * 3), this.minDist, this.maxDist);
    }

    _clampView() {
      this.view.lat = THREE.MathUtils.clamp(this.view.lat, -85, 85);
      this.view.lon = ((this.view.lon + 540) % 360) - 180;
    }

    _pick(x, y) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((x - rect.left) / rect.width) * 2 - 1,
        -((y - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hit = this.raycaster.intersectObject(this.earth)[0];
      if (!hit) return;
      const ll = vec3ToLatLon(hit.point);
      // nächstgelegene Stadt / Kulturstätte im Umkreis (abhängig vom Zoom) suchen;
      // bei starkem Zoom schrumpft der Fangradius, damit Landklicks nahe Städten möglich sind
      const thresholdDeg = 2.5 * Math.max(this.view.dist - R, 0.008);
      let best = null, bestKind = null, bestD = thresholdDeg;
      const consider = (list, kind) => {
        for (const item of list) {
          const d = Math.hypot(item.lat - ll.lat, (item.lon - ll.lon) * Math.cos(ll.lat * Math.PI / 180));
          if (d < bestD) { best = item; bestKind = kind; bestD = d; }
        }
      };
      consider(window.CITIES, "city");
      if (this.poiPoints.visible) consider(window.POIS, "poi");
      if (this.onSelect) this.onSelect(ll, best, bestKind);
    }

    flyTo(lat, lon, dist, duration = 1.6) {
      const from = { lat: this.view.lat, lon: this.view.lon, dist: this.view.dist };
      let dLon = lon - from.lon;
      if (dLon > 180) dLon -= 360;
      if (dLon < -180) dLon += 360;
      this.anim = { from, to: { lat, lon: from.lon + dLon, dist }, t: 0, duration };
    }

    resetView() { this.flyTo(37.0, 43.0, 3.2); }

    getView() { return { ...this.view, alt: this.view.dist - R }; }

    _resize() {
      const w = this.container.clientWidth, h = this.container.clientHeight;
      this.renderer.setSize(w, h);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    _frame() {
      const dt = Math.min(this.clock.getDelta(), 0.05);

      // Kamerafahrt (flyTo)
      if (this.anim) {
        this.anim.t += dt / this.anim.duration;
        const k = this.anim.t >= 1 ? 1 : (1 - Math.pow(1 - this.anim.t, 3)); // ease-out cubic
        const a = this.anim;
        this.view.lat = a.from.lat + (a.to.lat - a.from.lat) * k;
        this.view.lon = a.from.lon + (a.to.lon - a.from.lon) * k;
        this.view.dist = a.from.dist + (a.to.dist - a.from.dist) * k;
        if (this.anim.t >= 1) this.anim = null;
        this._clampView();
      } else {
        // Trägheit nach dem Loslassen
        this.view.lon += this.viewVel.lon;
        this.view.lat += this.viewVel.lat;
        this.viewVel.lon *= 0.92;
        this.viewVel.lat *= 0.92;
        this._clampView();
      }

      this.camera.position.copy(latLonToVec3(this.view.lat, this.view.lon, this.view.dist));
      this.camera.up.set(0, 1, 0);
      this.camera.lookAt(0, 0, 0);
      // Nahbereich präzise darstellen
      this.camera.near = Math.max((this.view.dist - R) * 0.1, 0.0005);
      this.camera.updateProjectionMatrix();

      this._updateSun();
      this._updateMoon();
      this._updateFlights(dt);
      this.clouds.rotation.y += dt * 0.004; // langsame Wolkendrift

      // Marker-Größe an Zoom anpassen
      this.cityPoints.material.size = 0.006 + 0.012 * Math.min(this.view.dist - R, 1);

      if (this.onFrame) this.onFrame(dt);
      this.renderer.render(this.scene, this.camera);
    }

    // Projektion für HTML-Labels: null, wenn hinter dem Globus oder außerhalb
    projectLatLon(lat, lon) {
      const p = latLonToVec3(lat, lon, R * 1.004);
      const camDir = this.camera.position.clone().normalize();
      if (p.clone().normalize().dot(camDir) < 0.35) return null; // Rückseite
      const v = p.clone().project(this.camera);
      if (v.z > 1) return null;
      const rect = this.renderer.domElement.getBoundingClientRect();
      return {
        x: (v.x + 1) / 2 * rect.width,
        y: (-v.y + 1) / 2 * rect.height
      };
    }
  }

  window.Globe = Globe;
  window.GeoMath = { latLonToVec3, vec3ToLatLon };
})();
