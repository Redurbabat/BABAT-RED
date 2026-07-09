import { useState } from "react";

interface SmartSearchBarProps {
  onQueryChange: (raw: string) => void;
  placeholder?: string;
}

/** Freitext-Suchfeld: gibt die rohe Eingabe je Tastendruck nach oben weiter. */
export function SmartSearchBar({ onQueryChange, placeholder }: SmartSearchBarProps) {
  const [value, setValue] = useState("");

  function change(raw: string) {
    setValue(raw);
    onQueryChange(raw);
  }

  return (
    <input
      placeholder={placeholder ?? '🔍 z.B. "Zahnarzt nächsten Freitag"'}
      value={value}
      onChange={(e) => change(e.target.value)}
      style={{ flex: 1 }}
    />
  );
}
