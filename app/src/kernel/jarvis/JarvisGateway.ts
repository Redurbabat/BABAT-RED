import { createEntityBase } from "../core/entity";
import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import { PermissionService } from "../permissions/PermissionService";
import { isNeverAiScope } from "../privacy/privacy";
import { brauchtBestaetigung, RISIKO_REGELN, type Risiko } from "./risiko";
import { toolFuer, type JarvisKontext, type JarvisTool } from "./toolRegistry";

/* ============================================================
 * ◉ JARVIS-Gateway — der EINE Weg nach draussen
 *
 * Master-Auftrag §13:
 *
 *   Nutzer → JARVIS → Absicht → Berechtigung → Werkzeug → Ergebnis → Protokoll
 *
 * Jeder Schritt ist hier und nirgends sonst. Wer ein Werkzeug direkt
 * aufruft, umgeht Prüfung, Rückfrage und Protokoll — deshalb rufen die
 * Werkzeuge sich nicht gegenseitig auf, und deshalb hat `JarvisTool`
 * keine eigene Prüfung eingebaut.
 *
 * Was hier NICHT passiert: beliebiger Code, beliebige Nutzlast, ein
 * stiller Schreibzugriff. Was durch das Schema fällt, fällt raus.
 * ============================================================ */

export type JarvisErgebnis<A = unknown> =
  /** Fertig. `ausgabe` ist durch das Ausgabe-Schema des Werkzeugs gegangen. */
  | { art: "erledigt"; tool: string; ausgabe: A }
  /** RED hält an und fragt. Der Aufrufer ruft mit `bestaetigt: true` erneut. */
  | { art: "bestaetigung"; tool: string; frage: string; risiko: Risiko }
  /** Nicht erlaubt — mit Grund, nicht mit Achselzucken. */
  | { art: "verweigert"; tool: string; grund: string }
  /** Eingabe passt nicht zum Schema, oder das Werkzeug ist unbekannt. */
  | { art: "fehler"; tool: string; grund: string };

export interface JarvisAuftrag {
  tool: string;
  eingabe: unknown;
  kontext: JarvisKontext;
  /** Setzt der Aufrufer, NACHDEM der Nutzer zugestimmt hat. */
  bestaetigt?: boolean;
}

export interface JarvisGatewayOptionen {
  /** Darf mittleres Risiko ohne Rückfrage laufen? Vorgabe: nein. */
  mittleresAutomatisch?: boolean;
}

export class JarvisGateway {
  private readonly database: RedDatabase;
  private readonly permissions: PermissionService;
  private readonly optionen: JarvisGatewayOptionen;

  constructor(
    database: RedDatabase = getRedDatabase(),
    permissions = new PermissionService(database),
    optionen: JarvisGatewayOptionen = {},
  ) {
    this.database = database;
    this.permissions = permissions;
    this.optionen = optionen;
  }

  async fuehreAus<A = unknown>(auftrag: JarvisAuftrag): Promise<JarvisErgebnis<A>> {
    const tool = toolFuer(auftrag.tool);
    if (!tool) {
      return { art: "fehler", tool: auftrag.tool, grund: "Dieses Werkzeug kenne ich nicht." };
    }

    /* 1 — Die Eingabe muss durch das Schema. Kein "wird schon passen". */
    const geprueft = tool.eingabe.safeParse(auftrag.eingabe);
    if (!geprueft.success) {
      return {
        art: "fehler",
        tool: tool.id,
        grund: `Die Angaben passen nicht zu „${tool.beschreibung}".`,
      };
    }
    const eingabe = geprueft.data;

    /* 2 — Berechtigung. Tresor, Intima und privates Tagebuch sind nie dabei. */
    const verweigert = await this.pruefeScopes(tool, auftrag.kontext.ausloeser);
    if (verweigert) return { art: "verweigert", tool: tool.id, grund: verweigert };

    /* 3 — Rückfrage nach Risikostufe. Die Frage nennt Umfang und Ziel. */
    if (!auftrag.bestaetigt && brauchtBestaetigung(tool.risiko, this.optionen.mittleresAutomatisch)) {
      return {
        art: "bestaetigung",
        tool: tool.id,
        frage: tool.frage?.(eingabe) ?? `${tool.beschreibung} — ausführen?`,
        risiko: tool.risiko,
      };
    }

    /* 4 — Ausführen. Fehler des Werkzeugs brechen nichts ab, sie werden gemeldet. */
    let ausgabe: unknown;
    try {
      ausgabe = await tool.ausfuehren(eingabe, auftrag.kontext);
    } catch (fehler) {
      await this.protokolliere(tool, auftrag, "failed");
      return {
        art: "fehler",
        tool: tool.id,
        grund: fehler instanceof Error ? fehler.message : "Das Werkzeug hat nicht geantwortet.",
      };
    }

    /* 5 — Auch die Ausgabe geht durch ihr Schema. Sonst wäre das Versprechen
     *     des Werkzeugs nur eine Behauptung. */
    const ergebnis = tool.ausgabe.safeParse(ausgabe);
    if (!ergebnis.success) {
      await this.protokolliere(tool, auftrag, "failed");
      return { art: "fehler", tool: tool.id, grund: "Das Werkzeug hat unerwartet geantwortet." };
    }

    await this.protokolliere(tool, auftrag, "completed");
    return { art: "erledigt", tool: tool.id, ausgabe: ergebnis.data as A };
  }

