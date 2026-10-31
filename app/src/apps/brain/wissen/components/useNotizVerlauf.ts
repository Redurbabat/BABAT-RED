import { useEffect, useRef, useState } from "react";
import { merkeBesuch, merkePaar } from "../services/NotizBesuche";

export function useNotizVerlauf(aktivId: string | null, ids: Set<string>, oeffne: (id: string) => void) {
  const vorher = useRef<string | null>(null), intern = useRef(false);
  const [zurueck, setZurueck] = useState<string[]>([]), [vor, setVor] = useState<string[]>([]);
  useEffect(() => {
    if (!aktivId || vorher.current === aktivId) return;
    merkeBesuch(aktivId);
    if (vorher.current) {
      merkePaar(vorher.current, aktivId);
      if (!intern.current) { const alt = vorher.current; setZurueck(h => [...h, alt].slice(-20)); setVor([]); }
    }
    intern.current = false; vorher.current = aktivId;
  }, [aktivId]);
  const rueck = zurueck.filter(id => ids.has(id)), weiter = vor.filter(id => ids.has(id));
  return { kannZurueck: rueck.length > 0, kannVor: weiter.length > 0,
    zurueck: () => {
      const ziel = rueck.at(-1); if (!ziel) return;
      intern.current = true; setZurueck(rueck.slice(0, -1));
      if (aktivId) setVor(h => [...h, aktivId].slice(-20)); oeffne(ziel);
    },
    vor: () => {
      const ziel = weiter.at(-1); if (!ziel) return;
      intern.current = true; setVor(weiter.slice(0, -1));
      if (aktivId) setZurueck(h => [...h, aktivId].slice(-20)); oeffne(ziel);
    },
  };
}
