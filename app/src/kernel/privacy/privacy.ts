import { PermissionError } from "../errors/KernelError";

export type PrivacyClass =
  | "public"
  | "normal"
  | "sensitive"
  | "private"
  | "neverAi"
  | "neverCloud";

export type DataDomain =
  | "calendar"
  | "tasks"
  | "health"
  | "finance"
  | "notes"
  | "projects"
  | "files"
  | "vault"
  | "intima"
  | "password"
  | "privateJournal";

export type DataScope = DataDomain | `${DataDomain}.read` | `${DataDomain}.write`;

const SCOPE_PRIVACY: Record<DataDomain, PrivacyClass> = {
  calendar: "normal",
  tasks: "normal",
  health: "sensitive",
  finance: "sensitive",
  notes: "normal",
  projects: "normal",
  files: "sensitive",
  vault: "neverAi",
  intima: "neverAi",
  password: "neverAi",
  privateJournal: "neverAi",
};

function scopeDomain(scope: DataScope): DataDomain {
  return scope.split(".")[0] as DataDomain;
}

export function privacyClassForScope(scope: DataScope): PrivacyClass {
  return SCOPE_PRIVACY[scopeDomain(scope)];
}

export function isNeverAiScope(scope: DataScope): boolean {
  return privacyClassForScope(scope) === "neverAi";
}

export function mayUseForAi(scope: DataScope): boolean {
  return privacyClassForScope(scope) !== "neverAi";
}

export function mayUseForCloud(scope: DataScope): boolean {
  return privacyClassForScope(scope) !== "neverCloud";
}

export function assertAiScopeAllowed(scope: DataScope): void {
  if (!mayUseForAi(scope)) {
    throw new PermissionError(`${scope} ist dauerhaft von KI-Zugriffen ausgeschlossen.`);
  }
}
