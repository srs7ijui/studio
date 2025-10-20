'use client';

import type { FC } from 'react';
import KanbanNoteCard from './kanban-note-card';
import type { Note, Column, ColumnId } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { cn } from '@/lib/utils';

interface KanbanColumnProps {
  column: Column;
  notes: Note[];
  updateNote: (noteId: string, updatedData: Partial<Note>) => void;
  deleteNote: (noteId: string) => void;
  moveNote: (noteId: string, newColumnId: ColumnId) => void;
  isFirst: boolean;
  isLast: boolean;
  onCardClick: (note: Note) => void;
}

const KanbanColumn: FC<KanbanColumnProps> = ({ column, notes, updateNote, deleteNote, moveNote, isFirst, isLast, onCardClick }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  const noteIds = notes.map(n => n.id);

  return (
    <div ref={setNodeRef} className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-2">
        <h2 className="text-xl font-semibold text-foreground">{column.title}</h2>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">
          {notes.length}
        </span>
      </div>
      <motion.div
        layout
        className={cn(
          "flex min-h-[100px] flex-col gap-4 rounded-lg bg-card/50 p-2 transition-colors",
          isOver && "bg-primary/10"
        )}
      >
        <SortableContext items={noteIds} strategy={verticalListSortingStrategy}>
          <AnimatePresence>
            {notes.length > 0 ? (
              notes.map(note => (
                <KanbanNoteCard
                  key={note.id}
                  note={note}
                  updateNote={updateNote}
                  deleteNote={deleteNote}
                  moveNote={moveNote}
                  isFirstColumn={isFirst}
                  isLastColumn={isLast}
                  onCardClick={onCardClick}
                />
              ))
            ) : (
              <motion.div
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex h-24 items-center justify-center rounded-lg border-2 border-dashed border-border text-center text-muted-foreground"
              >
                Solte uma nota aqui.
              </motion.div>
            )}
          </AnimatePresence>
        </SortableContext>
      </motion.div>
    </div>
  );
};

export default KanbanColumn;
