import { jest } from '@jest/globals';

// Testumgebung einrichten
const testEnvironment = {
  node: true,
};

// Konfiguration für Jest
const config = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  transform: {
    '^.+\\.(t|j)s$': '@swc/jest',
  },
  transformIgnorePatterns: ['node_modules/(?!(jest-)?react|react-dom|react-router|@swc)'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  collectCoverage: true,
  coverageReporters: ['json', 'text', 'lcov', 'clover'],
};

export default config;