  /**
   * `null`, wenn alles offen ist — sonst der Grund in einem Satz.
   *
   * Zwei Fälle, bewusst unterschieden:
   *
   * · **Tresor, Intima, privates Tagebuch** sind für JARVIS gesperrt, egal wer
   *   auslöst. Auch der Nutzer selbst kommt hier nicht heran — dafür gibt es
   *   die Tresor-Oberfläche mit ihrem eigenen Passwort.
   * · **Alles andere** hängt davon ab, WER auslöst. Tippt der Nutzer seinen
   *   Wunsch selbst, liest RED seine eigenen Daten auf seinem eigenen Gerät —
   *   das ist derselbe Vorgang wie ein Klick, und `permission.ai.*` ist dafür
   *   nicht gedacht. Entscheidet dagegen ein Modell oder eine Automation, gilt
   *   die KI-Freigabe.
   */
  private async pruefeScopes(tool: JarvisTool, ausloeser: JarvisKontext["ausloeser"]): Promise<string | null> {
    for (const scope of tool.scopes) {
      if (isNeverAiScope(scope)) {
        return "Tresor, Intima und das private Tagebuch sind für JARVIS gesperrt — dauerhaft.";
      }
      if (ausloeser === "nutzer") continue;
      const entscheidung = await this.permissions.decision(scope);
      if (entscheidung !== "allow") {
        return `Für „${scope}" ist der KI-Zugriff nicht freigegeben. Du kannst das in den Einstellungen ändern.`;
      }
    }
    return null;
  }

  /**
   * Protokoll nach Master-Auftrag §39: Zeit, Auslöser, Gerät, Werkzeug,
   * Ergebnis, Bestätigung ja/nein.
   *
   * Was hier NICHT hineingeht: die Eingabe. Sie kann einen Notiztext, einen
   * Suchbegriff oder einen Dateinamen enthalten — also genau das, was ein
   * Protokoll nicht sammeln soll. Geloggt wird, WAS getan wurde, nicht WOMIT.
   */
  private async protokolliere(
    tool: JarvisTool,
    auftrag: JarvisAuftrag,
    status: "completed" | "failed",
  ): Promise<void> {
    if (!RISIKO_REGELN[tool.risiko].protokoll) return;
    try {
      await this.database.auditEntries.add({
        ...createEntityBase("audit"),
        action: "jarvis.tool",
        actor: auftrag.kontext.ausloeser === "nutzer" ? "user" : auftrag.kontext.ausloeser === "automation" ? "system" : "ai",
        status,
        entityType: tool.gruppe,
        entityId: tool.id,
        details: {
          risiko: tool.risiko,
          bestaetigt: auftrag.bestaetigt === true,
          geraet: auftrag.kontext.zielGeraetId ?? "dieses Gerät",
        },
      });
    } catch {
      /* Ein Protokoll, das die Aktion verhindert, wäre schlimmer als eine Lücke. */
    }
  }
}
