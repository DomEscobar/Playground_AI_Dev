export interface Card {
  id: string;
  title: string;
  description?: string;
  columnId: string;
  order: number;
  verdict?: Verdict;
}

export interface Column {
  id: string;
  title: string;
  order: number;
}

export type DragItemType = 'column' | 'card';

export type VerdictType = 'verified' | 'rejected' | 'needs_revision' | 'pending';

export interface Verdict {
  type: VerdictType;
  context?: string;
  verifiedAt?: string;
  verifiedBy?: string;
}