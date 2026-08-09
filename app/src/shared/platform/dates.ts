import type { Brand } from "../../kernel/core/entity";
import { ValidationError } from "../../kernel/errors/KernelError";

export type LocalDate = Brand<string, "LocalDate">;
export type Instant = Brand<string, "Instant">;
export type LocalDateTime = Brand<string, "LocalDateTime">;

const LOCAL_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function localDate(value: string): LocalDate {
  if (!LOCAL_DATE_PATTERN.test(value)) {
    throw new ValidationError(`Ungültiges lokales Datum: ${value}`);
  }
  const [year, month, day] = value.split("-").map(Number);
  const candidate = new Date(year!, month! - 1, day!);
  if (
    candidate.getFullYear() !== year
    || candidate.getMonth() !== month! - 1
    || candidate.getDate() !== day
  ) {
    throw new ValidationError(`Ungültiges lokales Datum: ${value}`);
  }
  return value as LocalDate;
}

export function instant(value: string): Instant {
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) throw new ValidationError(`Ungültiger Zeitpunkt: ${value}`);
  return new Date(timestamp).toISOString() as Instant;
}

export function todayLocalDate(now = new Date()): LocalDate {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}` as LocalDate;
}

export function localDateStart(date: LocalDate): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year!, month! - 1, day!, 0, 0, 0, 0);
}

export function nextLocalDate(date: LocalDate): LocalDate {
  const next = localDateStart(date);
  next.setDate(next.getDate() + 1);
  return todayLocalDate(next);
}
