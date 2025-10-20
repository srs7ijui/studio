'use client';

import { useState, useMemo, useEffect } from 'react';
import Header from '@/components/layout/header';
import KanbanBoard from '@/components/kanban/kanban-board';
import { useKanbanStore } from '@/hooks/use-kanban-store';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import IncompleteTasksDialog from '@/components/kanban/incomplete-tasks-dialog';
import type { Note } from '@/lib/types';

export default function KanbanPage() {
  const { notes, addNote, updateNote, deleteNote, moveNote, isLoaded } = useKanbanStore();
  const [currentDate] = useState(new Date());
  const [showIncompleteDialog, setShowIncompleteDialog] = useState(false);
  const [incompleteNotes, setIncompleteNotes] = useState<Note[]>([]);

  const visibleNotes = useMemo(() => {
    if (!isLoaded) return [];
    const todayString = format(currentDate, 'yyyy-MM-dd');
    return notes.filter(note => note.scheduledDate <= todayString);
  }, [notes, isLoaded, currentDate]);

  useEffect(() => {
    if (isLoaded) {
      const today = new Date();
      const inProgressNotes = visibleNotes.filter(
        note => note.columnId === 'inprogress'
      );
      if (inProgressNotes.length > 0) {
        setIncompleteNotes(inProgressNotes);
        setShowIncompleteDialog(true);
      }
    }
  }, [isLoaded, visibleNotes]);


  return (
    <div className="flex min-h-screen w-full flex-col bg-secondary/50 dark:bg-background">
      <Header addNote={addNote} />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        {isLoaded ? (
          <KanbanBoard
            notes={visibleNotes}
            updateNote={updateNote}
            deleteNote={deleteNote}
            moveNote={moveNote}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-24 w-full" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        )}
      </main>
      <IncompleteTasksDialog
        isOpen={showIncompleteDialog}
        onOpenChange={setShowIncompleteDialog}
        notes={incompleteNotes}
       />
    </div>
  );
}
