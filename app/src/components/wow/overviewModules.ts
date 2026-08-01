export type OverviewModule<T = unknown> = {
  label: string;
  tab: string;
  group?: string;
  payload?: T;
};

export function uniqueOverviewModules<T extends OverviewModule>(modules: T[]): T[] {
  const seenTabs = new Set<string>();
  const seenLabels = new Set<string>();
  return modules.filter((module) => {
    const label = module.label.trim().toLocaleLowerCase("de-CH");
    if (seenTabs.has(module.tab) || seenLabels.has(label)) return false;
    seenTabs.add(module.tab);
    seenLabels.add(label);
    return true;
  });
}

export function groupOverviewModules<T extends OverviewModule>(modules: T[]): { label: string; modules: T[] }[] {
  const unique = uniqueOverviewModules(modules);
  if (!unique.length) return [];
  if (!unique.some((module) => module.group)) {
    return unique.length <= 4
      ? [{ label: "Kernmodule", modules: unique }]
      : [{ label: "Kernmodule", modules: unique.slice(0, 4) }, { label: "Weitere Module", modules: unique.slice(4) }];
  }
  const groups = new Map<string, T[]>();
  for (const module of unique) {
    const label = module.group?.trim() || "Weitere Module";
    const target = groups.get(label) ?? [];
    target.push(module);
    groups.set(label, target);
  }
  const entries = [...groups].map(([label, items]) => ({ label, modules: items }));
  if (entries.length <= 4) return entries;
  return [...entries.slice(0, 3), {
    label: "Weitere Module",
    modules: entries.slice(3).flatMap((group) => group.modules),
  }];
}
