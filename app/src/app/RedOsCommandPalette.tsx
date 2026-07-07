import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RedBadge, RedSearchInput } from "../components/red-os/RedOsUi";
import { useDB } from "../hooks/useDB";
import type { DB } from "../database/schema";
import type { SpaceId, TabId } from "./redOsSpaces";
import { SPACES } from "./redOsSpaces";

/* Globale Inhaltssuche: durchsucht die echten Daten und springt in das
   passende Modul. Additiv — verändert die Palette nur inhaltlich. */
type ContentHit = { label: string; detail: string; icon: string; keywords: string; tab: TabId };

function contentHits(db: DB): ContentHit[] {
  const hits: ContentHit[] = [];
  const push = (label: string, detail: string, icon: string, tab: TabId, extra = "") => {
    if (label?.trim()) hits.push({ label: label.slice(0, 80), detail, icon, tab, keywords: `${label} ${extra}` });
  };
  (db.redOs?.notizen ?? []).filter((n) => !n.vorlage).forEach((n) => push(n.titel, "Notiz · Brain", "□", "wissen", n.inhalt.slice(0, 200)));
  (db.kontakte ?? []).forEach((k) => push(k.name, "Kontakt", "◉", "kontakte", `${k.tel} ${k.email}`));
  (db.ziele ?? []).forEach((z) => push(z.txt, `Ziel · ${z.pct}%`, "◎", "ziele", z.kat));
  (db.kalender ?? []).forEach((e) => push(e.title, `Termin · ${e.date}`, "◷", "kalender"));
  (db.rezepte ?? []).forEach((r) => push(r.name, "Rezept", "▦", "rezepte", `${r.kat} ${r.zutaten}`));
  (db.buecher ?? []).forEach((b) => push(b.titel, `Buch · ${b.autor}`, "▤", "buecher", b.autor));
  (db.einkaufsliste ?? []).filter((i) => !i.done).forEach((i) => push(i.name, "Einkaufsliste", "▤", "einkaufsliste", i.kat));
  (db.flashcards ?? []).forEach((c) => push(c.front, `Karteikarte · ${c.back}`.slice(0, 60), "▣", "flashcards", c.back));
  (db.faecher ?? []).forEach((f) => push(f.name, "Fach · Schule", "🎓", "schule"));
  (db.gewohnheiten ?? []).forEach((g) => push(g.name, "Gewohnheit", "✓", "gewohnheiten"));
  return hits;
}

type Command = {
  id: string;
  label: string;
  detail: string;
  icon: string;
  keywords: string;
  run: () => void;
};

type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: TabId) => void;
  onSpaceChange: (space: SpaceId) => void;
};

