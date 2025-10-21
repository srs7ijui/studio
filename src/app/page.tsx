'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/layout/header';
import KanbanBoard from '@/components/kanban/kanban-board';
import { useKanbanStore } from '@/hooks/use-kanban-store';
import { Skeleton } from '@/components/ui/skeleton';
import { useUser } from '@/firebase';

export default function KanbanPage() {
  const { user, isUserLoading } = useUser();
  const { visibleNotes, addNote, updateNote, deleteNote, moveNote, isLoaded } = useKanbanStore(user?.uid);

  const isLoading = isUserLoading || !isLoaded;

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40 dark:bg-background">
      <Header addNote={addNote} />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Painel de Tarefas
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Organize suas tarefas financeiras de forma simples e visual.
          </p>
        </div>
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
