import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';

import * as THREE from 'three';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { forceCollide, forceCenter } from 'd3-force';
import { SCHOOL_COLORS, SCHOOL_NAMES } from '@/lib/colors';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface NetworkNode {
  id: string; title: string; authors: string; year: number;
  journal: string; citations: number; community: number;
  community_name: string; abstract: string; doi: string;
  keywords: string[]; val: number;
  link_url?: string; link_type?: string;
  x?: number; y?: number; z?: number;
  fx?: number; fy?: number; fz?: number;
}
interface NetworkEdge { source: string; target: string; value: number; weight?: number; }
interface NetworkData { nodes: NetworkNode[]; links: NetworkEdge[]; }

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
function getFirstAuthor(authors: string): string {
  if (!authors) return 'Unknown';
  return authors.split(',')[0]?.trim() || 'Unknown';
}

function makeStarTexture(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0.00, 'rgba(255,255,255,1.00)');
  g.addColorStop(0.15, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.40, 'rgba(255,255,255,0.25)');
  g.addColorStop(1.00, 'rgba(255,255,255,0.00)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}
const STAR_TEXTURE = makeStarTexture();

function StatItem({ value, label, tip }: { value: string | number; label: string; tip?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="text-center relative" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)} style={{ cursor: 'default' }}>
      <div className="font-mono text-[16px] font-bold" style={{ color: '#D4A853' }}>{value}</div>
      <div className="font-mono text-[9px] uppercase tracking-[0.06em]" style={{ color: 'rgba(255,255,255,0.4)' }}>{label}</div>
      {show && tip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 font-mono text-[10px] rounded-lg px-3 py-2 z-50"
             style={{ width: 200, background: 'rgba(10,10,20,0.92)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', whiteSpace: 'normal', lineHeight: 1.4 }}>
          {tip}
        </div>
      )}
    </div>
  );
}

function getNodeColor(n: NetworkNode, mode: string, top5Threshold: number): string {
  if (n.citations >= top5Threshold) return '#FFF6D8';
  if (mode === 'school') return SCHOOL_COLORS[n.community] || '#888';
  if (mode === 'year') {
    const y = n.year;
    if (y <= 2000) return '#3B6FC4';
    if (y <= 2006) return '#5B8C7B';
    if (y <= 2012) return '#6E8C5B';
    if (y <= 2018) return '#B89A4A';
    if (y <= 2024) return '#B07A4A';
    return '#8C5B7B';
  }
  let hash = 0;
  for (let i = 0; i < n.journal.length; i++) hash = n.journal.charCodeAt(i) + ((hash << 5) - hash);
  const cs = ['#4A5A8C','#5B8C7B','#6E8C5B','#8C5B7B','#B07A4A','#4A6E8C','#B89A4A','#4A8C8C','#6E5B8C'];
  return cs[Math.abs(hash) % cs.length];
}

/* ------------------------------------------------------------------ */
/*  Three.js starfield (Points)                                        */
/* ------------------------------------------------------------------ */
function createStarfield(scene: THREE.Scene) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(2500 * 3);
  const colors = new Float32Array(2500 * 3);
  const palette = [new THREE.Color('#FFFAFA'), new THREE.Color('#FFF8DC'), new THREE.Color('#CDDCFF')];
  for (let i = 0; i < 2500; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 1800 + Math.random() * 3600;
    positions[i*3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i*3+2] = r * Math.cos(phi);
    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i*3] = c.r; colors[i*3+1] = c.g; colors[i*3+2] = c.b;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({ size: 1.0, vertexColors: true, transparent: true, opacity: 0.55, sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false });
  scene.add(new THREE.Points(geo, mat));
}



/* ------------------------------------------------------------------ */
/*  MAIN HERO SECTION                                                  */
/* ------------------------------------------------------------------ */
type ColorMode = 'school' | 'year' | 'journal';

