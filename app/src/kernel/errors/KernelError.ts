export type KernelErrorCode =
  | "storage"
  | "migration"
  | "validation"
  | "sync"
  | "permission"
  | "ai"
  | "file"
  | "unknown";

export class KernelError extends Error {
  readonly code: KernelErrorCode;
  readonly recoverable: boolean;
  readonly cause?: unknown;

  constructor(
    code: KernelErrorCode,
    message: string,
    options: { cause?: unknown; recoverable?: boolean } = {},
  ) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.recoverable = options.recoverable ?? true;
    this.cause = options.cause;
  }
}

export class StorageError extends KernelError {
  constructor(message: string, cause?: unknown) {
    super("storage", message, { cause });
  }
}

export class MigrationError extends KernelError {
  constructor(message: string, cause?: unknown) {
    super("migration", message, { cause });
  }
}

export class ValidationError extends KernelError {
  constructor(message: string, cause?: unknown) {
    super("validation", message, { cause });
  }
}

export class SyncError extends KernelError {
  constructor(message: string, cause?: unknown) {
    super("sync", message, { cause });
  }
}

export class PermissionError extends KernelError {
  constructor(message: string, cause?: unknown) {
    super("permission", message, { cause, recoverable: false });
  }
}

export class AiError extends KernelError {
  constructor(message: string, cause?: unknown) {
    super("ai", message, { cause });
  }
}

export class FileError extends KernelError {
  constructor(message: string, cause?: unknown) {
    super("file", message, { cause });
  }
}

export function userFacingKernelError(error: unknown): string {
  if (error instanceof KernelError) return error.message;
  return "BABAT RED konnte die Aktion nicht abschließen. Bitte erneut versuchen oder Diagnose öffnen.";
}
