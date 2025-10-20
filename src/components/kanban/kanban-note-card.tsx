'use client';

import type { FC } from 'react';
import type { Note, ChecklistItem, ColumnId } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Trash2, ArrowLeft, ArrowRight, GripVertical } from 'lucide-react';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface KanbanNoteCardProps {
  note: Note;
  updateNote: (noteId: string, updatedData: Partial<Note>) => void;
  deleteNote: (noteId: string) => void;
  moveNote: (noteId: string, newColumnId: ColumnId) => void;
  isFirstColumn: boolean;
  isLastColumn: boolean;
}

const KanbanNoteCard: FC<KanbanNoteCardProps> = ({ note, updateNote, deleteNote, moveNote, isFirstColumn, isLastColumn }) => {

  const handleChecklistChange = (itemId: string, isCompleted: boolean) => {
    const updatedChecklist = note.checklist.map(item =>
      item.id === itemId ? { ...item, isCompleted } : item
    );
    updateNote(note.id, { checklist: updatedChecklist });
  };

  const handleMove = (direction: 'prev' | 'next') => {
    const columns: ColumnId[] = ['todo', 'inprogress', 'done'];
    const currentIndex = columns.indexOf(note.columnId);
    const newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (newIndex >= 0 && newIndex < columns.length) {
      moveNote(note.id, columns[newIndex]);
    }
  };
  
  const checklistProgress = note.checklist.length > 0
    ? (note.checklist.filter(item => item.isCompleted).length / note.checklist.length) * 100
    : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: "spring", stiffness: 200, damping: 25 }}
      className="group"
    >
      <Card className="overflow-hidden shadow-md transition-shadow duration-300 hover:shadow-primary/20 hover:shadow-lg">
        <CardHeader className="relative flex-row items-start space-y-0 bg-card p-4">
          <div className="flex-1 space-y-1">
            <CardTitle className="text-lg">{note.title}</CardTitle>
            <p className="text-xs text-muted-foreground">
              Agendado para: {format(parseISO(note.scheduledDate + 'T12:00:00Z'), "dd 'de' MMMM", { locale: ptBR })}
            </p>
          </div>
          <GripVertical className="h-5 w-5 cursor-grab text-muted-foreground" />
        </CardHeader>
        <CardContent className="space-y-4 p-4">
          {note.description && <p className="text-sm text-muted-foreground">{note.description}</p>}

          {note.checklist.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">Checklist</h4>
                <span className="text-xs text-muted-foreground">{Math.round(checklistProgress)}%</span>
              </div>
              <div className="h-1 w-full rounded-full bg-secondary">
                <motion.div 
                  className="h-1 rounded-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${checklistProgress}%` }}
                />
              </div>
              <div className="space-y-2 pt-2">
                {note.checklist.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <Checkbox
                      id={`checklist-${note.id}-${item.id}`}
                      checked={item.isCompleted}
                      onCheckedChange={(checked) => handleChecklistChange(item.id, !!checked)}
                    />
                    <label
                      htmlFor={`checklist-${note.id}-${item.id}`}
                      className={`flex-1 text-sm ${item.isCompleted ? 'text-muted-foreground line-through' : 'text-foreground'}`}
                    >
                      {item.text}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between bg-secondary/50 p-2">
          <div className="flex items-center gap-1">
             <Button variant="ghost" size="icon" onClick={() => handleMove('prev')} disabled={isFirstColumn}>
                <ArrowLeft className="h-4 w-4" />
             </Button>
             <Button variant="ghost" size="icon" onClick={() => handleMove('next')} disabled={isLastColumn}>
                <ArrowRight className="h-4 w-4" />
             </Button>
          </div>
          <Button variant="ghost" size="icon" onClick={() => deleteNote(note.id)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default KanbanNoteCard;