export default function HeroSection() {
  const [rawData, setRawData] = useState<NetworkData | null>(null);
  const [colorMode, setColorMode] = useState<ColorMode>('school');
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);
  const [hoveredSchool, setHoveredSchool] = useState<number | null>(null);
  const [focusedSchool, setFocusedSchool] = useState<number | null>(null);
  const [entrancePhase, setEntrancePhase] = useState(-1);
  const [graphReady, setGraphReady] = useState(false);
  const [graphError, setGraphError] = useState(false);
  const [hoveredPill, setHoveredPill] = useState<string | null>(null);
  const [showDistTip, setShowDistTip] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const fgApiRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Entrance animation
  useEffect(() => {
    fetch('./network_data.json').then(r => r.json()).then((d: NetworkData) => setRawData(d)).catch((e) => { console.error('Failed to load data:', e); setGraphError(true); });
    for (let i = 0; i <= 7; i++) setTimeout(() => setEntrancePhase(i), i * 100);
  }, []);

  // Wheel scroll blocker
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const block = (e: WheelEvent) => e.preventDefault();
    el.addEventListener('wheel', block, { passive: false });
    return () => el.removeEventListener('wheel', block);
  }, []);

  // Dynamic import + mount ForceGraph3D
  useEffect(() => {
    if (!rawData || !containerRef.current) return;
    let isMounted = true;
    let root: any = null;

    async function init() {
      try {
        if (!rawData) return;
        const ForceGraph3DMod = await import('react-force-graph-3d');
        const ForceGraph3D = ForceGraph3DMod.default || (ForceGraph3DMod as any);
        if (!ForceGraph3D || !isMounted || !containerRef.current) return;

        const React = await import('react');
        const ReactDOM = await import('react-dom/client');

        const data = normalizeData(rawData);

        // Top 700 edges only (fixes the "gold ball")
        const sortedLinks = [...data.links].sort((a, b) => (b.value || b.weight || 0) - (a.value || a.weight || 0));
        const TOP_LINKS = sortedLinks.slice(0, 700);
        const renderData = { nodes: data.nodes, links: TOP_LINKS };

        // Neighbor lookup for click-to-highlight (O(1))
        const neighborsByNodeId = new Map<string, Set<string>>();
        const linksByNodeId = new Map<string, Set<any>>();
        for (const l of TOP_LINKS) {
          const link = l as any;
          const s = typeof link.source === 'object' ? link.source.id : link.source;
          const t = typeof link.target === 'object' ? link.target.id : link.target;
          if (!neighborsByNodeId.has(s)) neighborsByNodeId.set(s, new Set());
          if (!neighborsByNodeId.has(t)) neighborsByNodeId.set(t, new Set());
          neighborsByNodeId.get(s)!.add(t);
          neighborsByNodeId.get(t)!.add(s);
          if (!linksByNodeId.has(s)) linksByNodeId.set(s, new Set());
          if (!linksByNodeId.has(t)) linksByNodeId.set(t, new Set());
          linksByNodeId.get(s)!.add(link);
          linksByNodeId.get(t)!.add(link);
        }

        // Association Strength (VOSviewer): s_ij = c_ij / (w_i * w_j)
        const nodeStrength = new Map<string, number>();
        for (const l of TOP_LINKS) {
          const s = typeof (l as any).source === 'object' ? (l as any).source.id : (l as any).source;
          const t = typeof (l as any).target === 'object' ? (l as any).target.id : (l as any).target;
          const w = (l as any).value || (l as any).weight || 1;
          nodeStrength.set(s, (nodeStrength.get(s) || 0) + w);
          nodeStrength.set(t, (nodeStrength.get(t) || 0) + w);
        }
        for (const l of TOP_LINKS) {
          const s = typeof (l as any).source === 'object' ? (l as any).source.id : (l as any).source;
          const t = typeof (l as any).target === 'object' ? (l as any).target.id : (l as any).target;
          const w = (l as any).value || (l as any).weight || 1;
          (l as any).assoc = w / ((nodeStrength.get(s) || 1) * (nodeStrength.get(t) || 1));
        }
        const assocVals = TOP_LINKS.map((l: any) => l.assoc);
        const minA = Math.min(...assocVals); const maxA = Math.max(...assocVals);

        const fgRef: any = { current: null };

        const top5Threshold = (() => {
          const sorted = [...data.nodes].sort((a, b) => b.citations - a.citations);
          return sorted[Math.floor(sorted.length * 0.05)]?.citations ?? 0;
        })();

        const top15Ids = [...data.nodes].sort((a, b) => b.citations - a.citations).slice(0, 15).map(n => n.id);

        // Fibonacci sphere (radius 180 — soft community drift, no visible lumps)
        const schoolPositions: { x: number; y: number; z: number }[] = [];
        const phi = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < 9; i++) {
          const y = 1 - (i / 8) * 2;
          const radius = Math.sqrt(1 - y * y);
          const theta = phi * i;
          schoolPositions.push({ x: Math.cos(theta) * radius * 180, y: y * 180, z: Math.sin(theta) * radius * 180 });
        }

        const buildNodeThreeObject = (node: any) => {
          const n = node as NetworkNode;
          const isHub = n.citations >= top5Threshold;
          const color = isHub ? '#FFF6D8' : getNodeColor(n, colorModeRef.current, top5Threshold);
          const focus = focusedSchoolRef.current;
          const dimmed = focus !== null && focus !== undefined && n.community !== focus;
          const mat = new THREE.SpriteMaterial({
            map: STAR_TEXTURE, color: new THREE.Color(color),
            blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
            opacity: dimmed ? 0.07 : 0.95,
          });
          const sprite = new THREE.Sprite(mat);
          const base = Math.sqrt(n.citations || 1);
          const diameter = Math.min(base * 1.1, 14) * (isHub ? 1.6 : 1.0);
          sprite.scale.set(diameter, diameter, 1);
          return sprite;
        };

        const cameraInitRef = { current: false };

        const fgProps: Record<string, any> = {
          ref: fgRef,
          graphData: renderData,
          backgroundColor: '#000000',
          nodeRelSize: 1,
          linkOpacity: (link: any) => {
            const sel = selectedNodeRef.current;
            const focus = focusedSchoolRef.current ?? hoveredSchoolRef.current;
            if (sel) {
              const ls = linksByNodeId.get(sel.id);
              return ls && ls.has(link) ? 0.95 : 0.01;
            }
            if (focus !== null && focus !== undefined) {
              const s = typeof link.source === 'object' ? (link.source as any).community : null;
              const t = typeof link.target === 'object' ? (link.target as any).community : null;
              return (s === focus && t === focus) ? 0.20 : 0.005;
            }
            return 0.012;
          },
          linkWidth: (link: any) => {
            const sel = selectedNodeRef.current;
            if (!sel) return 0.10;
            const ls = linksByNodeId.get(sel.id);
            return ls && ls.has(link) ? 1.2 : 0.10;
          },
          linkCurvature: 0.08,
          linkColor: (link: any) => {
            const sel = selectedNodeRef.current;
            if (!sel) return '#FFD27A';
            const ls = linksByNodeId.get(sel.id);
            return ls && ls.has(link) ? '#FFF6D8' : '#FFD27A';
          },
          linkDirectionalParticles: 0,
          linkDirectionalArrowLength: 0,
          warmupTicks: 120,
          cooldownTicks: 220,
          showNavInfo: false,
          enableNavigationControls: true,
          controlType: 'orbit',
          enableNodeDrag: true,
          onNodeClick: (node: any) => {
            onNodeClickRef.current(node as NetworkNode);
          },
          onBackgroundClick: () => { setSelectedNode(null); },
          onNodeDragEnd: (node: any) => { node.fx = node.x; node.fy = node.y; node.fz = node.z; },
          nodeThreeObject: buildNodeThreeObject,
          nodeOpacity: (node: any) => {
            const sel = selectedNodeRef.current;
            const focus = focusedSchoolRef.current ?? hoveredSchoolRef.current;
            if (sel) {
              if (node.id === sel.id) return 1.0;
              const neigh = neighborsByNodeId.get(sel.id);
              return neigh && neigh.has(node.id) ? 0.95 : 0.12;
            }
            if (focus !== null && focus !== undefined) {
              return (node as NetworkNode).community === focus ? 0.95 : 0.10;
            }
            return 0.95;
          },
          nodeLabel: (node: any) => {
            const n = node as NetworkNode;
            if (!top15Ids.includes(n.id)) return '';
            return `<div style="color:#fff;text-shadow:0 1px 3px rgba(0,0,0,0.9);font-family:'JetBrains Mono',monospace;font-size:11px;padding:3px 8px;background:rgba(0,0,0,0.5);border-radius:4px;white-space:nowrap;">${n.title}<br/><span style="opacity:0.65">${getFirstAuthor(n.authors || '')} · ${n.year}</span></div>`;
          },
          onEngineStop: () => {
            if (cameraInitRef.current || !fgRef.current) return;
            cameraInitRef.current = true;
            fgRef.current.cameraPosition({ x: 0, y: 0, z: 280 }, { x: 0, y: 0, z: 0 }, 2500);
            if (isMounted) setGraphReady(true);
          },
          d3Force: (engine: any) => {
            engine.force('charge').strength(-260).distanceMax(900);
            engine.force('collide', forceCollide(35).strength(0.9).iterations(2));
            engine.force('link').distance((l: any) => {
              const norm = Math.sqrt(((l.assoc ?? minA) - minA) / ((maxA - minA) || 1));
              return 430 - norm * 300; // strongest ≈130px, weakest ≈430px
            }).strength(0.08);
            engine.force('center', forceCenter(0, 0).strength(0.05));
            engine.force('cluster-3d', null);
            return engine;
          },
        };

        containerRef.current.innerHTML = '';
        root = ReactDOM.createRoot(containerRef.current);
        root.render(React.createElement(ForceGraph3D as any, fgProps));

        // Post-processing: bloom + starfield + controls
        setTimeout(() => {
          if (!fgRef.current) return;
          try {
            const renderer = fgRef.current.renderer();
            const scene = fgRef.current.scene();
            const camera = fgRef.current.camera();
            if (!renderer || !scene || !camera) return;

            const composer = new EffectComposer(renderer);
            composer.addPass(new RenderPass(scene, camera));
            composer.addPass(new UnrealBloomPass(
              new THREE.Vector2(window.innerWidth, window.innerHeight),
              0.85, 0.45, 0.1
            ));
            createStarfield(scene);
            if (fgRef.current.postProcessingComposer) fgRef.current.postProcessingComposer(composer);

            const ctrl = fgRef.current.controls();
            if (ctrl) {
              ctrl.enableDamping = true;
              ctrl.dampingFactor = 0.05;
              ctrl.autoRotate = true;
              ctrl.autoRotateSpeed = 0.4;
              let resumeTimer: number | undefined;
              const pause = () => { ctrl.autoRotate = false; if (resumeTimer) window.clearTimeout(resumeTimer); };
              const scheduleResume = () => { if (resumeTimer) window.clearTimeout(resumeTimer); resumeTimer = window.setTimeout(() => { ctrl.autoRotate = true; }, 1500); };
              const el = renderer.domElement;
              el.addEventListener('mousedown', pause);
              el.addEventListener('mouseup', scheduleResume);
              el.addEventListener('wheel', () => { pause(); scheduleResume(); }, { passive: true });
              el.addEventListener('touchstart', pause);
              el.addEventListener('touchend', scheduleResume);
            }

            fgApiRef.current = fgRef.current;
          } catch (e) { console.error('Post-processing setup failed:', e); }
        }, 500);
      } catch (err) {
        console.error('3D graph init failed:', err);
        if (isMounted) setGraphError(true);
      }
    }

    init();
    return () => { isMounted = false; if (root) root.unmount(); };
  }, [rawData]);

  // Normalize data
  const data = useMemo(() => {
    if (!rawData) return null;
    const nodes = rawData.nodes.map(n => ({
      ...n, authors: typeof n.authors === 'string' ? n.authors : (n.authors as any).join(', '),
      link_url: n.link_url || (n.doi && `https://doi.org/${n.doi}`) || undefined,
      link_type: n.link_type || (n.doi ? 'doi' : undefined),
    }));
    return { nodes, links: rawData.links };
  }, [rawData]);

  const schoolCounts = useMemo(() => {
    if (!data) return {} as Record<number, number>;
    const c: Record<number, number> = {};
    for (const n of data.nodes) c[n.community] = (c[n.community] || 0) + 1;
    return c;
  }, [data]);

  const metrics = useMemo(() => {
    if (!data) return null;
    const ns = data.nodes; const N = ns.length;
    const cits = ns.map(n => n.citations || 0).sort((a, b) => b - a);
    const totalCit = cits.reduce((s, c) => s + c, 0);
    const avgCit = Math.round(totalCit / N);
    let h = 0; for (let i = 0; i < cits.length; i++) { if (cits[i] >= i + 1) h = i + 1; else break; }
    const years = ns.map(n => n.year).filter(Boolean).sort((a, b) => a - b);
    const medianYear = years[Math.floor(years.length / 2)] || 0;
    const E = 21285;
    const density = (2 * E / (N * (N - 1))).toFixed(2);
    return { totalCit, avgCit, h, medianYear, density };
  }, [data]);

  // Refs for use inside the dynamic import closure (stale closure fix)
  const colorModeRef = useRef(colorMode);
  useEffect(() => { colorModeRef.current = colorMode; }, [colorMode]);
  useEffect(() => {
    if (!fgApiRef.current) return;
    if (typeof fgApiRef.current.refresh === 'function') {
      fgApiRef.current.refresh();
    }
  }, [colorMode, focusedSchool]);
  const hoveredSchoolRef = useRef(hoveredSchool);
  useEffect(() => { hoveredSchoolRef.current = hoveredSchool; }, [hoveredSchool]);
  const focusedSchoolRef = useRef(focusedSchool);
  useEffect(() => { focusedSchoolRef.current = focusedSchool; }, [focusedSchool]);
  const selectedNodeRef = useRef<NetworkNode | null>(null);
  useEffect(() => { selectedNodeRef.current = selectedNode; }, [selectedNode]);

  const flyToSchool = useCallback((schoolIdx: number) => {
    if (!fgApiRef.current || !data) return;
    const commNodes = data.nodes.filter(n => n.community === schoolIdx);
    if (commNodes.length === 0) return;
    const cx = commNodes.reduce((s, n) => s + (n.x || 0), 0) / commNodes.length;
    const cy = commNodes.reduce((s, n) => s + (n.y || 0), 0) / commNodes.length;
    const cz = commNodes.reduce((s, n) => s + (n.z || 0), 0) / commNodes.length;
    const dist = Math.hypot(cx, cy, cz) || 1;
    fgApiRef.current.cameraPosition(
      { x: cx + (cx / dist) * 250, y: cy + (cy / dist) * 250, z: cz + (cz / dist) * 250 },
      { x: cx, y: cy, z: cz }, 1200
    );
  }, [data]);
  void flyToSchool; // kept for future use

  const handleNodeClick = useCallback((node: NetworkNode) => {
    setSelectedNode(node);
  }, []);
  const onNodeClickRef = useRef(handleNodeClick);
  useEffect(() => { onNodeClickRef.current = handleNodeClick; }, [handleNodeClick]);

  const vis = (phase: number) => entrancePhase >= phase ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2';

  // Hooks must run before any early return (Rules of Hooks)

  if (!data) return (
    <section className="w-full h-[100dvh]" style={{ background: '#05060B' }}>
      <div className="flex items-center justify-center h-full">
        <div className="font-mono text-[12px]" style={{ color: 'rgba(255,255,255,0.4)' }}>Loading constellation...</div>
      </div>
    </section>
  );

  return (
    <section ref={sectionRef} id="network" className="relative w-full h-[100dvh] overflow-hidden" style={{ background: '#05060B' }}>
      {/* Graph container — dynamic import mounts ForceGraph3D here */}
      <div ref={containerRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 2 }} />

      {/* Loading state */}
      {!graphReady && !graphError && (
        <div className="absolute inset-0 z-[5] flex items-center justify-center" style={{ background: '#000000' }}>
          <div className="font-mono text-[12px]" style={{ color: 'rgba(255,255,255,0.4)' }}>Loading 3D constellation...</div>
        </div>
      )}

      {/* Error state */}
      {graphError && (
        <div className="absolute inset-0 z-[5] flex items-center justify-center" style={{ background: '#000000' }}>
          <div className="text-center">
            <div className="font-mono text-[14px] mb-2" style={{ color: '#D4A853' }}>3D WebGL not available</div>
            <div className="font-mono text-[11px]" style={{ color: 'rgba(255,255,255,0.4)' }}>Please try a different browser with WebGL support.</div>
          </div>
        </div>
      )}

      {/* Warm central nebula */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1, background: 'radial-gradient(circle at 50% 45%, rgba(212,168,83,0.10) 0%, transparent 55%)' }} />

      {/* Vignette */}
      <div className="absolute inset-0 z-10 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.4) 100%)' }} />

      {/* Supertitle */}
      <div className={`absolute top-[24px] left-[32px] z-20 pointer-events-none transition-all duration-500 ease-out ${vis(1)}`}>
        <div className="font-mono text-[11px] tracking-[0.06em] uppercase" style={{ color: '#D4A853' }}>Living Literature Map · Network Neuroscience</div>
      </div>

      {/* Title */}
      <div className={`absolute z-20 flex flex-col items-center pointer-events-none transition-all duration-500 ease-out ${vis(2)}`} style={{ top: '48px', left: '50%', transform: 'translateX(-50%)' }}>
        <h1 className="font-serif text-center italic" style={{ fontSize: '28px', color: 'rgba(255,255,255,0.9)', textShadow: '0 1px 12px rgba(0,0,0,0.4)' }}>Connectome Constellation</h1>
        <p className={`font-mono text-[12px] text-center mt-1 tracking-[0.02em] transition-all duration-500 ease-out ${vis(3)}`} style={{ color: 'rgba(255,255,255,0.45)' }}>244 papers · 9 schools · 21,285 connections · 1994–2026</p>
      </div>

      {/* Pills + caption */}
      <div className={`absolute z-20 pointer-events-auto flex flex-col items-center gap-2 transition-all duration-500 ease-out ${vis(4)}`} style={{ top: '18vh', left: '50%', transform: 'translateX(-50%)' }}>
        <div className="flex items-center gap-1 rounded-full p-1" style={{ background: 'rgba(10,10,20,0.35)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {(['school', 'year', 'journal'] as const).map(mode => {
            const tips: Record<string, string> = {
              school: 'Color nodes by research community — 9 schools found via Louvain clustering.',
              year: 'Color nodes by publication year — blue (older) → red (newer).',
              journal: 'Color nodes by the journal each paper was published in.',
            };
            return (
              <div key={mode} className="relative" onMouseEnter={() => setHoveredPill(mode)} onMouseLeave={() => setHoveredPill(null)}>
                <button onClick={() => setColorMode(mode)}
                  className={cn('font-mono text-[12px] font-medium rounded-full px-4 py-1.5 transition-all duration-200', colorMode === mode ? 'text-[#D4A853]' : 'hover:text-white')}
                  style={colorMode === mode ? { background: 'rgba(201,162,75,0.2)', border: '1px solid #C9A24B' } : { background: 'transparent', border: '1px solid transparent', color: 'rgba(255,255,255,0.45)' }}>
                  By {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
                {hoveredPill === mode && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 font-mono text-[10px] rounded-lg px-3 py-2 z-50 pointer-events-none"
                       style={{ width: 220, background: 'rgba(10,10,20,0.92)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', whiteSpace: 'normal', lineHeight: 1.4 }}>
                    {tips[mode]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats bar — bibliometric indicators + hover tooltips */}
      <div className={`absolute z-20 pointer-events-auto transition-all duration-500 ease-out ${vis(6)}`} style={{ bottom: '32px', left: '32px' }}>
        <div className="grid grid-cols-4 gap-x-6 gap-y-3 rounded-lg px-4 py-3" style={{ background: 'rgba(10,10,20,0.35)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <StatItem value={244} label="Papers" tip="Total papers in the corpus." />
          <StatItem value={9} label="Schools" tip="Research communities found by Louvain community detection." />
          <StatItem value="4,963" label="Edges" tip="Keyword co-occurrence links rendered (top-weighted subset)." />
          <StatItem value="0.22" label="Modularity Q" tip="How tightly the field clusters. >0.3 = strong communities, <0.3 = interdisciplinary." />
          <StatItem value={metrics ? metrics.totalCit.toLocaleString() : '—'} label="Total Cites" tip="Sum of citations across all papers." />
          <StatItem value={metrics ? metrics.avgCit.toLocaleString() : '—'} label="Avg Cites" tip="Mean citations per paper." />
          <StatItem value={metrics ? metrics.h : '—'} label="h-index" tip="h papers each cited at least h times — corpus size+impact." />
          <StatItem value={metrics ? metrics.density : '—'} label="Density" tip="Network density: actual edges ÷ all possible edges. Higher = more interconnected." />
        </div>
      </div>

      {/* Legend — interactive cluster navigator */}
      <div className={`absolute z-20 pointer-events-auto transition-all duration-500 ease-out ${vis(7)}`} style={{ bottom: '32px', right: '32px' }}>
        <div className="rounded-lg px-4 py-3 max-w-[280px]" style={{ background: 'rgba(10,10,20,0.35)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="font-mono text-[9px] uppercase tracking-[0.1em] mb-2" style={{ color: 'rgba(255,255,255,0.35)' }}>Legend · drag to rotate · scroll to zoom</div>
          {Object.entries(SCHOOL_NAMES).map(([key, name], i) => {
            const idx = Number(key);
            const delay = i * 50;
            const isFocused = focusedSchool === idx;
            return (
              <div key={idx}
                className="flex items-center gap-2 leading-[22px] rounded-sm px-1 -mx-1 transition-all duration-200"
                style={{
                  opacity: entrancePhase >= 7 ? 1 : 0, transform: entrancePhase >= 7 ? 'translateX(0)' : 'translateX(8px)',
                  transition: `opacity 300ms ease-out ${delay}ms, transform 300ms ease-out ${delay}ms`,
                  borderLeft: isFocused ? '2px solid #D4A853' : '2px solid transparent', paddingLeft: isFocused ? '6px' : '4px',
                  cursor: 'pointer', background: isFocused ? 'rgba(212,168,83,0.08)' : 'transparent',
                }}
                onMouseEnter={() => setHoveredSchool(idx)} onMouseLeave={() => setHoveredSchool(null)}
                onClick={() => { setFocusedSchool(isFocused ? null : idx); }}>
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: SCHOOL_COLORS[idx] }} />
                <span className="font-mono text-[11px] truncate" style={{ color: 'rgba(255,255,255,0.65)' }}>{name}</span>
                <span className="font-mono text-[10px] ml-auto shrink-0" style={{ color: 'rgba(255,255,255,0.35)' }}>{schoolCounts[idx] || 0}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Data mode badge */}
      <div className="absolute bottom-[32px] right-[300px] z-20 pointer-events-none">
        <span className="font-mono text-[9px] tracking-[0.06em]" style={{ color: 'rgba(255,255,255,0.25)' }}>Data mode: keyword co-occurrence (not citation)</span>
      </div>

      {/* Node Detail Slide-in Panel */}
      {selectedNode && (
        <div className="absolute inset-0 z-50 flex justify-end"
             onClick={(e) => { if (e.target === e.currentTarget) setSelectedNode(null); }}>
          <div className="h-full overflow-y-auto border-l border-white/10"
               style={{ width: 420, maxWidth: '90vw',
                        background: 'rgba(0,0,0,0.85)',
                        backdropFilter: 'blur(12px)',
                        animation: 'slideIn 0.3s ease forwards' }}
               onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setSelectedNode(null)}
                    className="absolute top-4 right-4 text-white/50 hover:text-white text-xl z-10"
                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}>×</button>
            <div className="p-6 pt-10">
              <h2 className="font-serif text-[22px] text-white leading-snug">{selectedNode.title}</h2>
              <p className="font-mono text-[11px] text-white/60 mt-3">{selectedNode.authors}</p>
              <p className="font-mono text-[11px] text-[#D4A853] mt-2">
                {selectedNode.year} · {selectedNode.journal} · {(selectedNode.citations || 0).toLocaleString()} citations
              </p>
              {selectedNode.abstract && (
                <div className="mt-5 overflow-y-auto" style={{ maxHeight: 300 }}>
                  <p className="font-mono text-[12px] text-white/80 leading-relaxed">{selectedNode.abstract}</p>
                </div>
              )}
              {selectedNode.keywords?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-5">
                  {selectedNode.keywords.map((kw: string) => (
                    <span key={kw}
                          className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-white/10 text-white/70"
                          style={{ backgroundColor: `${SCHOOL_COLORS[selectedNode.community]}20` }}>
                      {kw}
                    </span>
                  ))}
                </div>
              )}
              <a href={selectedNode.link_url
                       || (selectedNode.doi ? `https://doi.org/${selectedNode.doi}` : `https://scholar.google.com/scholar?q=${encodeURIComponent(selectedNode.title + ' ' + getFirstAuthor(selectedNode.authors || ''))}`)}
                 target="_blank" rel="noopener noreferrer"
                 className="inline-block mt-6 px-4 py-2 rounded-full font-mono text-[10px] uppercase border border-[#D4A853] text-[#D4A853] hover:bg-[#D4A853]/20">
                Open paper
              </a>
            </div>
          </div>
        </div>
      )}
      {/* Distance = relatedness chip */}
      <div className="absolute z-20" style={{ bottom: '60px', left: '50%', transform: 'translateX(-50%)' }}
           onMouseEnter={() => setShowDistTip(true)} onMouseLeave={() => setShowDistTip(false)}>
        <div className="font-mono text-[10px] px-3 py-1.5 rounded-full cursor-default flex items-center gap-1.5"
             style={{ background: 'rgba(10,10,20,0.5)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.55)' }}>
          <span>↔ distance = relatedness</span><span style={{ opacity: 0.5 }}>ⓘ</span>
        </div>
        {showDistTip && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 font-mono text-[10px] rounded-lg px-3 py-2.5 z-50"
               style={{ width: 320, background: 'rgba(10,10,20,0.94)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.72)', lineHeight: 1.5 }}>
            Line length encodes <span style={{ color: '#D4A853' }}>Association Strength</span> — the relatedness measure used by VOSviewer. Two papers sit closer when they share more keywords <i>relative to each paper's total keyword activity</i>. Shorter line = stronger relationship.
          </div>
        )}
      </div>
      <style>{`@keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`}</style>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Data normalization helper                                          */
/* ------------------------------------------------------------------ */
function normalizeData(rawData: NetworkData): NetworkData {
  return {
    nodes: rawData.nodes.map(n => ({
      ...n,
      authors: typeof n.authors === 'string' ? n.authors : (n.authors as any).join(', '),
      link_url: n.link_url || (n.doi && `https://doi.org/${n.doi}`) || undefined,
      link_type: n.link_type || (n.doi ? 'doi' : undefined),
    })),
    links: rawData.links,
  };
}
