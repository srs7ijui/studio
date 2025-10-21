'use client';

import { useEffect, useMemo, useCallback, useState } from 'react';
import { type Note, type ColumnId } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc, serverTimestamp } from 'firebase/firestore';
import { format, isAfter, endOfMonth, parseISO, startOfToday } from 'date-fns';


export function useKanbanStore(userId?: string) {
    const firestore = useFirestore();
    const [visibleNotes, setVisibleNotes] = useState<Note[]>([]);

    const notesCollection = useMemoFirebase(() => {
        if (!userId || !firestore) return null;
        return collection(firestore, `users/${userId}/notes`);
    }, [firestore, userId]);

    const { data: notes, isLoading } = useCollection<Note>(notesCollection);

    useEffect(() => {
        if (notes) {
            const today = startOfToday();
            const endOfCurrentMonth = endOfMonth(today);
            const todayString = format(today, 'yyyy-MM-dd');

            const filtered = notes.filter(note => {
                if (!note.scheduledDate) return false;
                
                // Show all non-completed notes scheduled for today or earlier
                if (note.status !== 'Concluído') {
                    // Using simple string comparison for dates works for 'yyyy-MM-dd' format
                    return note.scheduledDate <= todayString;
                }
                
                // For completed notes, show them only if they were completed in the current month or earlier
                if (note.completedAt) {
                    const completedDate = parseISO(note.completedAt);
                    // Show if completed this month.
                    return completedDate.getFullYear() === today.getFullYear() && completedDate.getMonth() === today.getMonth();
                }
                
                // Fallback for completed notes without completedAt (should not happen, but good for safety)
                return false;
            });
            setVisibleNotes(filtered);
        }
    }, [notes]);


    const addNote = useCallback((newNoteData: Omit<Note, 'id' | 'columnId' | 'userId'>) => {
        if (!notesCollection) return;
        const newNote: Omit<Note, 'id'> = {
            ...newNoteData,
            columnId: 'todo',
            userId: userId!,
            createdAt: new Date().toISOString(),
            status: 'A Fazer'
        };
        addDocumentNonBlocking(notesCollection, newNote);
    }, [notesCollection, userId]);

    const updateNote = useCallback((noteId: string, updatedData: Partial<Omit<Note, 'id'>>) => {
        if (!userId || !firestore) return;
        const noteRef = doc(firestore, `users/${userId}/notes/${noteId}`);
        updateDocumentNonBlocking(noteRef, updatedData);
    }, [firestore, userId]);

    const deleteNote = useCallback((noteId: string) => {
        if (!userId || !firestore) return;
        const noteRef = doc(firestore, `users/${userId}/notes/${noteId}`);
        deleteDocumentNonBlocking(noteRef);
    }, [firestore, userId]);

    const moveNote = useCallback((noteId: string, newColumnId: ColumnId) => {
        if (!userId || !firestore) return;
        let status: 'A Fazer' | 'Fazendo' | 'Concluído' = 'A Fazer';
        if (newColumnId === 'inprogress') status = 'Fazendo';
        if (newColumnId === 'done') status = 'Concluído';

        const noteRef = doc(firestore, `users/${userId}/notes/${noteId}`);
        const updateData: Partial<Note> = { 
            columnId: newColumnId, 
            status: status 
        };
        
        if (newColumnId === 'done') {
            updateData.completedAt = new Date().toISOString();
        }

        updateDocumentNonBlocking(noteRef, updateData);
    }, [firestore, userId]);

    const memoizedNotes = useMemo(() => notes || [], [notes]);

    return { 
        notes: memoizedNotes, 
        visibleNotes,
        addNote, 
        updateNote, 
        deleteNote, 
        moveNote, 
        isLoaded: !isLoading 
    };
}
