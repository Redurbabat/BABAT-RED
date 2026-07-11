// tests/manual-tests.ts

/**
 * Manuelle Tests und Validierung
 * 
 * Diese Datei enthält manuelle Tests und Validierungen, die nicht automatisch durchgeführt werden.
 * Sie dienen dazu, bestimmte Funktionen oder Szenarien zu überprüfen, die nicht automatisiert werden können.
 */

import { expect } from '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import React from 'react';
import { useDB } from '../features/db';
import { schema } from '../schema';

/**
 * Testet die Verbindung zur Datenbank
 */
test('Datenbankverbindung', async () => {
  const db = useDB();
  expect(db).not.toBeNull();
});

/**
 * Testet das Rendering einer Komponente
 */
test('Komponenten-Rendering', async () => {
  const { container } = render(<div>Hello World!</div>);
  expect(container).not.toBeNull();
});

/**
 * Testet die Validierung von Nutzerdaten
 */
test('Nutzerdaten-Validierung', async () => {
  const nutzerdaten = { name: 'Max Mustermann', alter: 30 };
  const Fehler = schema.validate(nutzerdaten);
  expect(Fehler).toBeUndefined();
});
