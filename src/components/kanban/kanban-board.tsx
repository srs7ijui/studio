'use client';

import type { FC } from 'react';
import { useMemo, useState } from 'react';
import KanbanColumn from './kanban-column';
import NoteDetailDialog from './note-detail-dialog';
import type { Note, ColumnId } from '@/lib/types';
import { AnimatePresence } from 'framer-motion';

interface KanbanBoardProps {
  notes: Note[];
  updateNote: (noteId: string, updatedData: Partial<Note>) => void;
  deleteNote: (noteId: string) => void;
  moveNote: (noteId: string, newColumnId: ColumnId) => void;
}

const columnsData: { id: ColumnId; title: string }[] = [
  { id: 'todo', title: 'A Fazer' },
  { id: 'inprogress', title: 'Fazendo' },
  { id: 'done', title: 'Concluído' },
];

const KanbanBoard: FC<KanbanBoardProps> = ({ notes, updateNote, deleteNote, moveNote }) => {
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  const notesByColumn = useMemo(() => {
    const initialColumns: Record<ColumnId, Note[]> = {
      todo: [],
      inprogress: [],
      done: [],
    };
    return notes.reduce((acc, note) => {
      if (acc[note.columnId]) {
        acc[note.columnId].push(note);
      }
      return acc;
    }, initialColumns);
  }, [notes]);

  const handleCardClick = (note: Note) => {
    setSelectedNote(note);
  };

  const handleCloseDialog = () => {
    setSelectedNote(null);
  };

  const handleUpdateNoteInDialog = (noteId: string, updatedData: Partial<Note>) => {
    updateNote(noteId, updatedData);
    if (selectedNote && selectedNote.id === noteId) {
      setSelectedNote(prevNote => prevNote ? { ...prevNote, ...updatedData } : null);
    }
  };

  return (
    <>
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
              onCardClick={handleCardClick}
            />
          ))}
        </AnimatePresence>
      </div>
      <NoteDetailDialog
        note={selectedNote}
        isOpen={!!selectedNote}
        onClose={handleCloseDialog}
        updateNote={handleUpdateNoteInDialog}
      />
    </>
  );
};

export default KanbanBoard;
