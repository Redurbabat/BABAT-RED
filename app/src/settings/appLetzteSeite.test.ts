import { beforeEach, describe, expect, it } from "vitest";
import { leseLetzteBereichsSeite, merkeLetzteBereichsSeite } from "./appLetzteSeite";

beforeEach(() => {
  localStorage.removeItem("redOs.appLetzteSeite");
});

describe("appLetzteSeite", () => {
  it("stellt die letzte interne Seite derselben Bereichs-App wieder her", () => {
    merkeLetzteBereichsSeite("gym");
    merkeLetzteBereichsSeite("exam");

    expect(leseLetzteBereichsSeite("health")).toBe("gym");
    expect(leseLetzteBereichsSeite("learning")).toBe("exam");
  });

  it("faellt bei unbekannten oder fremden gespeicherten Tabs auf App-Home zurueck", () => {
    localStorage.setItem("redOs.appLetzteSeite", JSON.stringify({ health: "finance", learning: "unbekannt" }));

    expect(leseLetzteBereichsSeite("health")).toBe("health");
    expect(leseLetzteBereichsSeite("learning")).toBe("learning");
  });

  it("stellt private Einstiege nicht automatisch wieder her", () => {
    merkeLetzteBereichsSeite("settings");
    merkeLetzteBereichsSeite("passwort");

    expect(leseLetzteBereichsSeite("settings")).toBe("settings");
  });
});
