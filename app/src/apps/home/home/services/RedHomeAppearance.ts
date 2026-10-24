/**
 * RED Home visual preferences – presentation only.
 *
 * The current user's choice is stored locally and never modifies health,
 * finance or learning data. A missing/unknown value is the premium "glas"
 * appearance; the historic "ruhig" layout remains one tap away.
 */
export type HomeAppearance = "glas" | "ruhig";

export const HOME_APPEARANCE_KEY = "redOs.home2031.appearance";

export function parseHomeAppearance(value: string | null | undefined): HomeAppearance {
  return value === "ruhig" ? "ruhig" : "glas";
}

export function readHomeAppearance(read?: () => string | null): HomeAppearance {
  try {
    const value = read ? read() : typeof localStorage !== "undefined"
      ? localStorage.getItem(HOME_APPEARANCE_KEY) : null;
    return parseHomeAppearance(value);
  } catch {
    return "glas";
  }
}

export function saveHomeAppearance(
  appearance: HomeAppearance,
  write?: (key: string, value: string) => void,
): boolean {
  try {
    if (write) write(HOME_APPEARANCE_KEY, appearance);
    else if (typeof localStorage !== "undefined") localStorage.setItem(HOME_APPEARANCE_KEY, appearance);
    else return false;
    return true;
  } catch {
    return false;
  }
}
