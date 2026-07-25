import type { Variants } from "motion/react";

export const premiumEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* Nachtschicht Block 4 (A2: Übergänge 150–300 ms, dezent): Seitenwechsel von
 * 420 ms auf 240 ms gestrafft, Blur reduziert — fühlt sich am Handy spürbar
 * schneller an, bleibt aber weich (premiumEase). */
export const pageVariants: Variants = {
  initial: {
    opacity: 0,
    y: 10,
    filter: "blur(6px)",
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.24, ease: premiumEase },
    // Auch blur(0px) erzeugt einen Containing Block und verschiebt dadurch
    // position:fixed-Navigationen in Modulen. Nach der Einblendung muss der
    // Filter deshalb wirklich verschwinden.
    transitionEnd: { filter: "none" },
  },
  exit: {
    opacity: 0,
    y: -6,
    filter: "blur(4px)",
    transition: { duration: 0.16, ease: premiumEase },
  },
};

export const cardHover = {
  y: -3,
  scale: 1.01,
  boxShadow: "0 18px 60px rgba(0, 0, 0, 0.24)",
  transition: { duration: 0.18, ease: premiumEase },
};

export const navHover = {
  x: 3,
  transition: { duration: 0.14, ease: premiumEase },
};

export const spaceSwitchVariants: Variants = {
  initial: { opacity: 0, scale: 0.96, y: -6 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.28, ease: premiumEase },
  },
};

export const circuitPulseVariants: Variants = {
  initial: { pathLength: 0, opacity: 0.2 },
  animate: {
    pathLength: [0.08, 1, 0.08],
    opacity: [0.3, 1, 0.3],
    transition: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
  },
};