export function RedOsCommandPalette({ open, onClose, onNavigate, onSpaceChange }: CommandPaletteProps) {
  const [db] = useDB();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();

  const commands = useMemo<Command[]>(() => {
    const spaceCommands = SPACES.map((space) => ({
      id: `space:${space.id}`,
      label: space.label,
      detail: `Space öffnen · ${space.tone}`,
      icon: space.icon,
      keywords: `${space.label} ${space.shortLabel} ${space.summary} ${space.tone}`,
      run: () => onSpaceChange(space.id),
    }));

    const navCommands = SPACES.flatMap((space) =>
      space.nav
        .filter((item) => item.tab)
        .map((item) => ({
          id: `nav:${space.id}:${item.id}`,
          label: item.label,
          detail: `${space.label} · Unterseite`,
          icon: item.icon,
          keywords: `${space.label} ${item.label} ${item.description ?? ""}`,
          run: () => onNavigate(item.tab as TabId),
        }))
    );

    const actionCommands: Command[] = [
      {
        id: "action:dashboard",
        label: "Zurück zum Dashboard",
        detail: "RED OS Home",
        icon: "⌂",
        keywords: "home dashboard start zurück",
        run: () => onSpaceChange("dashboard"),
      },
      {
        id: "action:profile",
        label: "Profil öffnen",
        detail: "Name, Avatar und Theme",
        icon: "◉",
        keywords: "profil avatar name theme settings",
        run: () => onNavigate("settings"),
      },
      { id: "action:path", label: "Heute lernen (RED Path)", detail: "Geführte Tages-Session", icon: "🧭", keywords: "heute lernen path plan session fällig", run: () => onNavigate("path") },
      { id: "action:recall", label: "Wiederholen (RED Recall)", detail: "Fällige Karten mit FSRS", icon: "🧠", keywords: "wiederholen recall fsrs karten fällig", run: () => onNavigate("recall") },
      { id: "action:memory", label: "Alles durchsuchen (RED Memory)", detail: "Volltext über alle Bereiche", icon: "🔎", keywords: "suchen memory finden erinnern volltext", run: () => onNavigate("memory") },
      { id: "action:discover", label: "Entdeckungen (RED Discover)", detail: "Was heute wichtig ist", icon: "✨", keywords: "discover entdecken heute insights", run: () => onNavigate("discover") },
      { id: "action:persona", label: "Arbeitsmodus wechseln (RED Persona)", detail: "Rolle & Look", icon: "🎭", keywords: "persona modus rolle look student profi fokus", run: () => onNavigate("persona") },
      { id: "action:datenschutz", label: "Datenschutz & Einwilligungen", detail: "Consent, Privatsphäre, FADP", icon: "🔐", keywords: "datenschutz privacy consent einwilligung fadp gdpr privat", run: () => onNavigate("datenschutz") },
    ];

    const inhaltCommands: Command[] = contentHits(db).map((h, i) => ({
      id: `inhalt:${h.tab}:${i}`,
      label: h.label,
      detail: h.detail,
      icon: h.icon,
      keywords: h.keywords,
      run: () => onNavigate(h.tab),
    }));

    return [...spaceCommands, ...navCommands, ...actionCommands, ...inhaltCommands];
  }, [db, onNavigate, onSpaceChange]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    // Ohne Suchbegriff nur die Navigation zeigen (nicht alle Inhalte fluten)
    if (!needle) return commands.filter((c) => !c.id.startsWith("inhalt:")).slice(0, 12);
    return commands
      .filter((command) => `${command.label} ${command.detail} ${command.keywords}`.toLowerCase().includes(needle))
      .slice(0, 20);
  }, [commands, query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }, [open]);

  useEffect(() => {
    if (activeIndex > filtered.length - 1) setActiveIndex(0);
  }, [activeIndex, filtered.length]);

  if (!open) return null;

  const runCommand = (command: Command) => {
    command.run();
    onClose();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, filtered.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    }
    if (event.key === "Enter" && filtered[activeIndex]) {
      event.preventDefault();
      runCommand(filtered[activeIndex]);
    }
  };

  return (
    <AnimatePresence>
      <motion.div className="red-command-backdrop" onClick={onClose}>
        <motion.div
          className="red-command-palette"
          role="dialog"
          aria-modal="true"
          aria-label="RED OS Command Palette"
          onClick={(event) => event.stopPropagation()}
          onKeyDown={onKeyDown}
          initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.18 }}
        >
          <div className="red-command-head">
            <RedSearchInput
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              placeholder="Space, Modul, Aktion oder Inhalt suchen…"
              aria-label="Command Palette Suche"
            />
            <RedBadge>Ctrl K</RedBadge>
          </div>
          <div className="red-command-results">
            {filtered.length ? (
              filtered.map((command, index) => (
                <button
                  key={command.id}
                  className={`red-command-result${activeIndex === index ? " active" : ""}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => runCommand(command)}
                >
                  <span>{command.icon}</span>
                  <strong>{command.label}</strong>
                  <small>{command.detail}</small>
                </button>
              ))
            ) : (
              <div className="red-command-empty">Keine Aktion gefunden.</div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
