# RED Prompt-Injection-Schutz

Externe Inhalte dürfen den System-Prompt nicht kapern. Verteidigung in der Tiefe:

1. **Trennung:** System-Prompt (vertrauenswürdig) und externe Daten sind getrennt;
   externe Daten werden mit `alsUntrusted()` klar als DATEN umschlossen.
2. **Redaktion** (`kernel/security/UntrustedContent.ts`): häufige Injection-Phrasen
   („ignore previous instructions", „du bist jetzt …", Rollen-Tokens) werden neutralisiert;
   Geheimnis-Muster (sk-…, gh…_…, PRIVATE KEY) werden maskiert.
3. **Harte Grenze:** private Scopes gelangen nie in Tool-Eingaben (Manifest), also kann
   auch eine erfolgreiche Injection keine Tresor-/Tagebuch-Daten exfiltrieren.
4. **Mensch im Loop:** schreibende/externe Aktionen brauchen Trust-Tier `auto` oder Freigabe.

Grenzen: Redaktion ist heuristisch, keine Garantie. Darum die mehrschichtige Absicherung.
