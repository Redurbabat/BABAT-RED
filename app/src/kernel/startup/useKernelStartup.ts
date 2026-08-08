import { useSyncExternalStore } from "react";
import { getKernelStartupSnapshot, subscribeKernelStartup } from "./kernelStartupState";

export function useKernelStartup() {
  return useSyncExternalStore(
    subscribeKernelStartup,
    getKernelStartupSnapshot,
    getKernelStartupSnapshot,
  );
}
