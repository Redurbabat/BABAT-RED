import { ExternFrame } from "../../../components/standard/ExternFrame";

/* 🕳 Gargantua 3D — Schwarzschild-Raytracer (Interstellar-Stil) mit
 * Akkretionsscheibe und Soundtrack; three.js + Audio lokal gebündelt,
 * komplett offline-fähig. Integrierte Kimi-Sub-App, isoliert als iframe.
 * Ergänzt die bestehende Gargantua-Graph-Szene (Tab `gargantua`) um einen
 * echten Shader-Raytracer. Quelle/Auslieferung: app/public/extern/gargantua. */
export function RedBlackhole() {
  return (
    <section aria-labelledby="red-blackhole-titel">
      <h2 id="red-blackhole-titel" style={{ margin: "0 0 6px" }}>🕳 Gargantua 3D</h2>
      <ExternFrame
        slug="gargantua"
        titel="Gargantua 3D"
        beschreibung="Schwarzschild-Schwarzes-Loch als Echtzeit-Raytracer mit Akkretionsscheibe und Soundtrack — komplett lokal."
        hinweis="GPU-intensiv; am besten am PC genießen"
        klickStart
      />
    </section>
  );
}
