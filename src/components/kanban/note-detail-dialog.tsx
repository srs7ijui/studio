'use client';

import type { FC } from 'react';
import type { Note } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface NoteDetailDialogProps {
  note: Note | null;
  isOpen: boolean;
  onClose: () => void;
  updateNote: (noteId: string, updatedData: Partial<Note>) => void;
}

const NoteDetailDialog: FC<NoteDetailDialogProps> = ({ note, isOpen, onClose, updateNote }) => {
  if (!note) return null;

  const handleChecklistChange = (itemId: string, isCompleted: boolean) => {
    const updatedChecklist = note.checklist.map(item =>
      item.id === itemId
        ? {
            ...item,
            isCompleted,
            completedAt: isCompleted ? new Date().toISOString() : undefined,
          }
        : item
    );

    const completedItems = updatedChecklist.filter(item => item.isCompleted).length;
    const totalItems = updatedChecklist.length;
    let newStatus = note.status;
    let newColumnId = note.columnId;

    if (totalItems > 0) {
      if (completedItems === totalItems) {
        newStatus = 'Concluído';
        newColumnId = 'done';
      } else if (completedItems > 0 && note.columnId === 'todo') {
        newStatus = 'Fazendo';
        newColumnId = 'inprogress';
      }
    }
    
    const updateData: Partial<Note> = { checklist: updatedChecklist };
    if (newStatus !== note.status) {
        updateData.status = newStatus;
        updateData.columnId = newColumnId;
        if(newColumnId === 'done') {
            updateData.completedAt = new Date().toISOString();
        }
    }

    updateNote(note.id, updateData);
  };
  
  const handleReferenceChange = (itemId: string, reference: string) => {
    const updatedChecklist = note.checklist.map(item =>
      item.id === itemId ? { ...item, reference } : item
    );
    updateNote(note.id, { checklist: updatedChecklist });
  };

  const checklistProgress = note.checklist.length > 0
    ? (note.checklist.filter(item => item.isCompleted).length / note.checklist.length) * 100
    : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">{note.title}</DialogTitle>
          {note.description && (
            <DialogDescription>{note.description}</DialogDescription>
          )}
          <p className="text-sm text-muted-foreground pt-2">
            Agendado para: {format(parseISO(note.scheduledDate + 'T12:00:00Z'), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </DialogHeader>
        
        {note.checklist.length > 0 && (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-lg font-semibold">Checklist</h4>
                <span className="text-sm text-muted-foreground">{Math.round(checklistProgress)}%</span>
              </div>
              <Progress value={checklistProgress} className="h-2" />
              <div className="space-y-3 pt-4 max-h-60 overflow-y-auto">
                {note.checklist.map(item => (
                  <div key={item.id} className="flex flex-col gap-2 rounded-md bg-secondary/50 p-3">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id={`detail-checklist-${note.id}-${item.id}`}
                        checked={item.isCompleted}
                        onCheckedChange={(checked) => handleChecklistChange(item.id, !!checked)}
                        className="h-5 w-5 mt-0.5"
                      />
                      <div className="flex-1">
                        <label
                          htmlFor={`detail-checklist-${note.id}-${item.id}`}
                          className={`flex-1 text-base cursor-pointer ${item.isCompleted ? 'text-muted-foreground line-through' : 'text-foreground'}`}
                        >
                          {item.text}
                        </label>
                         {item.isCompleted && item.completedAt && (
                          <p className="text-xs text-muted-foreground">
                            Concluído em: {format(parseISO(item.completedAt), 'dd/MM/yyyy', { locale: ptBR })}
                          </p>
                        )}
                      </div>
                    </div>
                    {item.isCompleted && (
                       <div className="pl-8">
                         <Input
                           placeholder="Numero da NF, COD ou ticket"
                           value={item.reference || ''}
                           onChange={(e) => handleReferenceChange(item.id, e.target.value)}
                           className="h-8 text-sm"
                         />
                       </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button onClick={onClose}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NoteDetailDialog;
