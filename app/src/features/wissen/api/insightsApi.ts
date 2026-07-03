import type { WissenNotiz } from '@/database/schema';
import { insightsService } from '@/features/wissen/services/InsightsService';

export async function getInsights(notizen: WissenNotiz[]) {
  try {
    const insights = await insightsService.generateAllInsights(notizen);
    return {
      success: true,
      data: insights,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      success: false,
      error: message,
      timestamp: new Date().toISOString(),
    };
  }
}

export async function mergeDuplicateNotes(notiz1: WissenNotiz, notiz2: WissenNotiz): Promise<WissenNotiz> {
  return {
    ...notiz1,
    inhalt: `${notiz1.inhalt}\n\n---\n\n**Merged from:** ${notiz2.titel}\n\n${notiz2.inhalt}`,
    tags: [...new Set([...(notiz1.tags || []), ...(notiz2.tags || [])])],
    properties: {
      ...notiz1.properties,
      ...notiz2.properties,
    },
  };
}

export async function archiveStaleNote(notiz: WissenNotiz): Promise<WissenNotiz> {
  return {
    ...notiz,
    ordner: 'archive',
    tags: [...new Set([...(notiz.tags || []), 'archived'])],
  };
}

export async function addMissingProperties(notiz: WissenNotiz): Promise<WissenNotiz> {
  return {
    ...notiz,
    properties: {
      ...notiz.properties,
      type: notiz.properties?.type || 'general',
      priority: notiz.properties?.priority || 'medium',
      status: notiz.properties?.status || 'active',
    },
  };
}
