import { StorageError } from "../errors/KernelError";
import { RedDatabase } from "./RedDatabase";

let database: RedDatabase | undefined;

export function isKernelDatabaseSupported(): boolean {
  return typeof indexedDB !== "undefined";
}

export function getRedDatabase(): RedDatabase {
  if (!isKernelDatabaseSupported()) {
    throw new StorageError("IndexedDB ist auf diesem Gerät nicht verfügbar. Der sichere Legacy-Speicher bleibt aktiv.");
  }
  database ??= new RedDatabase();
  return database;
}

export function setRedDatabaseForTests(next: RedDatabase | undefined): void {
  database?.close();
  database = next;
}
