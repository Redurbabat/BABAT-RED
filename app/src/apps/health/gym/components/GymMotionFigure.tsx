import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { GymAnimation } from "../data/uebungen";

interface GymMotionFigureProps {
  type: GymAnimation;
  isPlaying?: boolean;
  className?: string;
}

export function GymMotionFigure({
  type,
  isPlaying = true,
  className = ''
}: GymMotionFigureProps) {
  const [frame, setFrame] = useState(0);
  const reducedMotion = useReducedMotion();

  // Smooth movement loop driven by requestAnimationFrame or timer
  useEffect(() => {
    if (!isPlaying || reducedMotion) {
      setFrame(0.58);
      return;
    }

    let active = true;
    let animationFrame = 0;
    const loop = (time: number) => {
      if (!active) return;
      // Cycle frame value between 0 and 1 using sine wave for perfect physical ease-in-out
      const f = (Math.sin(time * 0.003) + 1) / 2;
      setFrame(f);
      animationFrame = requestAnimationFrame(loop);
    };

    animationFrame = requestAnimationFrame(loop);
    return () => {
      active = false;
      cancelAnimationFrame(animationFrame);
    };
  }, [isPlaying, reducedMotion]);

  const color = '#d6b36a';
  const secondary = '#7da9a1';

  // Render skeletal joint-based procedural vector figures based on movement category
  const renderIllustration = () => {
    const f = frame; // value 0 to 1

    switch (type) {
      case 'push': {
        // Bench Press: Barbell raises and lowers, chest expands/contracts, arms flex
        const barY = 95 - f * 45; // barbell movement
        const handY = barY;
        const elbowY = 125 - f * 20;
        const elbowXLeft = 60 - f * 10;
        const elbowXRight = 140 + f * 10;

        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* Flat Bench */}
            <line x1="30" y1="140" x2="170" y2="140" stroke="rgba(255,255,255,0.15)" strokeWidth="6" strokeLinecap="round" />
            <line x1="50" y1="140" x2="50" y2="170" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
            <line x1="150" y1="140" x2="150" y2="170" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />

            {/* Torso/Body (lying down) */}
            <path d="M 60,132 L 140,132" stroke="rgba(255,255,255,0.3)" strokeWidth="12" strokeLinecap="round" />
            {/* Head */}
            <circle cx="150" cy="130" r="10" fill="rgba(255,255,255,0.4)" />

            {/* Left Arm */}
            <polyline
              points={`65,130 ${elbowXLeft},${elbowY} 50,${handY}`}
              fill="none"
              stroke={secondary}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Right Arm */}
            <polyline
              points={`135,130 ${elbowXRight},${elbowY} 150,${handY}`}
              fill="none"
              stroke={secondary}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Barbell Bar */}
            <line x1="30" y1={barY} x2="170" y2={barY} stroke="#ffffff" strokeWidth="3" />
            {/* Weights */}
            <rect x="20" y={barY - 15} width="10" height="30" rx="2" fill={color} filter="drop-shadow(0 0 6px rgba(0,240,255,0.5))" />
            <rect x="170" y={barY - 15} width="10" height="30" rx="2" fill={color} filter="drop-shadow(0 0 6px rgba(0,240,255,0.5))" />

            {/* Pulse Force Fields */}
            <circle cx="100" cy="132" r={15 + f * 10} fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="3 3" opacity={1 - f} />
          </svg>
        );
      }

      case 'pull': {
        // Lat Pulldown / Rowing: Arm raises, bar is pulled down, shoulder blades expand
        const barY = 50 + f * 45;
        const handY = barY;
        const elbowY = 50 + f * 55;
        const elbowXLeft = 65 - f * 15;
        const elbowXRight = 135 + f * 15;

        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* Pulldown Seat */}
            <path d="M 80,150 L 120,150" stroke="rgba(255,255,255,0.2)" strokeWidth="6" strokeLinecap="round" />
            <line x1="100" y1="150" x2="100" y2="180" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />

            {/* Pulley Column */}
            <line x1="100" y1="30" x2="100" y2="50" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
            {/* Cable */}
            <line x1="100" y1="30" x2="55" y2={barY} stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
            <line x1="100" y1="30" x2="145" y2={barY} stroke="rgba(255,255,255,0.4)" strokeWidth="1" />

            {/* Seated Body */}
            {/* Spine */}
            <path d="M 100,150 L 100,105" stroke="rgba(255,255,255,0.3)" strokeWidth="10" strokeLinecap="round" />
            {/* Head */}
            <circle cx="100" cy="90" r="10" fill="rgba(255,255,255,0.4)" />

            {/* Left Arm */}
            <polyline
              points={`90,105 ${elbowXLeft},${elbowY} 55,${handY}`}
              fill="none"
              stroke={secondary}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Right Arm */}
            <polyline
              points={`110,105 ${elbowXRight},${elbowY} 145,${handY}`}
              fill="none"
              stroke={secondary}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Pulldown Bar */}
            <line x1="45" y1={barY} x2="155" y2={barY} stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
            <circle cx="45" cy={barY} r="3" fill={color} />
            <circle cx="155" cy={barY} r="3" fill={color} />

            {/* Squeezed Back indicator */}
            <path
              d="M 90,115 Q 100,118 110,115"
              fill="none"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
              opacity={f}
              filter="drop-shadow(0 0 3px rgba(0,240,255,0.5))"
            />
          </svg>
        );
      }

      case 'squat': {
        // Squat: Hips go down, knees bend forward, barbell on neck
        const hipY = 100 + f * 45;
        const kneeY = 145;
        const kneeX = 85 + f * 20;
        const ankleX = 90;
        const ankleY = 175;

        // Barbell stays horizontal, lowering with body
        const barY = 55 + f * 42;

        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* Floor */}
            <line x1="30" y1="180" x2="170" y2="180" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />

            {/* Lower Body Skeletal Chain */}
            {/* Torso/Spine */}
            <line x1="105" y1={barY + 5} x2="100" y2={hipY} stroke="rgba(255,255,255,0.4)" strokeWidth="8" strokeLinecap="round" />
            {/* Thigh (Hip to Knee) */}
            <line x1="100" y1={hipY} x2={kneeX} y2={kneeY} stroke={secondary} strokeWidth="5" strokeLinecap="round" />
            {/* Shin (Knee to Ankle) */}
            <line x1={kneeX} y1={kneeY} x2={ankleX} y2={ankleY} stroke={color} strokeWidth="5" strokeLinecap="round" />
            {/* Foot */}
            <line x1={ankleX} y1={ankleY} x2={ankleX - 12} y2={ankleY + 4} stroke="rgba(255,255,255,0.3)" strokeWidth="5" strokeLinecap="round" />

            {/* Head (tilted slightly up) */}
            <circle cx="107" cy={barY - 10} r="9" fill="rgba(255,255,255,0.4)" />

            {/* Barbell Bar (supported on upper traps) */}
            <line x1="45" y1={barY} x2="155" y2={barY} stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
            <circle cx="45" cy={barY} r="10" fill={color} filter="drop-shadow(0 0 5px rgba(0,240,255,0.4))" />
            <circle cx="155" cy={barY} r="10" fill={color} filter="drop-shadow(0 0 5px rgba(0,240,255,0.4))" />

            {/* Muscle load indicators (Quads) */}
            <path
              d={`M ${kneeX + 5},${kneeY - 15} Q ${kneeX + 15},${(hipY + kneeY)/2} ${100 + 5},${hipY - 5}`}
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              opacity={f}
            />
          </svg>
        );
      }

      case 'hinge': {
        // Deadlift/Hinge: Hips push back, back remains flat, bar is pulled from floor to knee
        const hipX = 80 - f * 25;
        const hipY = 110 + f * 20;
        const kneeX = 100 - f * 8;
        const kneeY = 150;
        const barY = 155 - f * 60;
        const barX = 115;

        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* Floor */}
            <line x1="30" y1="180" x2="170" y2="180" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />

            {/* Legs */}
            {/* Foot to Ankle to Knee */}
            <line x1="110" y1="175" x2={kneeX} y2={kneeY} stroke="rgba(255,255,255,0.3)" strokeWidth="4" />
            {/* Knee to Hip */}
            <line x1={kneeX} y1={kneeY} x2={hipX} y2={hipY} stroke={secondary} strokeWidth="5" />

            {/* Flat Back (Hip to Shoulder) */}
            <line x1={hipX} y1={hipY} x2={hipX + 35 + f * 15} y2={hipY - 50 + f * 35} stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />

            {/* Head */}
            <circle cx={hipX + 45 + f * 15} cy={hipY - 60 + f * 35} r="9" fill="rgba(255,255,255,0.4)" />

            {/* Arms (Shoulder to bar) */}
            <line x1={hipX + 35 + f * 15} y1={hipY - 50 + f * 35} x2={barX} y2={barY} stroke={secondary} strokeWidth="3" />

            {/* Barbell */}
            <circle cx={barX} cy={barY} r="10" fill={color} filter="drop-shadow(0 0 6px rgba(0,240,255,0.5))" />
            <line x1={barX - 20} y1={barY} x2={barX + 20} y2={barY} stroke="#ffffff" strokeWidth="2.5" />

            {/* Energy Arrows */}
            <path d={`M ${hipX - 10},${hipY} Q ${hipX - 25},${hipY - 20} ${hipX - 10},${hipY - 40}`} fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="3 3" opacity={f} />
          </svg>
        );
      }

      case 'press': {
        // Overhead Shoulder Press: Standing, pushing barbell from chin to overhead lock
        const barY = 95 - f * 60;
        const elbowY = 125 - f * 55;
        const elbowXLeft = 70 - f * 10;
        const elbowXRight = 130 + f * 10;

        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* Floor */}
            <line x1="30" y1="180" x2="170" y2="180" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />

            {/* Torso & Legs */}
            <line x1="100" y1="180" x2="100" y2="125" stroke="rgba(255,255,255,0.3)" strokeWidth="6" strokeLinecap="round" />
            <circle cx="100" cy="110" r="10" fill="rgba(255,255,255,0.4)" />

            {/* Left Arm */}
            <polyline
              points={`90,120 ${elbowXLeft},${elbowY} 75,${barY}`}
              fill="none"
              stroke={secondary}
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Right Arm */}
            <polyline
              points={`110,120 ${elbowXRight},${elbowY} 125,${barY}`}
              fill="none"
              stroke={secondary}
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Barbell */}
            <line x1="45" y1={barY} x2="155" y2={barY} stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
            <circle cx="45" cy={barY} r="8" fill={color} filter="drop-shadow(0 0 5px rgba(0,240,255,0.5))" />
            <circle cx="155" cy={barY} r="8" fill={color} filter="drop-shadow(0 0 5px rgba(0,240,255,0.5))" />

            {/* Deltoid Glow circles */}
            <circle cx="85" cy="120" r={4 + f * 5} fill={color} opacity={f * 0.7} />
            <circle cx="115" cy="120" r={4 + f * 5} fill={color} opacity={f * 0.7} />
          </svg>
        );
      }

      case 'curl': {
        // Bicep Curl: Elbow fixed at side, forearm pivots upwards 140 to 40 deg
        const handAngle = Math.PI - (0.3 + f * 1.5);
        const handX = 100 + Math.cos(handAngle) * 45;
        const handY = 120 + Math.sin(handAngle) * 45;

        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* Body */}
            <line x1="75" y1="170" x2="75" y2="90" stroke="rgba(255,255,255,0.25)" strokeWidth="8" strokeLinecap="round" />
            <circle cx="75" cy="72" r="10" fill="rgba(255,255,255,0.3)" />

            {/* Upper Arm (Shoulder 75,95 to Elbow 100,120) - STAYS STILL */}
            <line x1="75" y1="95" x2="100" y2="120" stroke={secondary} strokeWidth="5" strokeLinecap="round" />

            {/* Forearm (Elbow to Hand) - MOVES */}
            <line x1="100" y1="120" x2={handX} y2={handY} stroke={color} strokeWidth="5" strokeLinecap="round" />

            {/* Dumbbell in hand */}
            <line x1={handX - 12} y1={handY - 12} x2={handX + 12} y2={handY + 12} stroke="#ffffff" strokeWidth="4" />
            <circle cx={handX - 12} cy={handY - 12} r="5" fill={color} filter="drop-shadow(0 0 4px rgba(0,240,255,0.4))" />
            <circle cx={handX + 12} cy={handY + 12} r="5" fill={color} filter="drop-shadow(0 0 4px rgba(0,240,255,0.4))" />

            {/* Bicep Peak Bubble */}
            <circle cx="86" cy="105" r={2 + f * 6} fill={color} opacity={f} />
          </svg>
        );
      }

      case 'crunch': {
        // Crunch: Lying down with knees bent, head and shoulders curl upwards
        const crunchX = 120 - f * 12;
        const crunchY = 128 - f * 15;

        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* Mat */}
            <line x1="30" y1="150" x2="170" y2="150" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />

            {/* Hip (fixed on mat) */}
            <circle cx="90" cy="140" r="5" fill="rgba(255,255,255,0.4)" />

            {/* Legs (bent position) */}
            <polyline points="90,140 60,110 35,145" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="5" strokeLinecap="round" />

            {/* Spine curling up */}
            <line x1="90" y1="140" x2={crunchX} y2={crunchY} stroke={secondary} strokeWidth="6" strokeLinecap="round" />
            {/* Head */}
            <circle cx={crunchX + 12} cy={crunchY - 12} r="9" fill="rgba(255,255,255,0.4)" />

            {/* Hands (cradling head) */}
            <line x1={crunchX} y1={crunchY - 5} x2={crunchX + 15} y2={crunchY - 15} stroke={color} strokeWidth="3.5" strokeLinecap="round" />

            {/* Abs contraction energy lines */}
            <path
              d="M 98,135 Q 110,132 108,142"
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              opacity={f}
              filter="drop-shadow(0 0 4px rgba(0,240,255,0.5))"
            />
          </svg>
        );
      }

      case 'plank': {
        // Static plank posture with glowing muscle highlights pulsing
        const pulseSize = 2 + frame * 3;

        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* Floor */}
            <line x1="30" y1="150" x2="170" y2="150" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />

            {/* Toes (140, 146) */}
            <circle cx="140" cy="146" r="3" fill="rgba(255,255,255,0.4)" />

            {/* Forearm resting (55, 146 to 70, 146) & arm up (70, 146 to 65, 120) */}
            <polyline points="55,146 70,146 65,120" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="4" strokeLinecap="round" />

            {/* Rigid Body Line (Ankle 140,140 to Hip 100,123 to Shoulder 65,120) */}
            <polyline points="140,140 100,123 65,120" fill="none" stroke={secondary} strokeWidth="6" strokeLinecap="round" />

            {/* Head */}
            <circle cx="55" cy="112" r="8" fill="rgba(255,255,255,0.4)" />

            {/* Glowing Core Zone (Plank tension) */}
            <rect x="80" y="115" width="30" height="15" rx="5" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="95" cy="122" r={pulseSize} fill={color} filter="drop-shadow(0 0 5px rgba(0,240,255,0.6))" />
            <circle cx="85" cy="121" r={pulseSize * 0.7} fill={color} />
            <circle cx="105" cy="123" r={pulseSize * 0.7} fill={color} />
          </svg>
        );
      }

      case 'lunges': {
        // Lunges: Front leg stepping and bending, back knee lowering
        const frontKneeX = 65 - f * 12;
        const frontKneeY = 145 + f * 15;
        const hipY = 100 + f * 25;
        const backKneeX = 110 + f * 12;
        const backKneeY = 125 + f * 35;

        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* Floor */}
            <line x1="30" y1="180" x2="170" y2="180" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />

            {/* Torso */}
            <line x1="90" y1={hipY} x2="90" y2={hipY - 45} stroke="rgba(255,255,255,0.3)" strokeWidth="7" strokeLinecap="round" />
            <circle cx="90" cy={hipY - 55} r="9" fill="rgba(255,255,255,0.4)" />

            {/* Front Leg (Hip 90,hipY -> Knee frontKneeX,frontKneeY -> Foot 45,175) */}
            <polyline
              points={`90,${hipY} ${frontKneeX},${frontKneeY} 45,175`}
              fill="none"
              stroke={color}
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Back Leg (Hip 90,hipY -> Knee backKneeX,backKneeY -> Foot 140,175) */}
            <polyline
              points={`90,${hipY} ${backKneeX},${backKneeY} 135,175`}
              fill="none"
              stroke={secondary}
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Weights in hands */}
            <line x1="80" y1={hipY - 15} x2="80" y2={hipY + 15} stroke="#ffffff" strokeWidth="2.5" />
            <circle cx="80" cy={hipY - 15} r="4" fill={color} />
            <circle cx="80" cy={hipY + 15} r="4" fill={color} />
          </svg>
        );
      }

      case 'raise': {
        // Leg Raises / Extensions: Sitting, knee bent to fully extended leg raises
        const footAngle = - (f * 1.4); // 0 to -1.4 rad
        const footX = 100 + Math.cos(footAngle) * 50;
        const footY = 125 + Math.sin(footAngle) * 50;

        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            {/* Bench Chair */}
            <polyline points="50,125 100,125 100,165" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="5" strokeLinecap="round" />

            {/* Torso sitting */}
            <line x1="60" y1="125" x2="60" y2="70" stroke="rgba(255,255,255,0.3)" strokeWidth="7" strokeLinecap="round" />
            <circle cx="60" cy="55" r="9" fill="rgba(255,255,255,0.4)" />

            {/* Thigh (Hip 60,125 to Knee 100,125) */}
            <line x1="60" y1="125" x2="100" y2="125" stroke={secondary} strokeWidth="5" strokeLinecap="round" />

            {/* Moving Shin (Knee 100,125 to Foot footX,footY) */}
            <line x1="100" y1="125" x2={footX} y2={footY} stroke={color} strokeWidth="5" strokeLinecap="round" />

            {/* Quad Glow path */}
            <path d={`M 70,121 Q 85,112 100,121`} fill="none" stroke={color} strokeWidth="3" opacity={f} />
            <circle cx={footX} cy={footY} r="4" fill="#ffffff" filter="drop-shadow(0 0 3px rgba(255,255,255,0.8))" />
          </svg>
        );
      }

      default:
        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <circle cx="100" cy="100" r="40" fill="none" stroke={color} strokeWidth="2" />
          </svg>
        );
    }
  };

  return (
    <div className={`gym-motion-figure ${className}`}>
      {renderIllustration()}

      <div className="gym-motion-figure-grid" aria-hidden="true" />
    </div>
  );
}
