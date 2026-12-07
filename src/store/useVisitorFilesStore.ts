'use client';

import { create } from 'zustand';
import {
    VisitorFiles, VisitorNote, VisitorFolder, saveVisitorNote, saveVisitorFolder, removeVisitorFile,
} from '@/lib/visitor-files';

interface VisitorFilesState extends VisitorFiles {
    storageError: string | null;
    hydrate: () => void;
    saveNote: (note: VisitorNote) => void;
    saveFolder: (folder: VisitorFolder) => void;
    removeFile: (id: string) => void;
}

const storageKey = 'portfolio-personal-files-v1';

export const useVisitorFilesStore = create<VisitorFilesState>((set, get) => {
    // Persist before updating memory: a quota/security failure must not report success
    // or replace the existing file in the UI.
    const commit = (files: VisitorFiles) => {
        try {
            window.localStorage.setItem(storageKey, JSON.stringify(files));
        } catch (error) {
            set({ storageError: 'Personal storage is unavailable or full. Your existing files have not been changed.' });
            throw error;
        }
        set({ ...files, storageError: null });
    };
    let hydrated = false;
    return {
        notes: [], folders: [], storageError: null,
        hydrate: () => {
            if (hydrated) return;
            try {
                const raw = window.localStorage.getItem(storageKey);
                if (raw) {
                    const data: VisitorFiles = JSON.parse(raw);
                    if (!Array.isArray(data.notes) || !Array.isArray(data.folders)) throw new Error('Personal file storage is invalid.');
                    let checked: VisitorFiles = { notes: [], folders: [] };
                    // Validate with the complete parent set, regardless of saved ordering.
                    for (const folder of data.folders) saveVisitorFolder(data, folder);
                    checked = { ...checked, folders: data.folders };
                    for (const note of data.notes) checked = saveVisitorNote(checked, note);
                    set(checked);
                }
                hydrated = true;
            } catch (error) {
                set({ storageError: 'Personal files could not be loaded. Existing storage has not been overwritten.' });
                throw error;
            }
        },
        saveNote: note => { get().hydrate(); commit(saveVisitorNote(get(), note)); },
        saveFolder: folder => { get().hydrate(); commit(saveVisitorFolder(get(), folder)); },
        removeFile: id => { get().hydrate(); commit(removeVisitorFile(get(), id)); },
    };
});
