export type ColumnId = 'todo' | 'inprogress' | 'done';

export interface ChecklistItem {
  id: string;
  text: string;
  isCompleted: boolean;
  reference?: string;
  completedAt?: string; // YYYY-MM-DD
}

export interface Note {
  id: string;
  title: string;
  description?: string;
  checklist: ChecklistItem[];
  scheduledDate: string; // YYYY-MM-DD
  columnId: ColumnId;
}

export interface Column {
  id: ColumnId;
  title: string;
}
