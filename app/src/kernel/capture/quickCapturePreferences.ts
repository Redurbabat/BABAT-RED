const LAST_ACTION_KEY = "redOs.quickCapture.lastAction.v1";

export type QuickCaptureActionId =
  | "task"
  | "note"
  | "event"
  | "expense"
  | "meal"
  | "weight"
  | "water"
  | "workout"
  | "file"
  | "voice";

export function getLastQuickCaptureAction(): QuickCaptureActionId | undefined {
  try {
    const value = localStorage.getItem(LAST_ACTION_KEY);
    return value && ["task", "note", "event", "expense", "meal", "weight", "water", "workout", "file", "voice"].includes(value)
      ? value as QuickCaptureActionId
      : undefined;
  } catch {
    return undefined;
  }
}

export function setLastQuickCaptureAction(action: QuickCaptureActionId): void {
  try {
    localStorage.setItem(LAST_ACTION_KEY, action);
  } catch {
    // Die Aktion funktioniert auch ohne Komfort-Merker.
  }
}
