import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import type { GymUebung } from "../data/uebungen";

type Movement = "push" | "pull" | "squat" | "hinge" | "curl" | "raise" | "plank" | "carry";

function movementFor(id: string): Movement {
  if (["bankdruecken", "liegestuetz", "schraegbank", "dips", "schulterdruecken", "brustpresse"].includes(id)) return "push";
  if (["klimmzug", "rudern_lh", "latzug", "facepull", "pullover", "kabelrudern"].includes(id)) return "pull";
  if (["kniebeuge", "goblet", "beinpresse", "ausfallschritt", "bulgarian", "burpees", "sissy_squat"].includes(id)) return "squat";
  if (["kreuzheben", "rdl", "good_morning", "kbswing", "hyperextension", "beincurl"].includes(id)) return "hinge";
  if (["bizepscurl", "hammercurl", "preacher_curl", "concentration_curl"].includes(id)) return "curl";
  if (["seitheben", "shrugs", "reverse_fly", "frontheben", "wadenheben"].includes(id)) return "raise";
  if (["plank", "seitplank", "dead_bug", "ab_rollout"].includes(id)) return "plank";
  return "carry";
}

function MotionFigure({ movement }: { movement: Movement }) {
  const figure = useRef<Group>(null);
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);

  useFrame(({ clock }) => {
    const wave = Math.sin(clock.elapsedTime * 2.2);
    if (!figure.current || !leftArm.current || !rightArm.current || !leftLeg.current || !rightLeg.current) return;

    figure.current.rotation.x = 0;
    figure.current.position.y = 0;
    leftArm.current.rotation.x = 0.15;
    rightArm.current.rotation.x = 0.15;
    leftLeg.current.rotation.x = 0;
    rightLeg.current.rotation.x = 0;

    if (movement === "squat") {
      figure.current.position.y = -0.14 + wave * 0.1;
      leftLeg.current.rotation.x = -0.55 - wave * 0.26;
      rightLeg.current.rotation.x = -0.55 - wave * 0.26;
    } else if (movement === "hinge") {
      figure.current.rotation.x = -0.38 - wave * 0.14;
      leftArm.current.rotation.x = 0.45;
      rightArm.current.rotation.x = 0.45;
    } else if (movement === "curl") {
      leftArm.current.rotation.x = -0.95 - wave * 0.38;
      rightArm.current.rotation.x = -0.95 - wave * 0.38;
    } else if (movement === "raise") {
      leftArm.current.rotation.z = 0.6 + wave * 0.3;
      rightArm.current.rotation.z = -0.6 - wave * 0.3;
    } else if (movement === "push" || movement === "pull") {
      leftArm.current.rotation.x = -0.7 - wave * 0.3;
      rightArm.current.rotation.x = -0.7 - wave * 0.3;
    } else if (movement === "plank") {
      figure.current.rotation.z = Math.PI / 2;
      figure.current.position.y = -0.42;
    } else {
      leftArm.current.rotation.x = wave * 0.28;
      rightArm.current.rotation.x = -wave * 0.28;
    }
  });

  return (
    <group ref={figure} position={[0, -0.75, 0]} rotation={[0, -0.22, 0]}>
      <mesh position={[0, 1.42, 0]} castShadow><sphereGeometry args={[0.2, 20, 20]} /><meshStandardMaterial color="#daf9ff" roughness={0.34} metalness={0.18} /></mesh>
      <mesh position={[0, 0.78, 0]} castShadow><capsuleGeometry args={[0.25, 0.72, 8, 12]} /><meshStandardMaterial color="#7ee1ec" roughness={0.3} metalness={0.24} /></mesh>
      <group ref={leftArm} position={[-0.34, 1.05, 0]}><mesh position={[0, -0.34, 0]} castShadow><capsuleGeometry args={[0.09, 0.55, 8, 10]} /><meshStandardMaterial color="#9af0f5" /></mesh></group>
      <group ref={rightArm} position={[0.34, 1.05, 0]}><mesh position={[0, -0.34, 0]} castShadow><capsuleGeometry args={[0.09, 0.55, 8, 10]} /><meshStandardMaterial color="#9af0f5" /></mesh></group>
      <group ref={leftLeg} position={[-0.14, 0.34, 0]}><mesh position={[0, -0.4, 0]} castShadow><capsuleGeometry args={[0.12, 0.72, 8, 10]} /><meshStandardMaterial color="#6dc7d5" /></mesh></group>
      <group ref={rightLeg} position={[0.14, 0.34, 0]}><mesh position={[0, -0.4, 0]} castShadow><capsuleGeometry args={[0.12, 0.72, 8, 10]} /><meshStandardMaterial color="#6dc7d5" /></mesh></group>
      <mesh position={[0, 1.62, 0.08]}><boxGeometry args={[1.12, 0.035, 0.035]} /><meshStandardMaterial color="#ffd37a" emissive="#9f5f12" emissiveIntensity={1.7} /></mesh>
    </group>
  );
}

export function GymExerciseScene({ exercise }: { exercise: GymUebung }) {
  const movement = useMemo(() => movementFor(exercise.id), [exercise.id]);

  return (
    <div className="gym-scene gym-scene-three" role="img" aria-label={`Interaktives 3D-Bewegungsmodell für ${exercise.name}`}>
      <div className="gym-scene-canvas" aria-hidden="true">
        <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 0.35, 5.1], fov: 38 }}>
          <color attach="background" args={["#080b11"]} />
          <ambientLight intensity={1.7} />
          <directionalLight position={[3, 4, 4]} intensity={3.2} castShadow color="#d9fbff" />
          <pointLight position={[-3, 1, 2]} intensity={14} color="#ff5c7a" distance={7} />
          <MotionFigure movement={movement} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.26, 0]} receiveShadow><planeGeometry args={[12, 12]} /><meshStandardMaterial color="#0c1119" roughness={0.8} metalness={0.05} /></mesh>
          <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 2.7} maxPolarAngle={Math.PI / 1.8} autoRotate autoRotateSpeed={0.5} />
        </Canvas>
      </div>
      <div className="gym-scene-caption">
        <span className="gym-scene-live-dot" />
        <span>3D-Ansicht: ziehen zum Drehen</span>
      </div>
      <div className="gym-scene-muscles">
        {exercise.muskeln.slice(0, 3).map((muscle) => <span key={muscle}>{muscle}</span>)}
      </div>
    </div>
  );
}
