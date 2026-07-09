import { useState, useEffect, useCallback } from 'react';
import { SidecarHealthService } from '../SidecarHealthService';
import type { SidecarHealthState } from '../SidecarHealthService';

export function useSidecarHealth() {
  const [healthState, setHealthState] = useState<SidecarHealthState>({});
  const [loading, setLoading] = useState(false);

  const checkAll = useCallback(async () => {
    setLoading(true);
    const state = await SidecarHealthService.checkAllHealth();
    setHealthState(state);
    setLoading(false);
  }, []);

  const checkOne = useCallback(async (sidecarId: string) => {
    const result = await SidecarHealthService.checkHealth(sidecarId);
    setHealthState((prev) => ({ ...prev, [sidecarId]: result }));
  }, []);

  return {
    healthState,
    loading,
    checkAll,
    checkOne,
  };
}

export function useSidecarAutoRefresh(intervalMs = 30000) {
  const { healthState, checkAll } = useSidecarHealth();
  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    if (!isRunning) return;
    checkAll();
    const interval = setInterval(checkAll, intervalMs);
    return () => clearInterval(interval);
  }, [isRunning, checkAll, intervalMs]);

  return {
    healthState,
    isRunning,
    setIsRunning,
  };
}
