# Scout-Dossier: Universum, 3D & Canvas-Engines (S-163…S-174)

> Ist-Stand: Universum-Graph/Realm/Galaxy/Metro = bewusst Canvas 2D (kein three!);
> three + @react-three/fiber + drei installiert (Explorer3D). `utils/canvas.ts` =
> EINE hash/glaettung-Quelle.

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-163 | troika-three-text | 0.52.4 | 2025-04 | MIT | 👁 gestochen scharfer SDF-Text in three-Szenen — NUR falls Explorer3D Text-Labels braucht; drei bringt `<Text>` bereits als Wrapper GENAU darüber mit → erst prüfen, ob drei reicht |
| S-164 | three-mesh-bvh | 0.9.11 | 2026-07 | MIT | 👁 100×-Raycasting-Beschleunigung bei vielen Objekten; erst relevant, wenn Explorer3D >1'000 klickbare Knoten bekommt |
| S-165 | postprocessing | 6.39.2 | 2026-06 | Zlib ✅ | 👁 Bloom/Glow/DoF für three (Gargantua-Look in ECHT-3D); Zlib-Lizenz ok. Aber: die 2D-Engines erzeugen den Glow bereits per Canvas-Tricks — nur für Explorer3D-Ausbau |
| S-166 | lil-gui | 0.21.0 | 2025-10 | MIT | 👁 dev-only Parameter-Regler zum Tunen der Engines (Drift/Puls/Kamera) — als Debug-Werkzeug hinter `?dev=1`, nie im Nutzer-Build |
| S-167 | @react-three/drei (VORHANDEN) | 10.7.7 | installiert | MIT | ⭐ Erinnerung an den eigenen Bestand: drei enthält Text, Billboards, Instancing-Helfer, Kamera-Controls — VOR jedem neuen 3D-Paket erst in drei nachsehen (Regel: wiederverwenden) |

**Prozess-/Wissens-Einträge:**

| ID | Eintrag | Inhalt |
|---|---|---|
| S-168 | Canvas-2D-Entscheid bestätigt | Scout-Urteil: die 2D-Engines (Universum/Realm/Galaxy/Metro) NICHT auf three heben — sie laufen auf schwachen Handys, sind deterministisch testbar (`__uniGraph`-Handles!) und brauchen kein WebGL. Der Verzicht ist ein Feature |
| S-169 | OffscreenCanvas + Worker | Nativ: Universum-Rendering in einen Worker verlagern (Main-Thread frei beim Space-Wechsel) — mit comlink (S-007) oder purem postMessage. Erst bei messbarem Ruckeln, dann aber DER Hebel |
| S-170 | Instancing im Explorer3D | Falls Explorer3D wächst: `InstancedMesh` (three-Bordmittel) statt Einzel-Meshes — Wissens-Notiz, kein Paket |
| S-171 | WebGPU-Lage | three hat WebGPU-Renderer in Arbeit/teils stabil; für RED kein Handlungsbedarf — Canvas 2D + WebGL decken alles. Wiedervorlage 2027 |
| S-172 | Partikel-Budget | Qualitäts-Notiz: alle Effekt-Ebenen (Signatur/Parallax/Partikel) teilen sich KEIN gemeinsames Frame-Budget — Vorschlag: zentraler rAF-Takt mit Auslastungs-Drossel (Performance→Ultra existiert als Schalter, Drossel wäre automatisch) |
| S-173 | Reduced-Motion in Engines | Prüf-Notiz an Team Quality: Word-Galaxy respektiert `prefers-reduced-motion` — Universum/Realm/Metro auf denselben Guard prüfen |
| S-174 | **Dossier-Fazit** | Keine neuen 3D-Pakete nötig. Wert liegt in: drei-Bestand ausreizen (S-167), OffscreenCanvas-Option (S-169) und den Qualitäts-Notizen S-172/S-173 |
