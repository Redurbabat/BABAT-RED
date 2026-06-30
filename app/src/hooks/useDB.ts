import { useSyncExternalStore } from "react";
import { dbStore } from "../database/store";
import type { DB } from "../database/schema";

export function useDB(): [DB, (mutator: (draft: DB) => void) => void] {
  const state = useSyncExternalStore(dbStore.subscribe, dbStore.getSnapshot);
  return [state, (mutator) => dbStore.update(mutator)];
}
