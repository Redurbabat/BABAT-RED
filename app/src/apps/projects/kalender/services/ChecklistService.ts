// Per-event checklist/subtasks. There is no separate DB field for this — the
// checklist lives INLINE in the event's `note` field as markdown-style lines
// ("- [ ] Aufgabe" / "- [x] Aufgabe"). This keeps KalenderEvent additive
// (no schema.ts change needed) at the cost of a tiny parse step on render.

export interface ChecklistItem {
  text: string;
  done: boolean;
}

const CHECKLIST_LINE = /^-\s*\[( |x|X)\]\s*(.*)$/;

/** Parses "- [ ] task" / "- [x] task" lines out of the note text. Non-matching
 * lines are ignored for the checklist (but never throw). */
export function parseChecklist(notizText: string | undefined): ChecklistItem[] {
  if (!notizText) return [];
  const items: ChecklistItem[] = [];
  for (const line of notizText.split("\n")) {
    const match = CHECKLIST_LINE.exec(line.trim());
    if (!match) continue;
    items.push({ done: match[1].toLowerCase() === "x", text: match[2] });
  }
  return items;
}

/** Turns checklist items back into "- [ ] text" / "- [x] text" lines. */
export function serializeChecklist(items: ChecklistItem[]): string {
  return items.map((item) => `- [${item.done ? "x" : " "}] ${item.text}`).join("\n");
}

/** Replaces the checklist lines within notizText in place (non-checklist lines
 * / content elsewhere in the note are preserved unchanged). */
function replaceChecklistLines(notizText: string | undefined, items: ChecklistItem[]): string {
  const lines = (notizText ?? "").split("\n");
  const serialized = serializeChecklist(items);
  const serializedLines = items.length > 0 ? serialized.split("\n") : [];

  let replaced = false;
  let itemIndex = 0;
  const result: string[] = [];
  for (const line of lines) {
    if (CHECKLIST_LINE.test(line.trim())) {
      if (itemIndex < serializedLines.length) {
        result.push(serializedLines[itemIndex]);
        itemIndex += 1;
      }
      replaced = true;
      continue;
    }
    result.push(line);
  }

  // Any remaining new items (e.g. items added beyond what existed before)
  // get appended where the checklist block was, or at the end.
  const remaining = serializedLines.slice(itemIndex);

  if (!replaced) {
    // No checklist lines existed before: append everything at the end.
    const base = (notizText ?? "").length > 0 ? [...result, ...remaining] : remaining;
    return base.join("\n").replace(/^\n+/, "");
  }

  return [...result, ...remaining].join("\n");
}

/** Parses the note, toggles the `done` flag of the item at `index`, and
 * returns the full updated note text with checklist lines replaced in place. */
export function toggleChecklistItem(notizText: string | undefined, index: number): string {
  const items = parseChecklist(notizText);
  if (index < 0 || index >= items.length) return notizText ?? "";
  const updated = items.map((item, i) => (i === index ? { ...item, done: !item.done } : item));
  return replaceChecklistLines(notizText, updated);
}

/** Appends a new unchecked item to the note text, after any existing
 * checklist lines (or at the end if none exist). */
export function addChecklistItem(notizText: string | undefined, text: string): string {
  const base = notizText ?? "";
  const newLine = `- [ ] ${text}`;
  if (base.length === 0) return newLine;
  const trimmedEnd = base.replace(/\n+$/, "");
  return `${trimmedEnd}\n${newLine}`;
}
