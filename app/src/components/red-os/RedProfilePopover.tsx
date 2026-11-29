import { useState } from "react";
import { motion } from "motion/react";
import {
  ChevronUp,
  LockKeyhole,
  MoonStar,
  Pencil,
  Settings2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { RedDomainIcon } from "./RedDomainIcon";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import "./RedProfilePopover.css";

type RedProfilePopoverProps = {
  name: string;
  emoji: string;
  email: string;
  role: string;
  activeDomainId: string;
  activeDomainLabel: string;
  appMode: boolean;
  onSave: (name: string, emoji: string, email: string, role: string) => void;
  onSwitchApp: () => void;
  onTheme: () => void;
  onSettings: () => void;
  onModules: () => void;
  onVault: () => void;
  onClose: () => void;
  reduceMotion: boolean;
};

export function RedProfilePopover({
  name,
  emoji,
  email,
  role,
  activeDomainId,
  activeDomainLabel,
  appMode,
  onSave,
  onSwitchApp,
  onTheme,
  onSettings,
  onModules,
  onVault,
  onClose,
  reduceMotion,
}: RedProfilePopoverProps) {
  const dialogRef = useFocusTrap<HTMLDivElement>(true);
  const [draftName, setDraftName] = useState(name || "");
  const [draftEmoji, setDraftEmoji] = useState(emoji || "🙂");
  const [draftEmail, setDraftEmail] = useState(email || "");
  const [draftRole, setDraftRole] = useState(role);
  const [editing, setEditing] = useState(false);

  const abbrechen = () => {
    setDraftName(name || "");
    setDraftEmoji(emoji || "🙂");
    setDraftEmail(email || "");
    setDraftRole(role);
    setEditing(false);
  };

  const speichern = () => {
    onSave(draftName, draftEmoji, draftEmail, draftRole);
    setEditing(false);
  };

  return (
    <motion.div
      ref={dialogRef}
      className="red-profile-popover"
      role="dialog"
      aria-label="Profil und Bereichswechsel"
      initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
      animate={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.18 }}
    >
      <button type="button" className="red-profile-switch-app" onClick={onSwitchApp}>
        <span><RedDomainIcon domainId={activeDomainId} size={18} /></span>
        <span>
          <small>{appMode ? "Aktive Bereichs-App" : "RED OS Bereich"}</small>
          <strong>{activeDomainLabel}</strong>
        </span>
        <span><small>Bereich wechseln</small><ChevronUp size={17} /></span>
      </button>

      <div className="red-profile-head">
        <span>{draftEmoji}</span>
        <div>
          <strong>{draftName || "Profil"}</strong>
          <small>{draftRole || "Personal OS"}</small>
        </div>
        <button type="button" onClick={onClose} aria-label="Profil schließen"><X size={18} /></button>
      </div>

      {editing ? (
        <div className="red-profile-form">
          <label>
            Profilbild / Emoji
            <input value={draftEmoji} maxLength={4} onChange={(event) => setDraftEmoji(event.target.value)} />
          </label>
          <label>
            Name
            <input value={draftName} autoComplete="name" onChange={(event) => setDraftName(event.target.value)} />
          </label>
          <label>
            Rolle / Ziel
            <input value={draftRole} onChange={(event) => setDraftRole(event.target.value)} />
          </label>
          <label>
            E-Mail
            <input type="email" value={draftEmail} autoComplete="email" onChange={(event) => setDraftEmail(event.target.value)} />
          </label>
          <div className="red-profile-form-actions">
            <button type="button" className="primary" onClick={speichern}>Speichern</button>
            <button type="button" onClick={abbrechen}>Abbrechen</button>
          </div>
        </div>
      ) : (
        <div className="red-profile-actions">
          <button type="button" onClick={() => setEditing(true)}><Pencil size={17} /><span><strong>Profil bearbeiten</strong><small>Name, Bild und Rolle</small></span></button>
          <button type="button" onClick={onTheme}><MoonStar size={17} /><span><strong>Darstellung wechseln</strong><small>Graphit, warmes Hell oder automatisch</small></span></button>
          <button type="button" onClick={onSettings}><Settings2 size={17} /><span><strong>Einstellungen</strong><small>Diese System-App öffnen</small></span></button>
          <button type="button" onClick={onModules}><SlidersHorizontal size={17} /><span><strong>Module verwalten</strong><small>Verborgene Module bewusst ein- oder ausblenden</small></span></button>
          <button type="button" onClick={onVault}><LockKeyhole size={17} /><span><strong>Tresor</strong><small>Sensible Daten lokal schützen</small></span></button>
        </div>
      )}

      <div className="red-profile-mode-note">
        {appMode ? `Nur ${activeDomainLabel} ist sichtbar. Wechseln geht ausschließlich hier im Profil.` : "Gesamtmodus: alle RED-OS-Bereiche sind verfügbar."}
      </div>
    </motion.div>
  );
}
