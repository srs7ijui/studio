'use client';

import type { FC } from 'react';
import { useMemo } from 'react';
import KanbanColumn from './kanban-column';
import type { Note, Column, ColumnId } from '@/lib/types';
import { AnimatePresence } from 'framer-motion';

interface KanbanBoardProps {
  notes: Note[];
  updateNote: (noteId: string, updatedData: Partial<Note>) => void;
  deleteNote: (noteId: string) => void;
  moveNote: (noteId: string, newColumnId: ColumnId) => void;
}

const columnsData: Column[] = [
  { id: 'todo', title: 'A Fazer' },
  { id: 'inprogress', title: 'Em Progresso' },
  { id: 'done', title: 'Concluído' },
];

const KanbanBoard: FC<KanbanBoardProps> = ({ notes, updateNote, deleteNote, moveNote }) => {
  const notesByColumn = useMemo(() => {
    return columnsData.reduce((acc, column) => {
      acc[column.id] = notes.filter(note => note.columnId === column.id);
      return acc;
    }, {} as Record<ColumnId, Note[]>);
  }, [notes]);

  return (
    <div className="grid flex-1 grid-cols-1 items-start gap-6 md:grid-cols-3">
      <AnimatePresence>
        {columnsData.map((column, index) => (
          <KanbanColumn
            key={column.id}
            column={column}
            notes={notesByColumn[column.id]}
            updateNote={updateNote}
            deleteNote={deleteNote}
            moveNote={moveNote}
            isFirst={index === 0}
            isLast={index === columnsData.length - 1}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default KanbanBoard;
