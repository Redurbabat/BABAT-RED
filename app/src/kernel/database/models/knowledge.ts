import type { EntityBase } from "../../core/entity";
import type { PrivacyClass } from "../../privacy/privacy";

export interface NoteRecord extends EntityBase {
  title: string;
  folder: string;
  pinned: boolean;
  template: boolean;
  legacyId?: string;
  privacyClass: PrivacyClass;
}

export interface NoteBlockRecord extends EntityBase {
  noteId: string;
  position: number;
  kind: "markdown" | "text" | "checklist" | "code";
  content: string;
  privacyClass: PrivacyClass;
}

export interface LearningCardRecord extends EntityBase {
  deckId?: string;
  front: string;
  back: string;
  tags: string[];
  dueAt?: string;
  legacyId?: string;
  privacyClass: PrivacyClass;
}

export interface LearningReviewRecord extends EntityBase {
  cardId: string;
  reviewedAt: string;
  rating: number;
  nextDueAt?: string;
  durationMs?: number;
}

export interface LearningSessionRecord extends EntityBase {
  subjectId?: string;
  startedAt: string;
  completedAt?: string;
  correct: number;
  total: number;
  legacyId?: string;
}

export interface GraphEntityRecord extends EntityBase {
  type: string;
  title: string;
  metadata: Record<string, unknown>;
  privacyClass: PrivacyClass;
}

export interface GraphRelationRecord extends EntityBase {
  fromId: string;
  type: string;
  toId: string;
}
