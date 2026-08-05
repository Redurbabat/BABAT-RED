import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import {
  adaptiveCanvasDprForBrowser,
  browserAdaptiveSignals,
  isConstrainedExperience,
} from "../../../settings/adaptiveExperience";
import {
  AmbientLight,
  BufferGeometry,
  DirectionalLight,
  Fog,
  Group,
  IcosahedronGeometry,
  Line as ThreeLine,
  LineBasicMaterial,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  PointLight,
  Raycaster,
  Scene,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

export interface NexusSpaceSceneItem {
  id: string;
  label: string;
  accent: string;
}

const POSITIONS: [number, number, number][] = [
  [-3.45, 1.65, -0.2],
  [-1.25, 2.35, 0.25],
  [1.4, 2.1, -0.35],
  [3.55, 1.25, 0.15],
  [3.35, -1.5, -0.25],
  [1.15, -2.25, 0.3],
  [-1.55, -2.15, -0.15],
  [-3.65, -1.05, 0.2],
  [0.1, 3.05, -0.75],
];

interface RenderNode {
  id: string;
  phase: number;
  mesh: Mesh<OctahedronGeometry, MeshStandardMaterial>;
  ring: Mesh<TorusGeometry, MeshBasicMaterial>;
  line: ThreeLine<BufferGeometry, LineBasicMaterial>;
}

function addCore(root: Group) {
  const core = new Group();
  core.add(new Mesh(
    new IcosahedronGeometry(0.76, 2),
    new MeshStandardMaterial({
      color: "#d9e8f0",
      emissive: "#5fa9bb",
      emissiveIntensity: 0.35,
      metalness: 0.86,
      roughness: 0.2,
    }),
  ));

  const wire = new Mesh(
    new IcosahedronGeometry(0.76, 1),
    new MeshBasicMaterial({ color: "#9bd8e5", wireframe: true, transparent: true, opacity: 0.34 }),
  );
  wire.scale.setScalar(1.18);
  core.add(wire);
  core.add(new PointLight("#83cfde", 5, 6.5));
  root.add(core);
  return core;
}

function addOrbit(root: Group, radius: number, rotation: [number, number, number], opacity: number) {
  const orbit = new Mesh(
    new TorusGeometry(radius, 0.008, 8, radius > 3 ? 160 : 128),
    new MeshBasicMaterial({ color: radius > 3 ? "#394954" : "#50606d", transparent: true, opacity }),
  );
  orbit.rotation.set(...rotation);
  root.add(orbit);
}

function addNode(root: Group, item: NexusSpaceSceneItem, position: [number, number, number]): RenderNode {
  const line = new ThreeLine(
    new BufferGeometry().setFromPoints([new Vector3(0, 0, 0), new Vector3(...position)]),
    new LineBasicMaterial({ color: item.accent, transparent: true, opacity: 0.16 }),
  );
  root.add(line);

  const node = new Group();
  node.position.set(...position);
  const mesh = new Mesh(
    new OctahedronGeometry(0.3, 1),
    new MeshStandardMaterial({
      color: item.accent,
      emissive: item.accent,
      emissiveIntensity: 0.35,
      metalness: 0.78,
      roughness: 0.24,
    }),
  );
  mesh.userData.nexusId = item.id;
  node.add(mesh);

  const ring = new Mesh(
    new TorusGeometry(0.48, 0.012, 8, 64),
    new MeshBasicMaterial({ color: item.accent, transparent: true, opacity: 0.7 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.visible = false;
  node.add(ring);
  root.add(node);

  return { id: item.id, phase: position[0], mesh, ring, line };
}

function disposeScene(scene: Scene) {
  scene.traverse((object) => {
    const renderable = object as Mesh;
    renderable.geometry?.dispose();
    const materials = Array.isArray(renderable.material) ? renderable.material : [renderable.material];
    materials.filter(Boolean).forEach((material) => material.dispose());
  });
}

export default function NexusUniverse({
  spaces,
  activeId,
  onActivate,
  onSelect,
}: {
  spaces: NexusSpaceSceneItem[];
  activeId: string;
  onActivate: (id: string | null) => void;
  onSelect: (id: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeIdRef = useRef(activeId);
  const onActivateRef = useRef(onActivate);
  const onSelectRef = useRef(onSelect);
  const drawRef = useRef<() => void>(() => undefined);
  const reducedMotion = !!useReducedMotion();
  const [staticMode, setStaticMode] = useState(() => isConstrainedExperience(browserAdaptiveSignals()));

  useEffect(() => {
    activeIdRef.current = activeId;
    drawRef.current();
  }, [activeId]);

  useEffect(() => {
    onActivateRef.current = onActivate;
  }, [onActivate]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (staticMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setStaticMode(true);
      return;
    }
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(adaptiveCanvasDprForBrowser(1.25));

    const scene = new Scene();
    scene.fog = new Fog("#05070b", 9.5, 15);
    scene.add(new AmbientLight("#ffffff", 0.46));
    const keyLight = new DirectionalLight("#dceef3", 1.7);
    keyLight.position.set(4, 5, 7);
    scene.add(keyLight);
    const warmLight = new DirectionalLight("#c3a66e", 0.7);
    warmLight.position.set(-4, -2, 4);
    scene.add(warmLight);

    const camera = new PerspectiveCamera(45, 1, 0.1, 40);
    camera.position.set(0, 0, 10);

    const root = new Group();
    root.rotation.set(-0.08, 0.02, -0.06);
    scene.add(root);
    addOrbit(root, 2.15, [0.18, 0.04, 0], 0.42);
    addOrbit(root, 3.75, [-0.14, 0.18, 0.08], 0.34);
    const core = addCore(root);
    const nodes = spaces.slice(0, POSITIONS.length).map((item, index) => addNode(root, item, POSITIONS[index]!));
    const meshes = nodes.map((node) => node.mesh);

    const pointer = new Vector2();
    const cameraTarget = new Vector2();
    const raycaster = new Raycaster();
    let hoveredId: string | null = null;
    let elapsed = 0;
    let previousTime = 0;
    let frame = 0;
    let visible = true;

    const resize = () => {
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const renderFrame = (delta: number, animate: boolean) => {
      if (animate) {
        elapsed += delta;
        core.rotation.x += delta * 0.09;
        core.rotation.y += delta * 0.13;
        camera.position.x = MathUtils.lerp(camera.position.x, cameraTarget.x * 0.42, 1 - Math.exp(-delta * 2.2));
        camera.position.y = MathUtils.lerp(camera.position.y, cameraTarget.y * 0.24, 1 - Math.exp(-delta * 2.2));
      }
      camera.lookAt(0, 0, 0);

      nodes.forEach((node) => {
        const active = activeIdRef.current === node.id;
        if (animate) {
          node.mesh.rotation.x += delta * 0.12;
          node.mesh.rotation.y += delta * 0.2;
          node.mesh.position.y = Math.sin(elapsed * 0.72 + node.phase) * 0.055;
        }
        const scale = reducedMotion
          ? (active ? 1.42 : 1)
          : MathUtils.lerp(node.mesh.scale.x, active ? 1.42 : 1, 0.12);
        node.mesh.scale.setScalar(scale);
        node.mesh.material.emissiveIntensity = active ? 0.82 : 0.35;
        node.ring.visible = active;
        node.line.material.opacity = active ? 0.7 : 0.16;
      });

      renderer.render(scene, camera);
    };

    drawRef.current = () => renderFrame(0, false);
    const resizeObserver = new ResizeObserver(() => {
      resize();
      renderFrame(0, false);
    });
    resizeObserver.observe(canvas);
    resize();

    const hitTest = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      cameraTarget.copy(pointer);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(meshes, false)[0];
      return typeof hit?.object.userData.nexusId === "string" ? hit.object.userData.nexusId : null;
    };

    const updatePointer = (event: PointerEvent) => {
      const nextId = hitTest(event);
      if (nextId !== hoveredId) {
        hoveredId = nextId;
        canvas.style.cursor = nextId ? "pointer" : "";
        onActivateRef.current(nextId);
      }
    };

    const selectNode = (event: PointerEvent) => {
      const selectedId = hitTest(event);
      if (selectedId) onSelectRef.current(selectedId);
    };

    const leaveScene = () => {
      hoveredId = null;
      canvas.style.cursor = "";
      cameraTarget.set(0, 0);
      onActivateRef.current(null);
    };

    canvas.addEventListener("pointermove", updatePointer, { passive: true });
    canvas.addEventListener("pointerup", selectNode);
    canvas.addEventListener("pointerleave", leaveScene);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible && reducedMotion) renderFrame(0, false);
    });
    intersectionObserver.observe(canvas);

    const tick = (time: number) => {
      frame = window.requestAnimationFrame(tick);
      if (!visible) {
        previousTime = time;
        return;
      }
      const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
      previousTime = time;
      renderFrame(delta, true);
    };

    renderFrame(0, false);
    if (!reducedMotion) frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener("pointermove", updatePointer);
      canvas.removeEventListener("pointerup", selectNode);
      canvas.removeEventListener("pointerleave", leaveScene);
      canvas.style.cursor = "";
      drawRef.current = () => undefined;
      disposeScene(scene);
      renderer.dispose();
    };
  }, [reducedMotion, spaces, staticMode]);

  if (staticMode) {
    return (
      <div className="nexus-universe-fallback" role="group" aria-label="Bereichsuniversum in reduzierter Ansicht">
        <div className="nexus-universe-fallback-core" aria-hidden="true">RED</div>
        <div className="nexus-universe-fallback-grid">
          {spaces.map((space) => (
            <button
              key={space.id}
              type="button"
              className={space.id === activeId ? "active" : undefined}
              style={{ "--nexus-node-accent": space.accent } as CSSProperties}
              onFocus={() => onActivate(space.id)}
              onBlur={() => onActivate(null)}
              onPointerEnter={() => onActivate(space.id)}
              onPointerLeave={() => onActivate(null)}
              onClick={() => onSelect(space.id)}
            >
              <i aria-hidden="true" />
              <span>{space.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return <canvas ref={canvasRef} aria-hidden="true" />;
}
