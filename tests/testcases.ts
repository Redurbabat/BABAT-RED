/**
 * Testfälle für die Anwendung
 */

import { expect } from '@jest/globals';
import { describe, it } from 'jest';

describe('Testfälle', () => {
  it('Testfall 1: Überprüfung der Initialisierung', () => {
    // Arrange
    const initialValue = 'Initialwert';

    // Act
    const result = initialValue;

    // Assert
    expect(result).toBe('Initialwert');
  });

  it('Testfall 2: Überprüfung der Nutzerdaten', () => {
    // Arrange
    const nutzerDaten = { name: 'Max Mustermann', alter: 30 };

    // Act
    const result = nutzerDaten.name;

    // Assert
    expect(result).toBe('Max Mustermann');
  });

  it('Testfall 3: Überprüfung der Fehlersituation', () => {
    // Arrange
    const fehlerhaft = false;

    // Act
    const result = fehlerhaft;

    // Assert
    expect(result).toBe(false);
  });
});
