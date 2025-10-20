export type ColumnId = 'todo' | 'inprogress' | 'done';

export interface ChecklistItem {
  id: string;
  text: string;
  isCompleted: boolean;
  reference?: string;
  completedAt?: string; // ISO String
  createdAt: string; // ISO String
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  description?: string;
  checklist: ChecklistItem[];
  scheduledDate: string; // YYYY-MM-DD
  columnId: ColumnId;
  status: 'A Fazer' | 'Em Andamento' | 'Concluído';
  color: string;
  createdAt: string; // ISO String
  completedAt?: string; // ISO String
}

export interface Column {
  id: ColumnId;
  title: string;
}
