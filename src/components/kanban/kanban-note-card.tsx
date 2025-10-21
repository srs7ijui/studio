'use client';

import type { FC } from 'react';
import { useMemo } from 'react';
import type { Note, ColumnId } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, ArrowLeft, ArrowRight, GripVertical } from 'lucide-react';
import { motion } from 'framer-motion';
import { Progress } from '@/components/ui/progress';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cn } from '@/lib/utils';
import { isBefore, parseISO, startOfToday } from 'date-fns';

interface KanbanNoteCardProps {
  note: Note;
  updateNote: (noteId: string, updatedData: Partial<Note>) => void;
  deleteNote: (noteId: string) => void;
  moveNote: (noteId: string, newColumnId: ColumnId) => void;
  isFirstColumn: boolean;
  isLastColumn: boolean;
  onCardClick: (note: Note) => void;
}

const KanbanNoteCard: FC<KanbanNoteCardProps> = ({ note, updateNote, deleteNote, moveNote, isFirstColumn, isLastColumn, onCardClick }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: note.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleMove = (direction: 'prev' | 'next') => {
    const columns: ColumnId[] = ['todo', 'inprogress', 'done'];
    const currentIndex = columns.indexOf(note.columnId);
    const newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (newIndex >= 0 && newIndex < columns.length) {
      moveNote(note.id, columns[newIndex]);
    }
  };

  const checklistProgress = useMemo(() => {
    if (note.checklist.length === 0) return 0;
    const completedItems = note.checklist.filter(item => item.isCompleted).length;
    return (completedItems / note.checklist.length) * 100;
  }, [note.checklist]);

  const isOverdue = useMemo(() => {
    const today = startOfToday();
    if (!note.scheduledDate) return false;
    // Adiciona T00:00:00 para garantir que a string seja interpretada corretamente no fuso horário local
    // e evitar problemas de hidratação entre servidor (UTC) e cliente (local).
    const scheduled = parseISO(`${note.scheduledDate}T00:00:00`);
    return isBefore(scheduled, today) && note.status === 'A Fazer';
  }, [note.scheduledDate, note.status]);


  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: "spring", stiffness: 200, damping: 25 }}
      className={cn("group touch-none", isDragging && "z-10 opacity-70 shadow-2xl")}
    >
      <Card
        className={cn(
          "overflow-hidden shadow-md transition-shadow duration-300 hover:shadow-primary/20 hover:shadow-lg cursor-pointer",
          isOverdue && "animate-pulse border-destructive/50 ring-2 ring-destructive/20"
        )}
        onClick={() => onCardClick(note)}
      >
        <CardHeader className="relative flex-row items-start space-y-0 bg-card p-3">
          <div className="flex-1 space-y-1">
            <CardTitle className="text-base">{note.title}</CardTitle>
            {note.description && <p className="text-xs text-muted-foreground truncate">{note.description}</p>}
          </div>
          <div {...attributes} {...listeners} className="cursor-grab p-1 text-muted-foreground">
             <GripVertical className="h-4 w-4" />
          </div>
        </CardHeader>
        {note.checklist.length > 0 && (
          <CardContent className="p-3 pt-0">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span>Checklist</span>
                  <span>{Math.round(checklistProgress)}%</span>
              </div>
              <Progress value={checklistProgress} className="h-2" />
          </CardContent>
        )}
        <CardFooter className="flex justify-between bg-secondary/50 p-1.5">
          <div className="flex items-center gap-1">
             <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); handleMove('prev'); }} disabled={isFirstColumn}>
                <ArrowLeft className="h-4 w-4" />
             </Button>
             <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); handleMove('next'); }} disabled={isLastColumn}>
                <ArrowRight className="h-4 w-4" />
             </Button>
          </div>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default KanbanNoteCard;
