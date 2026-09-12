import { useEffect, useRef } from "react";
import type { UniKante, UniKnoten } from "../wissensgraph/UniversumGraph";
import { adaptiveCanvasDprForBrowser } from "../../../settings/adaptiveExperience";

export function BrainPulseMap({ nodes, edges, onOpen }: { nodes: UniKnoten[]; edges: UniKante[]; onOpen: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    let frame = 0;
    let width = 0;
    let height = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const visibleNodes = nodes.slice(0, 70);
    const visibleIds = new Set(visibleNodes.map((node) => node.id));
    const visibleEdges = edges.filter((edge) => visibleIds.has(edge.von) && visibleIds.has(edge.zu)).slice(0, 150);
    const positions = new Map(visibleNodes.map((node, index) => {
      const hubIndex = Math.max(0, nodes.filter((item) => item.typ === "hub").findIndex((hub) => hub.id === node.hub));
      const angle = index * 2.399 + hubIndex * .74;
      const radius = node.typ === "zentrum" ? 0 : node.typ === "hub" ? .24 : .28 + (index % 9) * .045;
      return [node.id, { angle, radius }] as const;
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
    const ratio = adaptiveCanvasDprForBrowser(2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      const centerX = width * .5;
      const centerY = height * .51;
      const scale = Math.min(width, height) * .8;
      const projected = new Map<string, { x: number; y: number; node: UniKnoten }>();
      visibleNodes.forEach((node) => {
        const position = positions.get(node.id)!;
        const drift = reduced ? 0 : time * .000035 * (node.typ === "hub" ? .4 : 1);
        const x = centerX + Math.cos(position.angle + drift) * position.radius * scale;
        const y = centerY + Math.sin(position.angle + drift) * position.radius * scale * .58;
        projected.set(node.id, { x, y, node });
      });

      visibleEdges.forEach((edge, index) => {
        const from = projected.get(edge.von), to = projected.get(edge.zu);
        if (!from || !to) return;
        const pulse = reduced ? .12 : .08 + Math.abs(Math.sin(time * .001 + index * .6)) * .14;
        context.strokeStyle = edge.art === "link" ? `rgba(190,175,255,${pulse + .08})` : edge.art === "tag" ? `rgba(233,165,236,${pulse})` : `rgba(126,145,170,${pulse * .6})`;
        context.lineWidth = edge.art === "struktur" ? .5 : .8;
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        context.stroke();
      });

      [...projected.values()].forEach(({ x, y, node }, index) => {
        const radius = node.typ === "zentrum" ? 7 : node.typ === "hub" ? 4 : Math.max(1.4, Math.min(3.2, 1.2 + node.grad * .24));
        const glow = reduced ? 0 : 2 + Math.abs(Math.sin(time * .0014 + index)) * 5;
        context.shadowColor = node.farbe;
        context.shadowBlur = glow;
        context.globalAlpha = node.typ === "zentrum" || node.typ === "hub" ? .95 : .72;
        context.fillStyle = node.farbe;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      });
      context.shadowBlur = 0;
      context.globalAlpha = 1;
      if (!reduced) frame = requestAnimationFrame(draw);
    };

    resize();
    // GENAU EINE rAF-Kette: draw plant sich am Ende selbst weiter. Der frühere
    // Doppelstart (draw(0) + zusätzliches rAF) erzeugte zwei parallele Ketten,
    // von denen das Cleanup nur eine cancelte — verwaiste Endlos-Schleife.
    if (reduced) draw(0);
    else frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", resize); };
  }, [nodes, edges]);

  return (
    <button className="brain-pulse-map" onClick={onOpen} aria-label="Brain Graph öffnen">
      <canvas ref={canvasRef} role="img" aria-label="Aktivitäts-Pulskarte deiner Notizen" />
      <span><b>Wissenskarte · live</b><small>{nodes.length} Knoten · {edges.length} Verbindungen</small></span>
      <em>Graph öffnen →</em>
    </button>
  );
}
