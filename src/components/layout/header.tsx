'use client';

import type { FC } from 'react';
import { Button } from "@/components/ui/button";
import { Plus, FileText } from "lucide-react";
import AddNoteDialog from "@/components/kanban/add-note-dialog";
import type { Note } from '@/lib/types';
import ReportDialog from '@/components/reports/report-dialog';
import { useKanbanStore } from '@/hooks/use-kanban-store';
import { useUser } from '@/firebase';

interface HeaderProps {
  addNote: (note: Omit<Note, 'id' | 'columnId' | 'userId'>) => void;
}

const Header: FC<HeaderProps> = ({ addNote }) => {
  const { user } = useUser();
  const { notes } = useKanbanStore(user?.uid);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <div className="flex items-center gap-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6 text-primary"
        >
          <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
          <path d="M2 17l10 5 10-5"></path>
          <path d="M2 12l10 5 10-5"></path>
        </svg>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Financeiro SRS7
        </h1>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <ReportDialog notes={notes} />
        <AddNoteDialog addNote={addNote}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Adicionar Nota
          </Button>
        </AddNoteDialog>
      </div>
    </header>
  );
};

export default Header;
