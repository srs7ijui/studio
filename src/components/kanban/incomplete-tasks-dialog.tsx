'use client';

import type { FC } from 'react';
import type { Note } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

interface IncompleteTasksDialogProps {
  notes: Note[];
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const IncompleteTasksDialog: FC<IncompleteTasksDialogProps> = ({ notes, isOpen, onOpenChange }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <AlertTriangle className="h-6 w-6 text-yellow-500" />
            Lembrete de Tarefas em Progresso
          </DialogTitle>
          <DialogDescription className="pt-2">
            Você tem as seguintes tarefas na coluna "Em Progresso". Não se esqueça de finalizá-las!
          </DialogDescription>
        </DialogHeader>
        <div className="my-4 space-y-2">
          {notes.map(note => (
            <div key={note.id} className="rounded-md border bg-secondary/50 p-3">
              <p className="font-semibold text-foreground">{note.title}</p>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Entendido</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default IncompleteTasksDialog;
