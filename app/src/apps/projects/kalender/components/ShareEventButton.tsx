import { buildShareText } from "../services/ShareEventService";

interface ShareEventButtonProps {
  event: { title: string; date: string; time: string; ort: string; note: string };
  onShared?: () => void;
}

export function ShareEventButton({ event, onShared }: ShareEventButtonProps) {
  async function teilen() {
    try {
      await navigator.clipboard.writeText(buildShareText(event));
      onShared?.();
    } catch {
      // Clipboard nicht verfügbar - still no-op
    }
  }

  return (
    <button type="button" onClick={teilen}>
      📤 Teilen
    </button>
  );
}
