import { motion } from "motion/react";
import { circuitPulseVariants } from "./motionTokens";

type MotionCardProps = {
  onClick?: () => void;
};

export function FinanceMotionCard({ onClick }: MotionCardProps) {
  return (
    <motion.button
      type="button"
      className="motion-showcase-card finance"
      onClick={onClick}
      whileHover={{ y: -4, rotateX: 2, rotateY: -2 }}
      whileTap={{ scale: 0.99 }}
    >
      <div className="motion-showcase-copy">
        <span>Finance OS</span>
        <strong>Cashflow cockpit</strong>
        <small>Budget, import, reports, targets</small>
      </div>
      <div className="finance-orbit" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <svg className="motion-circuit" viewBox="0 0 220 100" aria-hidden="true">
        <motion.path
          d="M12 70 H72 C92 70 88 30 112 30 H208"
          variants={circuitPulseVariants}
          initial="initial"
          animate="animate"
        />
        <motion.path
          d="M24 32 H62 L84 52 H132 L154 74 H204"
          variants={circuitPulseVariants}
          initial="initial"
          animate="animate"
          transition={{ delay: 0.45 }}
        />
      </svg>
    </motion.button>
  );
}

export function LearningMotionCard({ onClick }: MotionCardProps) {
  return (
    <motion.button
      type="button"
      className="motion-showcase-card learning"
      onClick={onClick}
      whileHover={{ y: -4, rotateX: -2, rotateY: 2 }}
      whileTap={{ scale: 0.99 }}
    >
      <div className="motion-showcase-copy">
        <span>Learning Space</span>
        <strong>Grade 6 trajectory</strong>
        <small>Electrician modules, exams, flashcards</small>
      </div>
      <div className="learning-grid" aria-hidden="true">
        {["L1", "N", "PE", "Q1", "M1", "NIV"].map((item, index) => (
          <motion.i
            key={item}
            animate={{ opacity: [0.35, 1, 0.35], y: [0, -3, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, delay: index * 0.16 }}
          >
            {item}
          </motion.i>
        ))}
      </div>
      <svg className="motion-circuit" viewBox="0 0 220 100" aria-hidden="true">
        <motion.path
          d="M18 24 H68 V72 H112 V42 H198"
          variants={circuitPulseVariants}
          initial="initial"
          animate="animate"
        />
        <motion.path
          d="M18 78 H54 V50 H92 V22 H170 L202 54"
          variants={circuitPulseVariants}
          initial="initial"
          animate="animate"
          transition={{ delay: 0.35 }}
        />
      </svg>
    </motion.button>
  );
}
