import type { CSSProperties } from "react";
import { Check, X } from "lucide-react";
import type { Kategorie } from "../../../../database/schema";

interface CategoryFilterBarProps {
  categories: Kategorie[];
  activeIds: Set<string>;
  onToggle: (catId: string) => void;
  onAll?: () => void;
  onNone?: () => void;
}

export function CategoryFilterBar({ categories, activeIds, onToggle, onAll, onNone }: CategoryFilterBarProps) {
  return (
    <div className="calendar-category-filter" aria-label="Kalenderkategorien">
      <span>Kategorien</span>
      {onAll && <button className="calendar-filter-command" onClick={onAll}><Check size={13} /> Alle</button>}
      {onNone && <button className="calendar-filter-command" onClick={onNone}><X size={13} /> Keine</button>}
      {categories.map((category) => {
        const active = activeIds.has(category.id);
        return (
          <button
            key={category.id}
            className={active ? "calendar-category active" : "calendar-category"}
            onClick={() => onToggle(category.id)}
            aria-pressed={active}
            style={{ "--category-color": category.color } as CSSProperties}
          >
            <i />
            <span>{category.name}</span>
          </button>
        );
      })}
    </div>
  );
}
