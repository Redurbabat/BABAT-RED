import { describe, it, expect } from "vitest";
import { ipDecode, IP_ERSTE, IP_ZWEITE, IP_BEISPIELE } from "./ipSchutz";

describe("ipDecode", () => {
  it("dekodiert IP44", () => {
    const r = ipDecode("IP44")!;
    expect(r.erste).toBe("4");
    expect(r.zweite).toBe("4");
    expect(r.fremdkoerper).toContain("1 mm");
    expect(r.wasser).toContain("Spritzwasser");
  });
  it("toleriert Kleinschreibung, Leerzeichen und fehlendes IP-Präfix", () => {
    expect(ipDecode("ip 65")?.erste).toBe("6");
    expect(ipDecode("20")?.wasser).toBe(IP_ZWEITE["0"]);
  });
  it("staubdicht + Untertauchen (IP68)", () => {
    const r = ipDecode("IP68")!;
    expect(r.fremdkoerper).toBe(IP_ERSTE["6"]);
    expect(r.wasser).toContain("dauerndes Untertauchen");
  });
  it("ungültige Codes → null", () => {
    expect(ipDecode("IP99")).toBeNull(); // 9 gibt es nur an zweiter Stelle → erste 9 ungültig
    expect(ipDecode("IP4")).toBeNull();
    expect(ipDecode("Quatsch")).toBeNull();
  });
});

describe("IP_BEISPIELE", () => {
  it("jedes Beispiel ist ein gültiger, dekodierbarer Code", () => {
    expect(IP_BEISPIELE.length).toBeGreaterThanOrEqual(5);
    for (const b of IP_BEISPIELE) {
      expect(ipDecode(b.code)).not.toBeNull();
      expect(b.einsatz.length).toBeGreaterThan(0);
    }
  });
});
