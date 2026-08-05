import { describe, expect, it } from "vitest";
import {
  base64Decode,
  base64Encode,
  caesar,
  morseDecode,
  morseEncode,
  rot13,
} from "./CodiererService";

describe("rot13", () => {
  it("verschiebt Buchstaben um 13", () => {
    expect(rot13("Abc")).toBe("Nop");
  });

  it("ist selbstinvers", () => {
    expect(rot13(rot13("Hallo Welt!"))).toBe("Hallo Welt!");
  });

  it("lässt Nicht-Buchstaben unverändert", () => {
    expect(rot13("a-b 1")).toBe("n-o 1");
  });
});

describe("caesar", () => {
  it("verschiebt um positive Stellen mit Umbruch", () => {
    expect(caesar("xyz", 3)).toBe("abc");
  });

  it("erlaubt negative Verschiebung", () => {
    expect(caesar("abc", -3)).toBe("xyz");
  });

  it("erhält Groß-/Kleinschreibung und Rest", () => {
    expect(caesar("Hallo, Welt!", 1)).toBe("Ibmmp, Xfmu!");
  });

  it("ist mod 26 stabil", () => {
    expect(caesar("abc", 26)).toBe("abc");
    expect(caesar("abc", 29)).toBe("def");
  });
});

describe("base64", () => {
  it("kodiert und dekodiert UTF-8 verlustfrei", () => {
    expect(base64Decode(base64Encode("Grüße"))).toBe("Grüße");
  });

  it("kodiert einfachen ASCII-Text", () => {
    expect(base64Encode("Man")).toBe("TWFu");
  });

  it("gibt null bei ungültigem Base64 zurück", () => {
    expect(base64Decode("###")).toBeNull();
  });

  it("dekodiert leeren String zu leerem String", () => {
    expect(base64Decode(base64Encode(""))).toBe("");
  });
});

describe("morseEncode", () => {
  it("kodiert SOS", () => {
    expect(morseEncode("SOS")).toBe("... --- ...");
  });

  it("trennt Wörter mit Schrägstrich", () => {
    expect(morseEncode("SO S")).toBe("... --- / ...");
  });

  it("überspringt unbekannte Zeichen", () => {
    expect(morseEncode("A!B")).toBe(".- -...");
  });

  it("kodiert Ziffern", () => {
    expect(morseEncode("1")).toBe(".----");
  });
});

describe("morseDecode", () => {
  it("dekodiert SOS", () => {
    expect(morseDecode("... --- ...")).toBe("SOS");
  });

  it("ist invers zu morseEncode", () => {
    expect(morseDecode(morseEncode("HELLO WORLD"))).toBe("HELLO WORLD");
  });

  it("ignoriert unbekannte Codes", () => {
    expect(morseDecode(".- ...... -...")).toBe("AB");
  });

  it("trennt Wörter am Schrägstrich", () => {
    expect(morseDecode("... --- / ...")).toBe("SO S");
  });
});
