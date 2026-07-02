# BABAT RED Animation System

## Decision

BABAT RED currently has a live Vanilla app at the repository root and a parallel React/Vite app in `app/`. Motion is integrated only into the React app for now. This avoids a risky migration of the live root app.

Motion is the current package name for the library formerly known as Framer Motion. Use `motion/react` imports in React code.

## Files

- `app/src/components/motion/motionTokens.ts`: shared easing, page variants, card hover, nav hover, and circuit pulse variants.
- `app/src/components/motion/MotionShell.tsx`: reusable page transition, animated cards, animated nav buttons, and active-space pulse.
- `app/src/components/motion/PremiumMotionMockups.tsx`: first visible Finance and Learning motion mockups.
- `app/src/index.css`: styling for the motion layer.

## Rules

- Use Motion for app-level transitions, space switching, gesture feedback, and stateful premium interactions.
- Keep simple one-off color changes in CSS.
- Respect `prefers-reduced-motion` through Motion's `useReducedMotion`.
- Do not add heavy 3D or physics dependencies until a concrete feature needs them.
- Keep animation calm, technical, and purposeful.

## Current Visible Effects

- Page transition wrapper around active React views.
- Animated sidebar space buttons.
- Active-space pulse in the React content area.
- Hover/tap card motion.
- Finance and Learning motion cards with animated circuit paths.

## Later Path

When the React app becomes the main live app, route-level transitions can move from local tab state to router transitions. The same motion tokens should stay valid.
