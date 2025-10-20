'use client';

import { useState, useEffect, useCallback } from 'react';
import { type Note, type ColumnId } from '@/lib/types';

const KANBAN_STORAGE_KEY = 'kanban-financeiro-state';

export function useKanbanStore() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        try {
            const savedNotes = localStorage.getItem(KANBAN_STORAGE_KEY);
            if (savedNotes) {
                setNotes(JSON.parse(savedNotes));
            }
        } catch (error) {
            console.error("Falha ao carregar notas:", error);
            setNotes([]);
        }
        setIsLoaded(true);
    }, []);

    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem(KANBAN_STORAGE_KEY, JSON.stringify(notes));
        }
    }, [notes, isLoaded]);

    const addNote = useCallback((newNoteData: Omit<Note, 'id' | 'columnId'> & { scheduledDate: string }) => {
        const newNote: Note = {
            ...newNoteData,
            id: `note-${Date.now()}-${Math.random()}`,
            columnId: 'todo',
        };
        setNotes(prev => [...prev, newNote]);
    }, []);

    const updateNote = useCallback((noteId: string, updatedData: Partial<Note>) => {
        setNotes(prev => prev.map(note => note.id === noteId ? { ...note, ...updatedData } : note));
    }, []);

    const deleteNote = useCallback((noteId: string) => {
        setNotes(prev => prev.filter(note => note.id !== noteId));
    }, []);

    const moveNote = useCallback((noteId: string, newColumnId: ColumnId) => {
        setNotes(prev => prev.map(note => note.id === noteId ? { ...note, columnId: newColumnId } : note));
    }, []);

    return { notes, addNote, updateNote, deleteNote, moveNote, isLoaded };
}
