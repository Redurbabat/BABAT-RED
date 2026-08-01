import { useEffect } from "react";
import { browserAdaptiveSignals, shouldReduceExperience } from "../settings/adaptiveExperience";

type BatteryManager = EventTarget & { charging: boolean; level: number };

export function AdaptiveExperience() {
  useEffect(() => {
    const root = document.documentElement;
    const navigatorWithBattery = navigator as Navigator & { getBattery?: () => Promise<BatteryManager> };
    let battery: BatteryManager | undefined;

    const apply = () => {
      const signals = browserAdaptiveSignals();
      if (battery) {
        signals.batteryCharging = battery.charging;
        signals.batteryLevel = battery.level;
      }
      root.dataset.redPageHidden = document.hidden ? "true" : "false";
      root.dataset.redLowPower = shouldReduceExperience(signals) ? "true" : "false";
      root.dataset.redSaveData = signals.saveData ? "true" : "false";
    };

    const onVisibility = () => apply();
    const onBattery = () => apply();
    document.addEventListener("visibilitychange", onVisibility);
    apply();
    void navigatorWithBattery.getBattery?.().then((manager) => {
      battery = manager;
      manager.addEventListener("chargingchange", onBattery);
      manager.addEventListener("levelchange", onBattery);
      apply();
    }).catch(() => undefined);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      battery?.removeEventListener("chargingchange", onBattery);
      battery?.removeEventListener("levelchange", onBattery);
      delete root.dataset.redPageHidden;
      delete root.dataset.redLowPower;
      delete root.dataset.redSaveData;
    };
  }, []);

  return null;
}
