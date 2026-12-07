'use client';
import { create } from 'zustand';
import { requestData } from '@/lib/api-client';
import type { ProjectItem, NoteItem, FolderItem } from '@/lib/content-types';
import { isProjectItem } from '@/lib/project-content';

interface Collections { projects: ProjectItem[]; notes: NoteItem[]; folders: FolderItem[]; }
type Collection = keyof Collections;
function validCollection(collection: Collection, data: unknown): data is Collections[Collection] {
    if (!Array.isArray(data)) return false;
    return data.every(item => {
        if (!item || typeof item !== 'object' || typeof item._id !== 'string') return false;
        if (collection === 'notes') return typeof item.title === 'string' && typeof item.content === 'string' && (item.parentId === undefined || typeof item.parentId === 'string');
        if (typeof item.name !== 'string') return false;
        if (collection === 'folders') return typeof item.parentId === 'string' && typeof item.isSystem === 'boolean';
        return isProjectItem(item);
    });
}
interface ContentState extends Collections {
    loading: Record<Collection, boolean>;
    errors: Record<Collection, string | null>;
    load: (collection: Collection, force?: boolean) => Promise<void>;
    refresh: (...collections: Collection[]) => Promise<void>;
    invalidate: (...collections: Collection[]) => Promise<void>;
}

export const useContentStore = create<ContentState>((set) => {
    const pending = new Map<Collection, Promise<void>>();
    const loaded = new Set<Collection>();
    const load = (collection: Collection, force = false): Promise<void> => {
        if (pending.has(collection)) return pending.get(collection)!;
        if (loaded.has(collection) && !force) return Promise.resolve();
        set(state => ({ loading: { ...state.loading, [collection]: true }, errors: { ...state.errors, [collection]: null } }));
        const promise = requestData<Collections[Collection]>(`/api/${collection}`)
            .then(data => {
                if (!validCollection(collection, data)) throw new Error('The server returned an invalid collection.');
                loaded.add(collection);
                set({ [collection]: data });
            })
            .catch(error => { set(state => ({ errors: { ...state.errors, [collection]: error instanceof Error ? error.message : 'Could not load content.' } })); })
            .finally(() => {
                pending.delete(collection);
                set(state => ({ loading: { ...state.loading, [collection]: false } }));
            });
        pending.set(collection, promise);
        return promise;
    };
    const refresh = async (...collections: Collection[]) => {
        await Promise.all(collections.map(async collection => {
            loaded.delete(collection);
            if (pending.has(collection)) await pending.get(collection);
            await load(collection, true);
        }));
    };
    return {
        projects: [], notes: [], folders: [],
        loading: { projects: false, notes: false, folders: false },
        errors: { projects: null, notes: null, folders: null }, load, refresh,
        invalidate: async (...collections) => {
            try {
                window.localStorage.setItem('portfolio-content-revision', JSON.stringify({ collections, revision: crypto.randomUUID() }));
            } catch { /* Refresh this context even when browser storage is unavailable. */ }
            // Drain an older read before forcing a post-mutation refresh.
            await refresh(...collections);
        },
    };
});
