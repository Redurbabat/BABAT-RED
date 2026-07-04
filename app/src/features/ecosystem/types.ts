/* Typen des RED-Ökosystems (App-Sicht). Datenquelle: data/ecosystem.json,
 * kompakt erzeugt aus brain/red-ecosystem/*.json via data/_buildData.mjs. */

export type EcoRoadmap = {
  phase1Mvp?: string;
  phase2?: string;
  phase3?: string;
  phase4?: string;
  phase5Vision?: string;
  [key: string]: string | undefined;
};

export type EcoSpace = {
  id: string;
  redName: string;
  displayName: string;
  category: string;
  icon: string;
  colorHint: string;
  shortDescription: string;
  longDescription: string;
  purpose: string;
  whyItExists: string;
  inspirationApps: string[];
  coreFeatures: string[];
  advancedFeatures: string[];
  exampleContent: string[];
  aiFunctions: string[];
  connectedSpaces: string[];
  roadmap: EcoRoadmap;
  privacyLevel: string;
  redCeoRole: string;
};

export type EcoTopic = {
  id: string;
  title: string;
  redSpaceId: string;
  category: string;
  difficulty: string;
  priority: string;
};

export type EcoConnection = {
  sourceId: string;
  targetId: string;
  relationType: string;
  strength: number;
  description: string;
  redCeoInsight: string;
};

export type EcosystemData = {
  spaces: EcoSpace[];
  topics: EcoTopic[];
  connections: EcoConnection[];
};
