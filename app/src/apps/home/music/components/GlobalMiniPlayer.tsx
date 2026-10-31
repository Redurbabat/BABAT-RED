import { lazy, Suspense, useEffect, useState } from "react";
import { hasMusicActivity, MUSIC_ACTIVITY_EVENT } from "../services/musicActivity";

const MiniPlayer = lazy(() => import("./MiniPlayer").then(module => ({ default: module.MiniPlayer })));

/** Keep engines and controls out of the startup path of a silent session. */
export function GlobalMiniPlayer() {
  const [enabled, setEnabled] = useState(hasMusicActivity);
  useEffect(() => {
    const enable = () => setEnabled(true);
    window.addEventListener(MUSIC_ACTIVITY_EVENT, enable);
    // An engine can start between render and subscribing (including a lazy route).
    if (hasMusicActivity()) enable();
    return () => window.removeEventListener(MUSIC_ACTIVITY_EVENT, enable);
  }, []);
  return enabled ? <Suspense fallback={null}><MiniPlayer /></Suspense> : null;
}
