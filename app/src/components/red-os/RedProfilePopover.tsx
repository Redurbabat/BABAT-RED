import { useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";

type RedProfilePopoverProps = {
  name: string;
  emoji: string;
  email: string;
  role: string;
  profilAktiv: boolean;
  onToggleProfil: () => void;
  onSave: (name: string, emoji: string, email: string, role: string) => void;
  onTheme: () => void;
  onSettings: () => void;
  onVault: () => void;
  onClose: () => void;
  reduceMotion: boolean;
};

export function RedProfilePopover({
  name,
  emoji,
  email,
  role,
  profilAktiv,
  onToggleProfil,
  onSave,
  onTheme,
  onSettings,
  onVault,
  onClose,
  reduceMotion,
}: RedProfilePopoverProps) {
  const [draftName, setDraftName] = useState(name || "");
  const [draftEmoji, setDraftEmoji] = useState(emoji || "🙂");
  const [draftEmail, setDraftEmail] = useState(email || "");
  const [draftRole, setDraftRole] = useState(role);

  return (
    <motion.div
      className="red-profile-popover"
      role="dialog"
      aria-label="Profil direkt bearbeiten"
      initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
      animate={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.18 }}
    >
      <div className="red-profile-head">
        <span>{draftEmoji}</span>
        <div>
          <strong>Profil</strong>
          <small>Direkt bearbeiten</small>
        </div>
        <button type="button" onClick={onClose} aria-label="Profil schließen"><X size={16} /></button>
      </div>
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
      <button
        type="button"
        className="red-profile-switch"
        onClick={onToggleProfil}
        style={{ width: "100%", marginTop: 4, fontWeight: 700 }}
        title={profilAktiv ? "Zurück zu allen Bereichen" : "Nur Kalender, Notizen, Lernen, Gym"}
      >
        {profilAktiv ? "⬅ Alle Bereiche" : "🎯 Fokus-Profil (Kalender · Notizen · Lernen · Gym)"}
      </button>
      <div className="red-profile-actions">
        <button type="button" onClick={() => onSave(draftName, draftEmoji, draftEmail, draftRole)}>Speichern</button>
        <button type="button" onClick={onTheme}>Theme wechseln</button>
        {!profilAktiv && <button type="button" onClick={onSettings}>Settings</button>}
        {!profilAktiv && <button type="button" onClick={onVault}>Tresor</button>}
      </div>
    </motion.div>
  );
}
