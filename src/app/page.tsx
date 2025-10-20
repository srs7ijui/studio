'use client';

import { useMemo } from 'react';
import Header from '@/components/layout/header';
import KanbanBoard from '@/components/kanban/kanban-board';
import { useKanbanStore } from '@/hooks/use-kanban-store';
import { Skeleton } from '@/components/ui/skeleton';
import { format, isAfter, endOfMonth, parseISO, startOfToday, isSameDay } from 'date-fns';
import type { Note } from '@/lib/types';
import { useUser } from '@/firebase';

export default function KanbanPage() {
  const { user, isUserLoading } = useUser();
  const { notes, addNote, updateNote, deleteNote, moveNote, isLoaded } = useKanbanStore(user?.uid);

  const visibleNotes = useMemo(() => {
    if (!isLoaded) return [];

    const today = startOfToday();
    const endOfCurrentMonth = endOfMonth(today);

    return notes.filter(note => {
      const scheduledDate = parseISO(note.scheduledDate + 'T12:00:00Z');
      
      // Sempre mostrar notas 'A Fazer' ou 'Fazendo' que estão agendadas para hoje ou antes
      if (note.status !== 'Concluído') {
        return !isAfter(scheduledDate, today);
      }

      // Para notas 'Concluído', mostrar apenas se foram concluídas neste mês
      if (note.completedAt) {
        const completedDate = parseISO(note.completedAt);
        // Garante que a nota concluída só apareça até o final do mês em que foi concluída.
        return !isAfter(completedDate, endOfCurrentMonth);
      }
      
      // Caso de fallback para notas concluídas sem `completedAt` (não deve acontecer)
      return false;
    });
  }, [notes, isLoaded]);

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
