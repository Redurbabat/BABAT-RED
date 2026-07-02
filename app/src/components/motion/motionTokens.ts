import type { Variants } from "motion/react";

export const premiumEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const pageVariants: Variants = {
  initial: {
    opacity: 0,
    y: 14,
    filter: "blur(10px)",
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.42, ease: premiumEase },
  },
  exit: {
    opacity: 0,
    y: -8,
    filter: "blur(8px)",
    transition: { duration: 0.2, ease: premiumEase },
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
