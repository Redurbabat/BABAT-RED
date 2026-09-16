import { useEffect, useRef } from "react";

/* ============================================================
 * ♿ useFocusTrap (neu #31) — hält den Tastatur-Fokus in einem Dialog
 * und gibt ihn beim Schließen an das vorher fokussierte Element zurück.
 * Tab/Shift+Tab zykeln innerhalb; der Aufrufer behandelt Escape selbst.
 * ============================================================ */
export function useFocusTrap<T extends HTMLElement>(aktiv = true) {
  const ref = useRef<T>(null);

  useEffect(() => {
    if (!aktiv) return;
    const el = ref.current;
    if (!el) return;
    const vorher = document.activeElement as HTMLElement | null;

    const fokussierbar = () =>
      Array.from(el.querySelectorAll<HTMLElement>(
        'a[href], summary, button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter((e) => {
        if (e.tabIndex < 0 || e.closest("[inert]")) return false;
        // Closed <details> can still report an offsetParent for hidden children.
        // Only their own summary belongs to the keyboard order.
        for (let parent = e.parentElement; parent && parent !== el; parent = parent.parentElement) {
          if (parent instanceof HTMLDetailsElement && !parent.open) {
            const summary = Array.from(parent.children).find((child) => child.tagName === "SUMMARY");
            if (!summary?.contains(e)) return false;
          }
        }
        return typeof e.checkVisibility === "function"
          ? e.checkVisibility({ checkVisibilityCSS: true })
          : e.offsetParent !== null || e === document.activeElement;
      });

    // Beim Öffnen den ersten sinnvollen Fokus setzen (neu #50 verwandt)
    const erste = fokussierbar();
    (erste.find((e) => e.getAttribute("autofocus") !== null) ?? erste[0])?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const items = fokussierbar();
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    el.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("keydown", onKey);
      vorher?.focus?.(); // Fokus-Rückgabe
    };
  }, [aktiv]);

  return ref;
}
