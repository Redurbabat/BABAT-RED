import { useEffect } from "react";

let errorId = 0;

function isIconOnly(element: HTMLElement): boolean {
  const text = (element.textContent ?? "").replace(/\s+/g, " ").trim();
  return text.length === 0 || (!/[\p{L}\p{N}]/u.test(text) && text.length <= 8);
}

function enrichTooltips(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("button[aria-label], a[href][aria-label]").forEach((element) => {
    if (isIconOnly(element) && !element.title) element.title = element.getAttribute("aria-label") ?? "";
  });
}

export function UiAccessibilityGuardrails() {
  useEffect(() => {
    enrichTooltips(document);
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof HTMLElement) {
            if (node.matches("button[aria-label], a[href][aria-label]")) enrichTooltips(node.parentElement ?? document);
            else enrichTooltips(node);
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const onInvalid = (event: Event) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) return;
      field.setAttribute("aria-invalid", "true");
      const existingId = field.dataset.redErrorId;
      const existing = existingId ? document.getElementById(existingId) : null;
      if (existing) {
        existing.textContent = field.validationMessage;
        return;
      }
      const id = `red-form-error-${++errorId}`;
      const message = document.createElement("span");
      message.id = id;
      message.className = "red-form-error";
      message.setAttribute("role", "alert");
      message.textContent = field.validationMessage;
      field.dataset.redErrorId = id;
      field.setAttribute("aria-describedby", [field.getAttribute("aria-describedby"), id].filter(Boolean).join(" "));
      field.insertAdjacentElement("afterend", message);
    };

    const onInput = (event: Event) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) return;
      if (!field.validity.valid) return;
      field.removeAttribute("aria-invalid");
      const id = field.dataset.redErrorId;
      if (!id) return;
      document.getElementById(id)?.remove();
      field.removeAttribute("data-red-error-id");
      const describedBy = (field.getAttribute("aria-describedby") ?? "").split(/\s+/).filter((value) => value && value !== id);
      if (describedBy.length) field.setAttribute("aria-describedby", describedBy.join(" "));
      else field.removeAttribute("aria-describedby");
    };

    document.addEventListener("invalid", onInvalid, true);
    document.addEventListener("input", onInput, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("invalid", onInvalid, true);
      document.removeEventListener("input", onInput, true);
    };
  }, []);

  return null;
}
