import type { EntityBase } from "../../core/entity";
import type { PrivacyClass } from "../../privacy/privacy";

export interface FinanceAccountRecord extends EntityBase {
  name: string;
  kind: string;
  currency: string;
  openingBalanceMinor: number;
  /** Exakter Legacy-Wert bis zur separat geprüften Rappen-Migration. */
  legacyOpeningBalanceMajor?: number;
  archivedAt?: string;
  legacyId?: string;
  privacyClass: PrivacyClass;
}

export interface TransactionRecord extends EntityBase {
  accountId?: string;
  amountMinor: number;
  /** Exakter Legacy-Wert; verhindert Präzisionsverlust beim ersten Kopierlauf. */
  legacyAmountMajor?: number;
  currency: string;
  direction: "income" | "expense";
  category: string;
  bookedAt: string;
  note?: string;
  source?: string;
  legacyId?: string;
  privacyClass: PrivacyClass;
}

export interface BudgetRecord extends EntityBase {
  title: string;
  limitMinor: number;
  currency: string;
  category?: string;
  period: "month" | "week" | "year";
  legacyId?: string;
  privacyClass: PrivacyClass;
}
