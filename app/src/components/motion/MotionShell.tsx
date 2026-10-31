import type { HTMLMotionProps, Variants } from "motion/react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";
import type { ReactNode } from "react";
import { cardHover, navHover, pageVariants, spaceSwitchVariants } from "./motionTokens";

export function MotionPage({ motionKey, children }: { motionKey: string; children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const variants: Variants = reduceMotion
    ? {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        exit: { opacity: 1 },
      }
    : pageVariants;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={motionKey}
        className="motion-page"
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function MotionCard({ children, ...props }: HTMLMotionProps<"div">) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      {...props}
      whileHover={reduceMotion ? undefined : cardHover}
      whileTap={reduceMotion ? undefined : { scale: 0.99 }}
    >
      {children}
    </motion.div>
  );
}

export function MotionNavButton({ children, ...props }: HTMLMotionProps<"button">) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      {...props}
      whileHover={reduceMotion ? undefined : navHover}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
    >
      {children}
    </motion.button>
  );
}

export function SpaceSwitchPulse({ activeLabel }: { activeLabel: string }) {
  return (
    <motion.div
      className="motion-space-pulse"
      variants={spaceSwitchVariants}
      initial="initial"
      animate="animate"
    >
      <span className="motion-space-dot" />
      <span>{activeLabel}</span>
    </motion.div>
  );
}
