export function lightHaptic(): void {
  try {
    navigator.vibrate?.(10);
  } catch {
    // Haptik ist eine optionale Progressive-Enhancement-Funktion.
  }
}
