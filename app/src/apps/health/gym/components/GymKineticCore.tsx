import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  adaptiveCanvasDprForBrowser,
  browserAdaptiveSignals,
  isConstrainedExperience,
} from "../../../../settings/adaptiveExperience";
import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer,
} from "three";

const GOLD = 0xd6b36a;
const COLD = 0x7da9a1;

function helixGeometry(offset: number) {
  const positions: number[] = [];
  for (let index = 0; index < 160; index += 1) {
    const progress = index / 159;
    const angle = progress * Math.PI * 9 + offset;
    const radius = 0.72 + Math.sin(angle * 2) * 0.08;
    positions.push(Math.cos(angle) * radius, (progress - 0.5) * 3.35, Math.sin(angle) * radius);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  return geometry;
}

function bridgeGeometry() {
  const positions: number[] = [];
  for (let index = 0; index < 160; index += 5) {
    const progress = index / 159;
    const angle = progress * Math.PI * 9;
    const radius = 0.72 + Math.sin(angle * 2) * 0.08;
    positions.push(
      Math.cos(angle) * radius,
      (progress - 0.5) * 3.35,
      Math.sin(angle) * radius,
      Math.cos(angle + Math.PI) * radius,
      (progress - 0.5) * 3.35,
      Math.sin(angle + Math.PI) * radius,
    );
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  return geometry;
}

function orbitGeometry() {
  const positions: number[] = [];
  const amount = 190;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let index = 0; index < amount; index += 1) {
    const y = 1 - (index / (amount - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = goldenAngle * index;
    positions.push(Math.cos(theta) * radius * 1.62, y * 1.62, Math.sin(theta) * radius * 1.62);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  return geometry;
}

export function GymKineticCore() {
  const hostRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [webGlReady, setWebGlReady] = useState(true);
  const constrained = isConstrainedExperience(browserAdaptiveSignals());

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (constrained) {
      setWebGlReady(false);
      return;
    }

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      setWebGlReady(false);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(adaptiveCanvasDprForBrowser(1.75));
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.prepend(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 6.6);
    const core = new Group();
    core.rotation.x = -0.12;
    scene.add(core);

    const goldGeometry = helixGeometry(0);
    const coldGeometry = helixGeometry(Math.PI);
    const linksGeometry = bridgeGeometry();
    const shellGeometry = orbitGeometry();
    const goldMaterial = new PointsMaterial({ color: GOLD, size: 0.055, transparent: true, opacity: 0.94, blending: AdditiveBlending, depthWrite: false });
    const coldMaterial = new PointsMaterial({ color: COLD, size: 0.046, transparent: true, opacity: 0.78, blending: AdditiveBlending, depthWrite: false });
    const shellMaterial = new PointsMaterial({ color: 0xe8e2d5, size: 0.022, transparent: true, opacity: 0.3, depthWrite: false });
    const linksMaterial = new LineBasicMaterial({ color: 0xc6b07d, transparent: true, opacity: 0.18, blending: AdditiveBlending });
    core.add(
      new Points(goldGeometry, goldMaterial),
      new Points(coldGeometry, coldMaterial),
      new Points(shellGeometry, shellMaterial),
      new LineSegments(linksGeometry, linksMaterial),
    );

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      const bounds = host.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5) * 0.65;
      pointer.y = ((event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5) * 0.38;
    };
    const onPointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);

    const resize = () => {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    let frame = 0;
    const render = (time = 0) => {
      if (!reducedMotion) {
        core.rotation.y = time * 0.00017 + pointer.x;
        core.rotation.x += (pointer.y - core.rotation.x) * 0.035;
        core.scale.setScalar(1 + Math.sin(time * 0.0011) * 0.025);
      } else {
        core.rotation.y = 0.6;
      }
      renderer.render(scene, camera);
      if (!reducedMotion) frame = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      goldGeometry.dispose();
      coldGeometry.dispose();
      linksGeometry.dispose();
      shellGeometry.dispose();
      goldMaterial.dispose();
      coldMaterial.dispose();
      shellMaterial.dispose();
      linksMaterial.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [constrained, reducedMotion]);

  return (
    <div className="gym-kinetic-core" ref={hostRef} data-webgl={webGlReady ? "ready" : "fallback"}>
      <div className="gym-kinetic-fallback" aria-hidden="true" />
      <div className="gym-kinetic-hud">
        <span><i /> KINETIC CORE</span>
        <strong>{webGlReady ? "ONLINE" : "STATIC"}</strong>
      </div>
      <p>Bewegen zum Rotieren · biomechanische Trainingsmatrix</p>
    </div>
  );
}
