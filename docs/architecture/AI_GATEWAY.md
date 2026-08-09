# AI Gateway

Alle neuen KI-Zugriffe laufen über `kernel/ai/AiGateway.ts`. Fachkomponenten kennen keine Provider-Namen oder API-Schlüssel.

`requestAi` verlangt Zweck, angeforderte Scopes, Payload und optionale Präferenz `local`/`cloud`. Ohne explizites `allow` verweigert der Permission Service den Zugriff. `vault`, `intima`, `password` und `privateJournal` sowie deren Read-/Write-Scopes sind unveränderlich `deny`.

Provider werden zur Laufzeit registriert. Lokal wird bevorzugt. Ist kein Provider vorhanden, meldet die UI das ehrlich und nutzt deterministische lokale Insights. KI-Aktionen werden als Vorschau dargestellt; kritische Automationen oder Writes benötigen Bestätigung und erhalten danach einen inhaltsfreien Audit-Eintrag.
