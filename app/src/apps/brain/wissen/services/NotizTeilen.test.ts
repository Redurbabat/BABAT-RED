import { afterEach, describe, expect, it, vi } from "vitest";
import type { WissenNotiz } from "../../../../database/schema";
import { teileNotiz } from "./NotizTeilen";
import { exportiereNotizMd } from "./WissenExportService";
vi.mock("./WissenExportService", () => ({ exportiereNotizMd: vi.fn() }));
const notiz: WissenNotiz = { id: "a", titel: "Test", inhalt: "Gespeichert", ordner: "inbox", vorlage: false, favorit: false, erstellt: "", geaendert: "" };
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
describe("Notiz teilen", () => {
  it("übergibt nur die angeklickte Notiz und den aktuellen Entwurf an native Share", async () => {
    const share = vi.fn().mockResolvedValue(undefined); vi.stubGlobal("navigator", { share });
    expect(await teileNotiz(notiz, "Offener Entwurf")).toBe("geteilt");
    expect(share).toHaveBeenCalledExactlyOnceWith({ title: "Test", text: "Test\n\nOffener Entwurf" });
    expect(exportiereNotizMd).not.toHaveBeenCalled();
    expect(notiz.inhalt).toBe("Gespeichert");
  });
  it("startet nur ohne Share-Unterstützung den bestehenden Markdown-Export", async () => {
    vi.stubGlobal("navigator", {});
    expect(await teileNotiz(notiz, "Entwurf")).toBe("download");
    expect(exportiereNotizMd).toHaveBeenCalledExactlyOnceWith({ ...notiz, inhalt: "Entwurf" });
  });
  it.each(["AbortError", "NotAllowedError"])("exportiert nach %s nicht heimlich stattdessen", async name => {
    vi.stubGlobal("navigator", { share: vi.fn().mockRejectedValue({ name }) });
    expect(await teileNotiz(notiz, "Entwurf")).toBe(name === "AbortError" ? "abgebrochen" : "fehler");
    expect(exportiereNotizMd).not.toHaveBeenCalled();
  });
  it("meldet fehlgeschlagenen Download statt Erfolg", async () => {
    vi.stubGlobal("navigator", {}); vi.mocked(exportiereNotizMd).mockImplementationOnce(() => { throw new Error("blocked"); });
    expect(await teileNotiz(notiz, "Entwurf")).toBe("fehler");
  });
});
