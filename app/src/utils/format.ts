export const RED_LOCALE = "de-CH" as const;

const chfFormatter = new Intl.NumberFormat(RED_LOCALE, {
  style: "currency",
  currency: "CHF",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCHF(value: number): string {
  return chfFormatter.format(value);
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(RED_LOCALE, options).format(value);
}

export function formatUnit(value: number, unit: string, options?: Intl.NumberFormatOptions): string {
  return `${formatNumber(value, options)} ${unit}`;
}

export function formatDate(value: Date | string | number, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(RED_LOCALE, options ?? { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));
}

export function formatDateTime(value: Date | string | number): string {
  return formatDate(value, { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
