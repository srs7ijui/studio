'use client';

import { useState, useMemo } from 'react';
import Header from '@/components/layout/header';
import KanbanBoard from '@/components/kanban/kanban-board';
import { useKanbanStore } from '@/hooks/use-kanban-store';
import { Skeleton } from '@/components/ui/skeleton';
import { format, isAfter, endOfMonth, parseISO } from 'date-fns';
import type { Note } from '@/lib/types';
import { useUser } from '@/firebase';

export default function KanbanPage() {
  const { user, isUserLoading } = useUser();
  const { notes, addNote, updateNote, deleteNote, moveNote, isLoaded } = useKanbanStore(user?.uid);
  const [currentDate] = useState(new Date());

  const visibleNotes = useMemo(() => {
    if (!isLoaded) return [];
    
    const todayString = format(currentDate, 'yyyy-MM-dd');
    const endOfCurrentMonth = endOfMonth(currentDate);

    return notes.filter(note => {
      // Show all non-completed notes scheduled for today or earlier
      if (note.status !== 'Concluído') {
         return note.scheduledDate <= todayString;
      }
      // For completed notes, show them only if they were completed this month
      if (note.completedAt) {
          const completedDate = parseISO(note.completedAt);
          return !isAfter(completedDate, endOfCurrentMonth);
      }
      // Fallback for completed notes without completedAt
      return false;
    });
  }, [notes, isLoaded, currentDate]);

  const isLoading = isUserLoading || !isLoaded;

  return (
    <div className="flex min-h-screen w-full flex-col bg-secondary/50 dark:bg-background">
      <Header addNote={addNote} />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
        ) : (
          <KanbanBoard
            notes={visibleNotes}
            updateNote={updateNote}
            deleteNote={deleteNote}
            moveNote={moveNote}
          />
        )}
      </main>
    </div>
  );
}
