'use client';

import type { FC } from 'react';
import { useMemo, useState } from 'react';
import KanbanColumn from './kanban-column';
import NoteDetailDialog from './note-detail-dialog';
import type { Note, ColumnId } from '@/lib/types';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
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
      const column = note.columnId || 'todo';
      if (acc[column]) {
        acc[column].push(note);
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

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const activeId = String(active.id);
      const overId = String(over.id);

      const activeNote = notes.find(n => n.id === activeId);
      const overNote = notes.find(n => n.id === overId);
      
      // Dropping over a column
      const overColumnId = columnsData.find(c => c.id === overId)?.id;

      if (activeNote && overColumnId && activeNote.columnId !== overColumnId) {
        moveNote(activeId, overColumnId);
        return;
      }

      // Dropping over another card in a different column
      if (activeNote && overNote && activeNote.columnId !== overNote.columnId) {
        moveNote(activeId, overNote.columnId);
      }
    }
  };
  
  const noteIds = useMemo(() => notes.map(n => n.id), [notes]);


  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={noteIds} strategy={verticalListSortingStrategy}>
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
        </SortableContext>
      </DndContext>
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
