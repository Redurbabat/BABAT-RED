import { expect } from 'chai';
import { describe, it } from 'mocha';
import { useDB } from '../features/db';
import { renderApp } from '../features/render';

describe('Automatisierte Tests', () => {
  it('Überprüft die Initialisierung der Datenbank', () => {
    const db = useDB();
    expect(db).to.not.be.undefined;
  });

  it('Überprüft die Darstellung der App', () => {
    const app = renderApp();
    expect(app).to.not.be.undefined;
  });

  it('Überprüft die Verbindung zur Cloud (nicht aktiv)', () => {
    const cloudBackup = useDB().getCloudBackupStatus();
    expect(cloudBackup).to.be.false;
  });

  it('Überprüft die Anzahl der offenen Hausaufgaben', () => {
    const offeneHausaufgaben = useDB().getOffeneHausaufgaben();
    expect(offeneHausaufgaben).to.equal(0);
  });

  it('Überprüft die Anzahl der Karten im Training', () => {
    const kartenImTraining = useDB().getKartenImTraining();
    expect(kartenImTraining).to.equal(0);
  });

  it('Überprüft die Monatsbilanz', () => {
    const monatsbilanz = useDB().getMonatsbilanz();
    expect(monatsbilanz).to.equal(0);
  });

  it('Überprüft die Anzahl der Termine heute', () => {
    const termineHeute = useDB().getTermineHeute();
    expect(termineHeute).to.equal(0);
  });

  it('Überprüft die Anzahl der To-Dos', () => {
    const toDos = useDB().getToDos();
    expect(toDos).to.equal(0);
  });

  it('Überprüft die Anzahl der Gewohnheiten', () => {
    const gewohnheiten = useDB().getGewohnheiten();
    expect(gewohnheiten).to.equal(0);
  });

  it('Überprüft die Anzahl der aktiven Ziele', () => {
    const aktiveZiele = useDB().getAktiveZiele();
    expect(aktiveZiele).to.equal(0);
  });

  it('Überprüft die Anzahl der Notizen', () => {
    const notizen = useDB().getNotizen();
    expect(notizen).to.equal(3);
  });

  it('Überprüft die Anzahl der Aufgaben in Notizen', () => {
    const aufgabenInNotizen = useDB().getAufgabenInNotizen();
    expect(aufgabenInNotizen).to.equal(0);
  });
});
