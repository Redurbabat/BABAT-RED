import type { DB } from "../../../database/schema";
import { uid } from "../../../database/store";

export function addFlashcard(front: string, back: string) {
  return (db: DB) => {
    db.flashcards.push({ id: uid(), fachId: "", front, back });
  };
}

export function deleteFlashcard(id: string) {
  return (db: DB) => {
    db.flashcards = db.flashcards.filter((c) => c.id !== id);
  };
}
