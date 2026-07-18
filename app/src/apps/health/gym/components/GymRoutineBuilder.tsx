import { ArrowDown, ArrowUp, Dumbbell, Play, RotateCcw, Trash2 } from "lucide-react";
import type { GymUebung } from "../data/uebungen";

interface GymRoutineBuilderProps {
  exercises: GymUebung[];
  onClear: () => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onRemove: (id: string) => void;
  onStart: () => void;
  onOpenLibrary: () => void;
}

export function GymRoutineBuilder({ exercises, onClear, onMove, onRemove, onStart, onOpenLibrary }: GymRoutineBuilderProps) {
  const estimatedMinutes = exercises.length * 8;

  return (
    <section className="gym-routine" aria-labelledby="gym-routine-title">
      <header className="gym-routine-header">
        <div>
          <p className="red-kicker">MEIN TRAININGSBLOCK</p>
          <h2 id="gym-routine-title">Zirkel-Builder</h2>
          <span>{exercises.length} Übungen · ungefähr {estimatedMinutes || 0} Minuten</span>
        </div>
        <div className="gym-routine-actions">
          <button className="wow-btn" onClick={onOpenLibrary}><Dumbbell size={15} /> Übungen wählen</button>
          <button className="wow-btn primary" onClick={onStart} disabled={!exercises.length}><Play size={15} /> Zirkel starten</button>
        </div>
      </header>

      {exercises.length === 0 ? (
        <div className="gym-routine-empty">
          <Dumbbell size={28} />
          <strong>Dein Zirkel ist noch leer</strong>
          <p>Füge Übungen aus dem Katalog hinzu. Reihenfolge und Trainingsstart bleiben vollständig in RED.</p>
          <button className="wow-btn primary" onClick={onOpenLibrary}>Katalog öffnen</button>
        </div>
      ) : (
        <>
          <ol className="gym-routine-list">
            {exercises.map((exercise, index) => (
              <li key={exercise.id}>
                <span className="gym-routine-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="gym-routine-copy">
                  <strong>{exercise.name}</strong>
                  <small>{exercise.muskeln.slice(0, 3).join(" · ")} · {exercise.equipment}</small>
                </span>
                <span className="gym-routine-controls">
                  <button title="Nach oben" aria-label={`${exercise.name} nach oben`} disabled={index === 0} onClick={() => onMove(exercise.id, -1)}><ArrowUp size={15} /></button>
                  <button title="Nach unten" aria-label={`${exercise.name} nach unten`} disabled={index === exercises.length - 1} onClick={() => onMove(exercise.id, 1)}><ArrowDown size={15} /></button>
                  <button title="Entfernen" aria-label={`${exercise.name} entfernen`} onClick={() => onRemove(exercise.id)}><Trash2 size={15} /></button>
                </span>
              </li>
            ))}
          </ol>
          <button className="gym-routine-reset" onClick={onClear}><RotateCcw size={14} /> Zirkel leeren</button>
        </>
      )}
    </section>
  );
}
