'use client';

import { FC, useState, useMemo } from 'react';
import type { Note, ChecklistItem } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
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
  const [itemToToggle, setItemToToggle] = useState<ChecklistItem | null>(null);

  if (!note) return null;

  const checklist = useMemo(() => note.checklist || [], [note.checklist]);

  const handleChecklistClick = (item: ChecklistItem) => {
    if (item.isCompleted) {
      setItemToToggle(item);
    } else {
      toggleChecklistItem(item, true);
    }
  };

  const confirmToggle = () => {
    if (itemToToggle) {
      toggleChecklistItem(itemToToggle, false);
      setItemToToggle(null);
    }
  };

  const cancelToggle = () => {
    setItemToToggle(null);
  };

  const toggleChecklistItem = (item: ChecklistItem, isCompleted: boolean) => {
    const updatedChecklist = checklist.map(i =>
      i.id === item.id
        ? {
            ...i,
            isCompleted,
            completedAt: isCompleted ? new Date().toISOString() : undefined,
            reference: isCompleted ? i.reference : undefined, // Limpa a referência ao desmarcar
          }
        : i
    );

    const completedItems = updatedChecklist.filter(item => item.isCompleted).length;
    const totalItems = updatedChecklist.length;
    let newStatus = note.status;
    let newColumnId = note.columnId;

    if (totalItems > 0) {
      if (completedItems === totalItems) {
        newStatus = 'Concluído';
        newColumnId = 'done';
      } else if (completedItems > 0) {
        newStatus = 'Fazendo';
        newColumnId = 'inprogress';
      } else {
        newStatus = 'A Fazer';
        newColumnId = 'todo';
      }
    }
    
    const updateData: Partial<Note> = { checklist: updatedChecklist };
    if (newStatus !== note.status) {
        updateData.status = newStatus;
        updateData.columnId = newColumnId;
        if(newColumnId === 'done') {
            updateData.completedAt = new Date().toISOString();
        } else {
            updateData.completedAt = undefined;
        }
    }

    updateNote(note.id, updateData);
  };
  
  const handleReferenceChange = (itemId: string, reference: string) => {
    const updatedChecklist = checklist.map(item =>
      item.id === itemId ? { ...item, reference } : item
    );
    updateNote(note.id, { checklist: updatedChecklist });
  };

  const checklistProgress = checklist.length > 0
    ? (checklist.filter(item => item.isCompleted).length / checklist.length) * 100
    : 0;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl">{note.title}</DialogTitle>
            {note.description && (
              <DialogDescription>{note.description}</DialogDescription>
            )}
            <p className="text-sm text-muted-foreground pt-2">
              Agendado para: {note.scheduledDate ? format(parseISO(note.scheduledDate + 'T12:00:00Z'), "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : 'N/A'}
            </p>
          </DialogHeader>
          
          {checklist.length > 0 && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-semibold">Checklist</h4>
                  <span className="text-sm text-muted-foreground">{Math.round(checklistProgress)}%</span>
                </div>
                <Progress value={checklistProgress} className="h-2" />
                <div className="space-y-3 pt-4 max-h-60 overflow-y-auto">
                  {checklist.map(item => (
                    <div key={item.id} className="flex flex-col gap-2 rounded-md bg-secondary/50 p-3">
                      <div className="flex items-start gap-3">
                        <Checkbox
                          id={`detail-checklist-${note.id}-${item.id}`}
                          checked={item.isCompleted}
                          onCheckedChange={() => handleChecklistClick(item)}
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
      
      <AlertDialog open={!!itemToToggle} onOpenChange={(open) => !open && cancelToggle()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Atenção!</AlertDialogTitle>
            <AlertDialogDescription>
              Este item já foi concluído. Se você desmarcá-lo, as informações salvas (como o número da NF/ticket) serão perdidas. Deseja continuar?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelToggle}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmToggle}>Continuar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default NoteDetailDialog;
